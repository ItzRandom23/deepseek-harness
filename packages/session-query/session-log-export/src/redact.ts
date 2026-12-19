/**
 * Secret scrubbing for exported Session logs. Exports are made to be shared
 * (issues, support, review), so an opted-in redaction pass replaces the
 * credential shapes a transcript commonly carries — API keys by known
 * prefix, bearer/basic authorization values, URL passwords, and
 * `key = value` assignments — with a stable marker. This is a heuristic
 * presentation scrub, not a secrecy proof: novel token formats and secrets
 * split across lines can slip through, and attachments are never scrubbed.
 */

/** Replacement text substituted for every scrubbed secret. */
export const REDACTED = '[REDACTED]'

const JWT = /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g
const URL_CREDENTIAL = /(\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@]+):[^\s/@]+@/gi
const KNOWN_KEYS = new RegExp([
  '\\b(?:sk-ant-|sk-proj-|sk-)[A-Za-z0-9_-]{8,}\\b',
  '\\bgh[pousr]_[A-Za-z0-9]{20,}\\b',
  '\\bgithub_pat_[A-Za-z0-9_]{20,}\\b',
  '\\bAKIA[0-9A-Z]{16}\\b',
  '\\bxox[baprs]-[A-Za-z0-9-]{10,}\\b',
  '\\bAIza[A-Za-z0-9_-]{20,}\\b',
].join('|'), 'g')
const AUTHORIZATION = /(\bauthorization\s*[:=]\s*)(?:bearer\s+|basic\s+|token\s+)?[^\s,;}\]]+/gi
const BEARER = /\bBearer\s+[-\w.~+\/]+={0,2}/gi
const ASSIGNMENT = new RegExp(
  '("?)([\\w-]*?(?:api[_-]?key|access[_-]?token|auth[_-]?token|refresh[_-]?token|password|passwd|client[_-]?secret|secret|private[_-]?key))("?)(\\s*[:=]\\s*)("[^"]*"|\'[^\']*\'|[^\\s,;}\\]]+)',
  'gi',
)

/**
 * Replace credential-shaped substrings in exported text with {@link REDACTED}.
 * Quoting around an assignment value is preserved so JSONL exports stay
 * parseable; the marker itself carries no secret material.
 * @param text - serialized Session log or formatted Markdown transcript.
 * @returns the scrubbed text.
 */
export function redactSecrets(text: string): string {
  return text
    .replace(JWT, REDACTED)
    .replace(URL_CREDENTIAL, '$1:[REDACTED]@')
    .replace(KNOWN_KEYS, REDACTED)
    .replace(AUTHORIZATION, '$1[REDACTED]')
    .replace(BEARER, 'Bearer [REDACTED]')
    .replace(ASSIGNMENT, (_match, openQuote: string, name: string, closeQuote: string, separator: string, value: string) => {
      let replacement = REDACTED
      if (value.startsWith('"')) replacement = `"${REDACTED}"`
      else if (value.startsWith("'")) replacement = `'${REDACTED}'`
      return `${openQuote}${name}${closeQuote}${separator}${replacement}`
    })
}
