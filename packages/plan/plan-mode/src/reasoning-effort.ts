/** Resolve a mode's canonical reasoning-effort name against adapter-owned effort metadata. */

import type { LlmModelReasoningInfo, ReasoningEffortId } from '@turbo-agent/turbo-llm'

const ALIASES: Readonly<Record<string, readonly string[]>> = {
  low: ['low', 'minimal', 'minimum', 'light', 'quick', 'fast'],
  medium: ['medium', 'moderate', 'balanced', 'normal'],
  high: ['high', 'higher', 'max', 'maximum', 'xhigh', 'deep', 'extended', 'heavy'],
}

const QUANTILES: Readonly<Record<string, number>> = { low: 0, medium: 0.5, high: 1 }

function normalized(value: string): string {
  return value.toLowerCase().replace(/[\s_-]+/g, '')
}

/**
 * Pick one adapter-owned effort for a configured canonical level.
 *
 * Exact ids and display names win. Known aliases then map provider-specific
 * names (for example `max` for High, or `minimal` for Low). Providers with
 * opaque names or a numeric scale use their documented least-to-greatest order
 * as the fallback; an unconfigured, unknown, or metadata-less route leaves the
 * provider default in place instead of failing the turn.
 *
 * @param requested - configuration level: `low`, `medium`, `high`, or `none`.
 * @param reasoning - exact-route reasoning metadata supplied by the adapter.
 * @returns an effort id accepted by the route, or undefined when no safe match exists.
 */
export function selectReasoningEffort(
  requested: string,
  reasoning: LlmModelReasoningInfo | undefined,
): ReasoningEffortId | undefined {
  const efforts = reasoning?.efforts ?? []
  if (efforts.length === 0) return undefined
  const target = normalized(requested)
  if (target === 'none' || target === 'off' || target === 'disabled') {
    return efforts.find(effort => ['none', 'off', 'disabled'].includes(normalized(effort.id))
      || ['none', 'off', 'disabled'].includes(normalized(effort.name)))?.id
  }
  const exact = efforts.find(effort => normalized(effort.id) === target || normalized(effort.name) === target)
  if (exact !== undefined) return exact.id
  const aliases = ALIASES[target] ?? []
  const alias = efforts.find(effort => aliases.includes(normalized(effort.id))
    || aliases.includes(normalized(effort.name)))
  if (alias !== undefined) return alias.id
  const quantile = QUANTILES[target]
  if (quantile === undefined) return undefined
  const numeric = efforts.every(effort => /^-?\d+(?:\.\d+)?$/.test(effort.id.trim())
    || /^-?\d+(?:\.\d+)?$/.test(effort.name.trim()))
  if (!numeric && aliases.length === 0) return undefined
  // Unknown labels and numeric scales are documented as least-to-greatest.
  return efforts[Math.round((efforts.length - 1) * quantile)]!.id
}
