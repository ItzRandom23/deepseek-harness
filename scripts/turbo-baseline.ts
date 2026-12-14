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
function renderBaseline(sessions: readonly SessionTotals[]): string {
  const sum = (pick: (session: SessionTotals) => number): number => sessions.reduce((total, s) => total + pick(s), 0)
  const uncached = sum(s => s.uncachedInputTokens)
  const cacheRead = sum(s => s.cacheReadTokens)
  const cacheWrite = sum(s => s.cacheWriteTokens)
  const promptTotal = uncached + cacheRead + cacheWrite
  const cacheHitRate = promptTotal === 0 ? 'n/a' : `${(cacheRead / promptTotal * 100).toFixed(1)}%`
  const ranked = [...sessions]
    .sort((a, b) => (b.uncachedInputTokens + b.cacheReadTokens + b.cacheWriteTokens + b.outputTokens)
      - (a.uncachedInputTokens + a.cacheReadTokens + a.cacheWriteTokens + a.outputTokens))
    .slice(0, 15)
  const rows = ranked.map(s => `| \`${s.path}\` | ${s.assistantMessages} | ${s.uncachedInputTokens} | ${s.cacheReadTokens} | ${s.cacheWriteTokens} | ${s.outputTokens} | ${s.systemTokens} | ${s.toolSchemaTokens} | ${s.toolResultTokens} | ${s.messageTokens} |`)
  return `# Turbo Agent token baseline

English | [中文](baseline.zh.md)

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
 * Render the Chinese baseline document from the same folded totals.
 * @param sessions - per-session totals.
 * @returns the markdown document.
 */
function renderBaselineZh(sessions: readonly SessionTotals[]): string {
  const sum = (pick: (session: SessionTotals) => number): number => sessions.reduce((total, s) => total + pick(s), 0)
  const uncached = sum(s => s.uncachedInputTokens)
  const cacheRead = sum(s => s.cacheReadTokens)
  const cacheWrite = sum(s => s.cacheWriteTokens)
  const promptTotal = uncached + cacheRead + cacheWrite
  const cacheHitRate = promptTotal === 0 ? '不适用' : `${(cacheRead / promptTotal * 100).toFixed(1)}%`
  const ranked = [...sessions]
    .sort((a, b) => (b.uncachedInputTokens + b.cacheReadTokens + b.cacheWriteTokens + b.outputTokens)
      - (a.uncachedInputTokens + a.cacheReadTokens + a.cacheWriteTokens + a.outputTokens))
    .slice(0, 15)
  const rows = ranked.map(s => `| \`${s.path}\` | ${s.assistantMessages} | ${s.uncachedInputTokens} | ${s.cacheReadTokens} | ${s.cacheWriteTokens} | ${s.outputTokens} | ${s.systemTokens} | ${s.toolSchemaTokens} | ${s.toolResultTokens} | ${s.messageTokens} |`)
  return `# Turbo Agent token 基线

[English](baseline.md) | 中文

由 \`scripts/turbo-baseline.ts\`（\`pnpm exec tsx scripts/turbo-baseline.ts\`）从 \`snapshots/\` 中记录的快照会话生成——无密钥且确定；不发起实时模型调用。优化后重跑即可在同一语料上对比。

## 语料库

- 折叠的会话日志（每个快照目录中的最新代）：${sessions.length}
- 携带提供方用量的已完成 assistant 消息：${sum(s => s.assistantMessages)}

## 提供方报告的使用量（全部折叠会话）

| 类别 | Token 数 |
|---|---:|
| 未缓存输入 | ${uncached} |
| 缓存读取 | ${cacheRead} |
| 缓存写入 | ${cacheWrite} |
| 输出 | ${sum(s => s.outputTokens)} |
| 推理（输出的子集） | ${sum(s => s.reasoningTokens)} |
| 缓存命中率（缓存读取 / 全部提示词） | ${cacheHitRate} |

## 原始日志的启发式构成（token-meter 固定估算）

构成按原始日志中每条记录的消息计算，因此被压缩或替换的节点仍按原大小计入；它是输入形态画像，不是提供方计费的 surface。工具 schema 按每会话最后一条 \`request/header\` 计价。

| 类别 | 启发式 Token 数 |
|---|---:|
| 系统提示词 | ${sum(s => s.systemTokens)} |
| 工具 schema | ${sum(s => s.toolSchemaTokens)} |
| 工具结果 | ${sum(s => s.toolResultTokens)} |
| 其他消息（用户/助手/开发者） | ${sum(s => s.messageTokens)} |

## 最大的会话

| 会话 | Assistant 消息 | 未缓存输入 | 缓存读取 | 缓存写入 | 输出 | 系统 | 工具 schema | 工具结果 | 其他消息 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
${rows.join('\n')}

## 说明与限制

- 记录会话的模型输出是回放固定的，因此这个语料衡量的是 token 形态与提供方记账，而不是实时任务成功率。实时成功基线需要 \`DEEPSEEK_API_KEY\`（或另一个已配置提供方）加带校验器的脚本化任务；生成本基线时不可用。
- 不计算价格：记录日志只携带 token 分桶，fixture 中没有附带价格表。
- 启发式构成使用 token meter 的固定密度估算，它低估中文文本与 JSON schema；上面的提供方分桶是记录调用的精确值。
`
}

/**
 * Fold every current-generation snapshot session and write the baseline document.
 * @param root - repository root.
 */
export function writeBaseline(root: string): void {
  const sessions = currentSessionFiles(root).map(path => foldSession(root, path))
  writeFileSync(join(root, 'docs/turbo/baseline.md'), renderBaseline(sessions))
  writeFileSync(join(root, 'docs/turbo/baseline.zh.md'), renderBaselineZh(sessions))
  console.log(`turbo-baseline: folded ${sessions.length} sessions into docs/turbo/baseline.md (+ .zh.md)`)
}

if (import.meta.main) {
  writeBaseline(fileURLToPath(new URL('..', import.meta.url)))
}
