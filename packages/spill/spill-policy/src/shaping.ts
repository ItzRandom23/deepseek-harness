/**
 * Model-facing text shaping for tool results: removes terminal decoration
 * and collapses immediately repeated lines before retention pricing, so
 * progress spam and color codes never spend the inline token budget.
 * @module @turbo-agent/turbo-spill-policy/shaping
 */
import type { ContentBlock } from '@turbo-agent/turbo-llm'

/** Which shaping passes run; resolved from plugin config in `apply`. */
export interface ShapingOptions {
  /** Remove ANSI escape sequences and carriage-return progress updates. */
  readonly stripAnsi: boolean
  /** Collapse runs of identical consecutive short non-empty lines behind a marker. */
  readonly collapseDuplicateLines: boolean
  /**
   * Maximum line length (UTF-16 code units) eligible for collapsing.
   * Longer repeated lines are payload, not progress spam, and stay intact
   * for the retention budget to spill instead.
   */
  readonly collapseDuplicateLineMaxLength: number
}

/** CSI, OSC, and single-character escape sequences. */
const ANSI_PATTERN = /\u001B\[[0-?]*[ -/]*[@-~]|\u001B\][^\u0007\u001B]*(?:\u0007|\u001B\\)|\u001B[@-_]/gu

/**
 * Remove ANSI escapes, normalize CRLF line endings, then keep only the text
 * after the last carriage return on each line: terminal progress updates
 * overwrite with `\r`, so earlier segments of a line are never
 * model-relevant.
 * @param text - raw tool-result text.
 * @returns the stripped text.
 */
function stripAnsiAndProgress(text: string): string {
  return text.replace(ANSI_PATTERN, '').replaceAll('\r\n', '\n').split('\n')
    .map((line) => {
      const carriageReturn = line.lastIndexOf('\r')
      return carriageReturn >= 0 ? line.slice(carriageReturn + 1) : line
    })
    .join('\n')
}

/**
 * Collapse runs of identical consecutive short non-empty lines, replacing
 * the extra copies with one omission marker line.
 * @param text - progress-stripped tool-result text.
 * @param maxLineLength - longest line length eligible for collapsing.
 * @returns the collapsed text.
 */
function collapseDuplicateLines(text: string, maxLineLength: number): string {
  const lines = text.split('\n')
  const collapsed: string[] = []
  let previous: string | undefined
  let repeated = 0
  const flushMarker = (): void => {
    if (repeated > 0) collapsed.push(`[... ${repeated} identical lines omitted]`)
    repeated = 0
  }
  for (const line of lines) {
    if (line !== '' && line.length <= maxLineLength && line === previous) {
      repeated += 1
      continue
    }
    flushMarker()
    collapsed.push(line)
    previous = line
  }
  flushMarker()
  return collapsed.join('\n')
}

/**
 * Shape the text blocks of one tool result under the resolved options.
 * Non-text blocks pass through untouched; the original array is returned
 * when nothing changed.
 * @param content - model-facing result content.
 * @param options - resolved shaping passes.
 * @returns the shaped content, or the input array when unchanged.
 */
export function shapeContent(content: readonly ContentBlock[], options: ShapingOptions): ContentBlock[] | readonly ContentBlock[] {
  if (!options.stripAnsi && !options.collapseDuplicateLines) return content
  const shaped = content.map((block) => {
    if (block.type !== 'text') return block
    let text = block.text
    if (options.stripAnsi) text = stripAnsiAndProgress(text)
    if (options.collapseDuplicateLines) text = collapseDuplicateLines(text, options.collapseDuplicateLineMaxLength)
    return text === block.text ? block : { ...block, text }
  })
  return shaped.some((block, index) => block !== content[index]) ? shaped : content
}
