/**
 * Strips the decline marker from a streamed answer, however the text is
 * chunked. The model starts refusals with the marker (see prompt.ts); the
 * visitor must never see it.
 *
 * - At the start (after leading whitespace): held back only while the text
 *   could still be the marker. A full marker sets `declined`; anything else
 *   is released unchanged.
 * - Later in the text: removed defensively (does not set `declined`). A
 *   tail that could be the start of a marker is held until the next chunk.
 */
import { DECLINE_MARKER } from './config.ts'

/** Length of the longest suffix of `text` that is a proper prefix of `marker`. */
function partialMarkerTail(text: string, marker: string): number {
  for (let n = Math.min(text.length, marker.length - 1); n > 0; n--) {
    if (marker.startsWith(text.slice(-n))) return n
  }
  return 0
}

export class DeclineFilter {
  declined = false
  private readonly marker: string
  /** Undecided opening text (could still be the marker). */
  private opening = ''
  private decided = false
  /** Text after the opening, held only while its tail could start a marker. */
  private tail = ''
  /** After a leading marker, drop the whitespace that follows it. */
  private trimNext = false

  constructor(marker = DECLINE_MARKER) {
    this.marker = marker
  }

  /** Feed one chunk; returns the text that is safe to show now. */
  push(text: string): string {
    if (this.decided) return this.release(text)
    this.opening += text
    const trimmed = this.opening.trimStart()
    if (trimmed.startsWith(this.marker)) {
      this.declined = true
      this.decided = true
      this.trimNext = true
      this.opening = ''
      return this.release(trimmed.slice(this.marker.length))
    }
    if (trimmed.length === 0 || this.marker.startsWith(trimmed)) return '' // still could be the marker
    this.decided = true
    const out = this.opening
    this.opening = ''
    return this.release(out)
  }

  /** End of stream: whatever is still held (a partial marker is just text). */
  flush(): string {
    const out = this.opening + this.tail
    this.opening = ''
    this.tail = ''
    return this.trimNext ? out.trimStart() : out
  }

  private release(text: string): string {
    let buffer = (this.tail + text).split(this.marker).join('')
    if (this.trimNext) {
      buffer = buffer.trimStart()
      if (buffer.length > 0) this.trimNext = false
    }
    const hold = partialMarkerTail(buffer, this.marker)
    this.tail = buffer.slice(buffer.length - hold)
    return buffer.slice(0, buffer.length - hold)
  }
}
