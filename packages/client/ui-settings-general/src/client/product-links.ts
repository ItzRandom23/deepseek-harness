/** Product links sourced from the single repository configuration file. */

import productConfig from '../../../../../turbo.config.json'

/**
 * Accept only one absolute HTTPS URL for the feedback destination.
 * @param value - configured form URL.
 * @returns the normalized URL, or undefined while the value is a placeholder or invalid.
 */
export function httpsProductLink(value: string): string | undefined {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? url.href : undefined
  } catch (_invalidUrl) {
    // An unresolved placeholder is not a destination; the release audit keeps it visible.
    return undefined
  }
}

/** Configured external feedback form, absent while the placeholder is unfilled. */
export const feedbackFormUrl = httpsProductLink(productConfig.feedbackFormUrl)
