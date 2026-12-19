/**
 * Keyless Turbo Agent token baseline over the recorded snapshot sessions.
 *
 * Folds every current-generation session JSONL log under `snapshots/`: provider
 * usage buckets from `assistant/message` events, plus the token meter's fixed
 * heuristic composition (system / tool schemas / tool results / other
 * messages) over the raw log. Writes `docs/turbo/baseline.md`.
 *
 * Run with: `pnpm exec tsx scripts/turbo-baseline.ts`
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Message } from '@turbo-agent/turbo-llm'
import type { EpochHeader } from '@turbo-agent/turbo-session'
import { estimateMessage, estimateToolsTokens } from '../packages/llm/token-meter/src/estimate.ts'

/** The usage fields an `assistant/message` event may carry. */
interface SnapshotUsage {
  readonly inputTokens?: number
  readonly outputTokens?: number
  readonly cacheReadTokens?: number
  readonly cacheWriteTokens?: number
  readonly reasoningTokens?: number
}

/** The slice of one recorded session-log line this baseline reads. */
interface SnapshotEvent {
  readonly type?: string
  readonly data?: {
    readonly usage?: SnapshotUsage
    readonly message?: Message
    readonly header?: EpochHeader
  }
}

/** Per-session folded totals. */
interface SessionTotals {
  readonly path: string
  readonly assistantMessages: number
  readonly uncachedInputTokens: number
  readonly cacheReadTokens: number
  readonly cacheWriteTokens: number
  readonly outputTokens: number
  readonly reasoningTokens: number
  readonly systemTokens: number
  readonly toolSchemaTokens: number
  readonly toolResultTokens: number
  readonly messageTokens: number
}

/**
 * Find the highest-generation plain JSONL session file in each snapshot directory.
 * @param root - repository root.
 * @returns absolute paths, sorted.
 */
function currentSessionFiles(root: string): string[] {
  const snapshotsDir = join(root, 'snapshots')
  const byDirectory = new Map<string, { version: number; path: string }>()
  const visit = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name)
      if (entry.isDirectory()) {
        visit(path)
        continue
      }
      const match = /^session\.v(\d+)\.jsonl$/.exec(entry.name)
      if (match === null) continue
      const version = Number(match[1])
      const directory = join(dir)
      const current = byDirectory.get(directory)
      if (current === undefined || version > current.version) byDirectory.set(directory, { version, path })
    }
  }
  visit(snapshotsDir)
  return [...byDirectory.values()].map(entry => entry.path).sort()
}

/**
 * Fold one recorded session log into usage and heuristic composition totals.
 * @param root - repository root, for the display path.
 * @param path - absolute session file path.
 * @returns the session totals; tool schemas price from its last request header.
 */
function foldSession(root: string, path: string): SessionTotals {
  let assistantMessages = 0
  let uncachedInputTokens = 0
  let cacheReadTokens = 0
  let cacheWriteTokens = 0
  let outputTokens = 0
  let reasoningTokens = 0
  let systemTokens = 0
  let toolResultTokens = 0
  let messageTokens = 0
  let toolSchemaTokens = 0
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    if (line.length === 0) continue
    const event = JSON.parse(line) as SnapshotEvent
    const usage = event.data?.usage
    if (event.type === 'assistant/message' && usage !== undefined) {
      assistantMessages += 1
      uncachedInputTokens += usage.inputTokens ?? 0
      cacheReadTokens += usage.cacheReadTokens ?? 0
      cacheWriteTokens += usage.cacheWriteTokens ?? 0
      outputTokens += usage.outputTokens ?? 0
      reasoningTokens += usage.reasoningTokens ?? 0
    }
    if (event.type === 'request/header' && event.data?.header !== undefined) {
      toolSchemaTokens = estimateToolsTokens(event.data.header)
    }
    const message = event.data?.message
    if (message === undefined) continue
    const tokens = estimateMessage(message)
    if (message.role === 'system') systemTokens += tokens
    else if (message.role === 'tool') toolResultTokens += tokens
    else messageTokens += tokens
  }
  return {
    path: relative(root, path).replaceAll('\\', '/'),
    assistantMessages,
    uncachedInputTokens,
    cacheReadTokens,
    cacheWriteTokens,
    outputTokens,
    reasoningTokens,
    systemTokens,
    toolSchemaTokens,
    toolResultTokens,
    messageTokens,
  }
}

/**
 * Render the baseline document from folded session totals.
 * @param sessions - per-session totals.
 * @returns the markdown document.
 */
function sessionTotals(sessions: readonly SessionTotals[]): {
  sum: (pick: (session: SessionTotals) => number) => number
  uncached: number
  cacheRead: number
  cacheWrite: number
  promptTotal: number
} {
  const sum = (pick: (session: SessionTotals) => number): number => sessions.reduce((total, s) => total + pick(s), 0)
  const uncached = sum(s => s.uncachedInputTokens)
  const cacheRead = sum(s => s.cacheReadTokens)
  const cacheWrite = sum(s => s.cacheWriteTokens)
  return { sum, uncached, cacheRead, cacheWrite, promptTotal: uncached + cacheRead + cacheWrite }
}

function rankedSessionRows(sessions: readonly SessionTotals[]): string[] {
  return [...sessions]
    .sort((a, b) => (b.uncachedInputTokens + b.cacheReadTokens + b.cacheWriteTokens + b.outputTokens)
      - (a.uncachedInputTokens + a.cacheReadTokens + a.cacheWriteTokens + a.outputTokens))
    .slice(0, 15)
    .map(s => `| \`${s.path}\` | ${s.assistantMessages} | ${s.uncachedInputTokens} | ${s.cacheReadTokens} | ${s.cacheWriteTokens} | ${s.outputTokens} | ${s.systemTokens} | ${s.toolSchemaTokens} | ${s.toolResultTokens} | ${s.messageTokens} |`)
}

function renderBaseline(sessions: readonly SessionTotals[]): string {
  const { sum, uncached, cacheRead, cacheWrite, promptTotal } = sessionTotals(sessions)
  const cacheHitRate = promptTotal === 0 ? 'n/a' : `${(cacheRead / promptTotal * 100).toFixed(1)}%`
  const rows = rankedSessionRows(sessions)
  return `# Turbo Agent token baseline

Generated by \`scripts/turbo-baseline.ts\` (\`pnpm exec tsx scripts/turbo-baseline.ts\`) from the recorded snapshot sessions in \`snapshots/\` — keyless and deterministic; no live model calls. Re-run after any optimization to compare on the same corpus.

## Corpus

- Session logs folded (highest generation per snapshot directory): ${sessions.length}
- Completed assistant messages carrying provider usage: ${sum(s => s.assistantMessages)}

## Provider-reported usage (all folded sessions)

| Bucket | Tokens |
|---|---:|
| Uncached input | ${uncached} |
| Cache read | ${cacheRead} |
| Cache write | ${cacheWrite} |
| Output | ${sum(s => s.outputTokens)} |
| Reasoning (subset of output) | ${sum(s => s.reasoningTokens)} |
| Cache hit rate (cache read / all prompt) | ${cacheHitRate} |

## Heuristic composition of the raw logs (token-meter fixed estimate)

Composition prices every recorded message occurrence in the raw log, so compacted or replaced nodes still count at their original size; it is an input-shape profile, not the provider-billed surface. Tool schemas price from each session's last \`request/header\`.

| Class | Heuristic tokens |
|---|---:|
| System prompt | ${sum(s => s.systemTokens)} |
| Tool schemas | ${sum(s => s.toolSchemaTokens)} |
| Tool results | ${sum(s => s.toolResultTokens)} |
| Other messages (user/assistant/developer) | ${sum(s => s.messageTokens)} |

## Largest sessions

| Session | Assistant msgs | Uncached in | Cache read | Cache write | Output | System | Tool schemas | Tool results | Other msgs |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
${rows.join('\n')}

## Caveats

- Recorded sessions replay fixed model output by construction, so this corpus measures token *shape* and provider accounting, not live task success. A live success baseline needs \`DEEPSEEK_API_KEY\` (or another configured provider) and scripted tasks with verifiers; none was available when this baseline was generated.
- No prices are applied: the recorded logs carry token buckets only, and no price table is bundled with the fixtures.
- Heuristic composition uses the token meter's fixed density estimate, which underprices CJK text and JSON schemas; provider buckets above are exact for the recorded calls.
`
}


/**
 * Fold every current-generation snapshot session and write the baseline document.
 * @param root - repository root.
 */
export function writeBaseline(root: string): void {
  const sessions = currentSessionFiles(root).map(path => foldSession(root, path))
  writeFileSync(join(root, 'docs/turbo/baseline.md'), renderBaseline(sessions))
  console.log(`turbo-baseline: folded ${sessions.length} sessions into docs/turbo/baseline.md`)
}

if (import.meta.main) {
  writeBaseline(fileURLToPath(new URL('..', import.meta.url)))
}
