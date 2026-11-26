/** Text selected for a collapsed, streaming reasoning row. */

// Probe a short tail first. A block with no recent paragraph boundary still uses
// the native regexp scan instead of walking every line in JavaScript.
const PREVIEW_TAIL_CHARS = 2_048

function scanParagraphs(text: string, separator: RegExp, start: number): string {
  let summary = ''
  while (true) {
    const nextParagraph = separator.exec(text)
    const paragraphEnd = nextParagraph === null ? text.length
      : nextParagraph.index + nextParagraph[0].indexOf('\n')
    const newline = text.indexOf('\n', start)
    if (newline !== -1 && newline <= paragraphEnd) {
      const candidate = text.slice(start, newline).trim()
      if (candidate !== '') summary = candidate
    }
    if (nextParagraph === null) return summary
    start = separator.lastIndex
  }
}

/**
 * Find the newest paragraph with a complete, nonempty first line.
 * @param text - the current reasoning text, including any unfinished tail.
 * @returns the trimmed first line, or an empty string before a preview is available.
 */
export function latestCompletedParagraphFirstLine(text: string): string {
  const separator = /\r?\n(?:[\t ]*\r?\n)+/g
  if (text.length > PREVIEW_TAIL_CHARS) {
    separator.lastIndex = text.length - PREVIEW_TAIL_CHARS
    if (separator.test(text)) {
      const summary = scanParagraphs(text, separator, separator.lastIndex)
      if (summary !== '') return summary
    }
    separator.lastIndex = 0
  }
  return scanParagraphs(text, separator, 0)
}
