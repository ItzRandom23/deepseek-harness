/** Remove DeepSeek account records left by pre-release sign-in before provider services mount. */

import type { Context } from '@deepseek-ai/cordis'
import { credentialKeyScope } from '@turbo-agent/turbo-credentials'
import type {} from '@turbo-agent/turbo-credentials'

/** Plugin name for Loader diagnostics. */
export const name = 'turbo-deepseek-account-legacy-cleanup'

/** The credential seam must be active before the cleanup runs. */
export const inject = ['credentials']

/**
 * Delete stored DeepSeek account-platform records through the credential seam.
 * Only record metadata is enumerated; no credential value is read or logged.
 * @param ctx - context carrying the active credentials service.
 * @returns fulfillment after every matching record has been deleted.
 */
export async function apply(ctx: Context): Promise<void> {
  const entries = await ctx.credentials.listRecords()
  const legacy = entries.filter(entry => credentialKeyScope(entry.key) === 'deepseek-account-platform')
  for (const entry of legacy) await ctx.credentials.deleteRecord(entry.key)
  if (legacy.length > 0) {
    ctx.logger.info('deepseek-account: removed %d retired legacy account credential record(s)', legacy.length)
  }
}
