/**
 * Conservative draft-shape detection for the Batch suggestion: bulk wording,
 * globs, and per-item phrasing that programmatic tool calling serves better
 * than one-by-one calls. Presentation only — never gates or switches a preset.
 */

/** Quantified collection nouns whose every-member reading is a bulk task. */
const COLLECTION = new RegExp(
  '\\b(?:all|every|each of the|both)\\b[^\\n.!?]{0,40}'
  + '\\b(?:files?|logs?|documents?|pages?|records?|rows?|entries|configs?|tests?|modules?|packages?)\\b',
  'i',
)
/** Glob shapes naming a whole tree or extension class. */
const GLOB = new RegExp('\\*\\*/|\\*\\.[a-z0-9]{1,8}\\b', 'i')
/** Per-item processing phrasing. */
const PER_ITEM = /\b(?:per file|for each|one by one|in bulk|batch[- ]process(?:ing)?)\b/i

/**
 * Whether a draft reads as bulk work Batch mode serves better.
 * @param text - current composer draft text.
 * @returns true only for deliberate bulk shapes at a plausible task length.
 */
export function looksLikeBulkTask(text: string): boolean {
  if (text.length < 16) return false
  return COLLECTION.test(text) || GLOB.test(text) || PER_ITEM.test(text)
}
