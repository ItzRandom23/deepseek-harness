/**
 * Heuristic composition of the current retained surface, independent of route
 * image pricing and provider usage. The state keeps the surviving system
 * prompts and one running surface total; every other node is
 * priced only as a delta, so state size follows the system prompts, not the
 * message count.
 */

import { z } from 'zod'
import { deriveEventMessage, isSurfaceEvent, SessionSeq } from '@turbo-agent/turbo-session'
import type { SurfaceEvent } from '@turbo-agent/turbo-session'
import { canonicalHeader } from '@turbo-agent/turbo-session-store'
import type { ProjectionDefinition } from '@turbo-agent/turbo-session-projection'
// Type-only: the `compaction/*` SessionEventMap merges (shadow-price events).
import type {} from '@turbo-agent/turbo-compaction'
import { estimateMessage, estimateToolsTokens } from './estimate.ts'
// Type-only: the client projection key and value declaration.
import type {} from './projection.ts'

const tokenCount = z.number().int().nonnegative()
const sessionSeq = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).transform(SessionSeq)

const breakdownSchema = z.object({
  systemTokens: tokenCount,
  toolsTokens: tokenCount,
  messageTokens: tokenCount,
  toolResultTokens: tokenCount,
}).strict()

/** One surviving `system/message` node and its heuristic price. */
const systemNodeSchema = z.object({
  seq: sessionSeq,
  tokens: tokenCount,
}).strict()

/**
 * Shadow price armed by the `compaction/summary` or `compaction/prune` event
 * immediately before a replacement: the replaced range, its heuristic price,
 * and the surviving system prompts inside it.
 */
const claimSchema = z.object({
  start: sessionSeq,
  end: sessionSeq,
  tokens: tokenCount,
  systemSeqs: z.array(sessionSeq),
  toolResultSeqs: z.array(sessionSeq),
}).strict()

/** Plain-JSON checkpoint: surviving system and tool-result prices, the surface total, and an armed claim. */
const contextBreakdownStateSchema = z.object({
  systems: z.array(systemNodeSchema),
  toolResults: z.array(systemNodeSchema),
  surfaceTokens: tokenCount,
  claim: claimSchema.optional(),
  breakdown: breakdownSchema,
}).strict()
type ContextBreakdownState = z.infer<typeof contextBreakdownStateSchema>
type SystemNode = ContextBreakdownState['systems'][number]
type BreakdownClaim = z.infer<typeof claimSchema>

/** The system prompts, tool results, and surface total after one surface event. */
interface SurfaceTotals {
  readonly systems: SystemNode[]
  readonly toolResults: SystemNode[]
  readonly surfaceTokens: number
}

/**
 * Place one surface event's priced node.
 * @param state - state before the event, without its armed claim.
 * @param claim - shadow price armed by the immediately preceding event, if any.
 * @param event - the surface event.
 * @param tokens - the event message's heuristic price.
 * @param isToolResult - whether the event message is a tool result.
 * @returns the system prompts, tool results, and surface total after the event.
 * @throws when a metered replacement names another range than its claim, or
 *   puts a system message in place of a metered range.
 */
function placeSurfaceEvent(
  state: ContextBreakdownState,
  claim: BreakdownClaim | undefined,
  event: SurfaceEvent,
  tokens: number,
  isToolResult: boolean,
): SurfaceTotals {
  const op = event.surfaceOp
  const node: SystemNode = { seq: event.seq, tokens }
  const isSystem = event.type === 'system/message'
  if (op === 'append') {
    return {
      systems: isSystem ? [...state.systems, node] : state.systems,
      toolResults: isToolResult ? [...state.toolResults, node] : state.toolResults,
      surfaceTokens: state.surfaceTokens + tokens,
    }
  }
  if (claim !== undefined) {
    if (claim.start !== op.startSeq || claim.end !== op.endSeq) {
      throw new Error(
        `context breakdown: replace at seq ${event.seq} over range ${op.startSeq}-${op.endSeq} has no adjacent shadow price`
        + ` (armed claim covers ${claim.start}-${claim.end})`,
      )
    }
    if (isSystem) {
      throw new Error(
        `context breakdown: replace at seq ${event.seq} puts a system message in place of a metered range;`
        + ' its order among the surviving system prompts is unknown',
      )
    }
    const shadowed = new Set<number>(claim.systemSeqs)
    const shadowedTools = new Set<number>(claim.toolResultSeqs)
    const survivingTools = state.toolResults.filter(toolResult => !shadowedTools.has(toolResult.seq))
    return {
      systems: state.systems.filter(system => !shadowed.has(system.seq)),
      toolResults: isToolResult ? [...survivingTools, node] : survivingTools,
      surfaceTokens: state.surfaceTokens + tokens - claim.tokens,
    }
  }
  const single = op.startSeq === op.endSeq
  const systemIndex = single ? state.systems.findIndex(system => system.seq === op.startSeq) : -1
  const replacedSystem = state.systems[systemIndex]
  if (systemIndex >= 0 && replacedSystem !== undefined) {
    return {
      systems: isSystem ? state.systems.with(systemIndex, node) : state.systems.toSpliced(systemIndex, 1),
      toolResults: isToolResult ? [...state.toolResults, node] : state.toolResults,
      surfaceTokens: state.surfaceTokens + tokens - replacedSystem.tokens,
    }
  }
  const toolIndex = single ? state.toolResults.findIndex(toolResult => toolResult.seq === op.startSeq) : -1
  const replacedTool = state.toolResults[toolIndex]
  if (toolIndex >= 0 && replacedTool !== undefined) {
    return {
      systems: isSystem ? [...state.systems, node] : state.systems,
      toolResults: isToolResult ? state.toolResults.with(toolIndex, node) : state.toolResults.toSpliced(toolIndex, 1),
      surfaceTokens: state.surfaceTokens + tokens - replacedTool.tokens,
    }
  }
  // Bounded state cannot price an unmetered non-system range, so it folds at
  // zero delta; current producers meter every such replacement.
  return { systems: state.systems, toolResults: state.toolResults, surfaceTokens: state.surfaceTokens }
}

/** Publish totals, keeping the previous breakdown object when its figures are unchanged. */
function withTotals(state: ContextBreakdownState, totals: SurfaceTotals): ContextBreakdownState {
  const surfaceTokens = Math.max(0, totals.surfaceTokens)
  const systemTokens = totals.systems.reduce((sum, system) => sum + system.tokens, 0)
  const toolResultTokens = totals.toolResults.reduce((sum, toolResult) => sum + toolResult.tokens, 0)
  const messageTokens = Math.max(0, surfaceTokens - systemTokens - toolResultTokens)
  const breakdown = systemTokens === state.breakdown.systemTokens
    && messageTokens === state.breakdown.messageTokens
    && toolResultTokens === state.breakdown.toolResultTokens
    ? state.breakdown
    : { systemTokens, toolsTokens: state.breakdown.toolsTokens, messageTokens, toolResultTokens }
  return { ...state, systems: totals.systems, toolResults: totals.toolResults, surfaceTokens, breakdown }
}

/** Drop an armed claim; the state is returned unchanged when none is armed. */
function withoutClaim(state: ContextBreakdownState): ContextBreakdownState {
  if (state.claim === undefined) return state
  const { claim: _expired, ...unclaimed } = state
  return unclaimed
}

/**
 * Context composition with every surviving system message classified as
 * system tokens, every surviving tool result as tool-result tokens, and all
 * other visible prices as messages.
 * Appends add their price; a replacement subtracts the shadow price of the
 * adjacent `compaction/summary` or `compaction/prune` event, whose
 * `shadowedSeqs` also name the system prompts it removes, and a system-prompt
 * rewrite subtracts the retained price of the system node it replaces. Tools
 * are priced from the latest request header. No route pricing applies.
 */
export const contextBreakdownProjectionDefinition = {
  key: 'contextBreakdown',
  stateVersion: 8,
  stateSchema: contextBreakdownStateSchema,
  init: (): ContextBreakdownState => ({
    systems: [],
    toolResults: [],
    surfaceTokens: 0,
    breakdown: { systemTokens: 0, toolsTokens: 0, messageTokens: 0, toolResultTokens: 0 },
  }),
  apply: (state, event) => {
    if (event.type === 'compaction/summary' || event.type === 'compaction/prune') {
      const shadowed = new Set<number>(event.data.shadowedSeqs)
      return {
        ...state,
        claim: {
          start: SessionSeq(event.data.shadowedRange.start),
          end: SessionSeq(event.data.shadowedRange.end),
          tokens: event.data.shadowedTokenCount,
          systemSeqs: state.systems.filter(system => shadowed.has(system.seq)).map(system => system.seq),
          toolResultSeqs: state.toolResults.filter(toolResult => shadowed.has(toolResult.seq)).map(toolResult => toolResult.seq),
        },
      }
    }
    // A claim prices only the event immediately after its metering event.
    const unclaimed = withoutClaim(state)
    if (event.type === 'request/header') {
      const toolsTokens = estimateToolsTokens(canonicalHeader(event.data.header))
      return toolsTokens === unclaimed.breakdown.toolsTokens
        ? unclaimed
        : { ...unclaimed, breakdown: { ...unclaimed.breakdown, toolsTokens } }
    }
    if (!isSurfaceEvent(event)) return unclaimed
    const message = deriveEventMessage(event)
    const tokens = message === null ? 0 : estimateMessage(message)
    return withTotals(unclaimed, placeSurfaceEvent(unclaimed, state.claim, event, tokens, message?.role === 'tool'))
  },
  wire: {
    viewSchema: breakdownSchema,
    view: state => state.breakdown,
    summary: false,
  },
} satisfies ProjectionDefinition<'contextBreakdown', ContextBreakdownState>
