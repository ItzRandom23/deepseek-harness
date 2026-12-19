/** Catalog-price session cost estimates for the model seat. */
import type { LlmModelPricing } from '@turbo-agent/turbo-llm/types'
import type { TokenUsageProjection } from '@turbo-agent/turbo-token-meter/client'

/**
 * Estimate a session's billed cost from cumulative token usage and the
 * current model's catalog rates. The estimate reprices every token at the
 * CURRENT model's rates, so a mid-session model switch makes it approximate;
 * it never reads provider-billed totals.
 * @param usage - cumulative session usage by category, when reported.
 * @param pricing - catalog rates (USD per million tokens), when declared.
 * @returns estimated USD cost, or undefined when either input is absent.
 */
export function estimateSessionCost(
  usage: TokenUsageProjection | undefined,
  pricing: LlmModelPricing | undefined,
): number | undefined {
  if (usage === undefined || pricing === undefined) return undefined
  return (usage.uncachedInputTokens * pricing.inputPer1M
    + usage.outputTokens * pricing.outputPer1M
    + usage.cacheReadTokens * pricing.cacheReadPer1M
    + usage.cacheWriteTokens * pricing.cacheWritePer1M) / 1_000_000
}

/**
 * Format an estimated USD cost for display: two fraction digits from a dollar
 * up, up to four below it so early-session costs stay distinguishable.
 * @param usd - estimated cost in USD.
 * @returns localized currency text.
 */
export function formatEstimatedCost(usd: number): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(usd)
}
