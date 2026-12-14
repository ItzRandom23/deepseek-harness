/**
 * Replay-safe, model-free tool-result pruning service.
 *
 * @module @turbo-agent/turbo-compaction-tool-result-pruner
 */

import { Context, Service } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import { freezeMessage } from '@turbo-agent/turbo-llm'
import type { ContentBlock } from '@turbo-agent/turbo-llm'
import type { Session, SessionEvent, SessionSeq, ToolResultMessage } from '@turbo-agent/turbo-session'
// Type-only: the `compaction/*` SessionEventMap merges (the shadow-price event).
import type {} from '@turbo-agent/turbo-compaction'
// Type-only: the `ctx.tokenMeter` Context merge for the declared injection.
import type {} from '@turbo-agent/turbo-token-meter'
import { codePointLength, DEDUPE_MARKER, DEFAULTS, PRUNE_MARKER, resolveConfig } from './config.ts'
import type {
  PrunedEntry,
  PruneResult,
  ResolvedConfig,
  ToolResultPruneConfig,
} from './types.ts'

export { codePointLength, DEDUPE_MARKER, DEFAULTS, PRUNE_MARKER, resolveConfig } from './config.ts'
export type {
  PrunedEntry,
  PruneResult,
  ResolvedConfig,
  ToolResultPruneConfig,
} from './types.ts'

declare module '@deepseek-ai/cordis' {
  interface Context {
    toolResultPruner: ToolResultPruner
  }
}

interface SnapshotCandidate {
  readonly seq: SessionSeq
  readonly event: SessionEvent<'tool/result'>
}

/** Deterministic head/middle/tail pruning for current tool-result surface nodes. */
export class ToolResultPruner extends Service {
  // The token meter prices each shadowed node for its logged shadow-price
  // event, so pruning genuinely requires the pricing capability.
  static inject = ['tokenMeter']

  static Config: z<ToolResultPruneConfig> = z.object({
    thresholdChars: z.number().step(1).min(1).default(DEFAULTS.thresholdChars),
    headChars: z.number().step(1).min(0).default(DEFAULTS.headChars),
    tailChars: z.number().step(1).min(0).default(DEFAULTS.tailChars),
    dedupeRepeatedResults: z.boolean().default(DEFAULTS.dedupeRepeatedResults),
    dedupeMinChars: z.number().step(1).min(1).default(DEFAULTS.dedupeMinChars),
  })

  /** Resolved and immutable character budgets. */
  readonly config: ResolvedConfig

  constructor(ctx: Context, config: ToolResultPruneConfig = {}) {
    super(ctx, 'toolResultPruner')
    this.config = resolveConfig(config)
  }

  /**
   * Measure text content in Unicode code points; non-text blocks cost zero.
   * @param blocks - tool-result content to measure.
   * @returns total Unicode code points across text blocks.
   */
  measureContent(blocks: readonly ContentBlock[]): number {
    let chars = 0
    for (const block of blocks) {
      if (block.type === 'text') chars += codePointLength(block.text)
    }
    return chars
  }

  /**
   * Replace an over-budget text middle while retaining rich-block order.
   * Text slicing is by Unicode code point, not UTF-16 code unit, so a retained
   * boundary cannot split a surrogate pair. Grapheme clusters may still split.
   * @param blocks - original tool-result content.
   * @returns pruned content, or `null` when the text is within budget.
   */
  pruneContent(blocks: readonly ContentBlock[]): ContentBlock[] | null {
    const totalChars = this.measureContent(blocks)
    if (totalChars <= this.config.thresholdChars) return null

    const removedStart = this.config.headChars
    const removedEnd = totalChars - this.config.tailChars
    const pruned: ContentBlock[] = []
    let consumed = 0
    let markerInserted = false

    for (const block of blocks) {
      if (block.type !== 'text') {
        pruned.push(block)
        continue
      }

      const points = Array.from(block.text)
      const blockStart = consumed
      const blockEnd = blockStart + points.length
      const headEnd = Math.min(points.length, Math.max(0, removedStart - blockStart))
      const tailStart = Math.min(points.length, Math.max(0, removedEnd - blockStart))
      const intersectsRemoved = blockStart < removedEnd && blockEnd > removedStart
      const marker = intersectsRemoved && !markerInserted ? PRUNE_MARKER : ''
      if (marker.length > 0) markerInserted = true
      const text = points.slice(0, headEnd).join('')
        + marker
        + points.slice(tailStart).join('')
      if (text.length > 0) pruned.push({ ...block, text })
      consumed = blockEnd
    }

    /* v8 ignore next -- totalChars > threshold and valid budgets guarantee a removed text span. */
    if (!markerInserted) throw new Error('tool-result prune: failed to locate the removed text span')
    const charsAfter = this.measureContent(pruned)
    /* v8 ignore next -- config validation fixes the emitted head + marker + tail budget. */
    if (charsAfter > this.config.thresholdChars || charsAfter >= totalChars) {
      throw new Error('tool-result prune: replacement must be smaller and within threshold')
    }
    return pruned
  }

  /**
   * Identify earlier copies of identical text results to stub out.
   * Only all-text results at or above the configured minimum size (and
   * larger than the stub itself) deduplicate; the latest copy survives.
   * @param records - snapshotted candidates with their derived messages.
   * @returns seqs of earlier duplicates.
   */
  private duplicateSeqs(records: readonly { candidate: SnapshotCandidate; textKey: string | null }[]): ReadonlySet<SessionSeq> {
    const latestByText = new Map<string, number>()
    records.forEach(({ textKey }, position) => {
      if (textKey !== null) latestByText.set(textKey, position)
    })
    const duplicates = new Set<SessionSeq>()
    records.forEach(({ candidate, textKey }, position) => {
      if (textKey !== null && latestByText.get(textKey) !== position) duplicates.add(candidate.seq)
    })
    return duplicates
  }

  /**
   * Prune every over-budget tool result from one stable current-surface snapshot.
   * Each replacement preserves the complete event data except for `content`,
   * cites the shadowed node so replay can recover the replacement input, and is
   * immediately preceded by a `compaction/prune` shadow-price event pricing the
   * shadowed node through the injected token meter, so pure consumers can
   * subtract it without per-node state. When dedupe is configured, an earlier
   * copy of an identical text result is stubbed instead of pruned, keeping
   * only the latest copy verbatim.
   * @param session - session whose current surface is rewritten.
   * @returns landed replacements and aggregate Unicode-code-point savings.
   * @throws when the session rejects a replacement; replacements committed
   * earlier in the pass remain durable.
   */
  pruneSession(session: Session): PruneResult {
    const candidates: SnapshotCandidate[] = []
    for (const seq of [...session.surface.nodes]) {
      // oxlint-disable-next-line typescript/no-deprecated -- Existing Session history read; migration deferred.
      const event = session.eventAt(seq)
      /* v8 ignore next -- surface seqs are validated contiguous log references. */
      if (event?.type === 'tool/result') candidates.push({ seq, event })
    }

    const minimumDedupeChars = Math.max(this.config.dedupeMinChars, codePointLength(DEDUPE_MARKER) + 1)
    const records = candidates.map((candidate) => {
      const original = session.deriveEventMessage(candidate.event) as ToolResultMessage
      const texts = original.content.flatMap(block => block.type === 'text' ? [block.text] : [])
      const textKey = texts.length === original.content.length
        && codePointLength(texts.join('')) >= minimumDedupeChars
        ? texts.join('')
        : null
      return { candidate, original, textKey }
    })
    const duplicates = this.config.dedupeRepeatedResults
      ? this.duplicateSeqs(records)
      : new Set<SessionSeq>()

    const pruned: PrunedEntry[] = []
    let charsRemoved = 0
    for (const { candidate: { seq, event }, original } of records) {
      const stub: ContentBlock[] = [{ type: 'text', text: DEDUPE_MARKER }]
      const content = duplicates.has(seq) ? stub : this.pruneContent(original.content)
      if (content === null) continue
      const charsBefore = this.measureContent(original.content)
      const charsAfter = this.measureContent(content)
      const message = freezeMessage<ToolResultMessage>({
        ...original,
        content,
      })
      // Shadow-price protocol: the metering event and its replacement are
      // appended synchronously adjacent, so pure consumers subtract the
      // shadowed node's heuristic price without retaining per-node state.
      session.append('compaction/prune', {
        shadowedRange: { start: seq, end: seq },
        shadowedSeqs: [seq],
        shadowedTokenCount: this.ctx.tokenMeter.estimateMessage(original),
      })
      const replacement = session.append('tool/result', {
        ...event.data,
        message,
      }, {
        surfaceOp: { op: 'replace', startSeq: seq, endSeq: seq },
        sourceEventSeqs: [seq],
      })
      pruned.push({
        originalSeq: seq,
        replacementSeq: replacement.seq,
        callId: event.data.message.source.callId,
        charsBefore,
        charsAfter,
      })
      charsRemoved += charsBefore - charsAfter
    }
    return { pruned, charsRemoved }
  }
}

export default ToolResultPruner
