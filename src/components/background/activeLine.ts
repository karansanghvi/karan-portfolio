/**
 * Geometry of the code background's active line, shared by CodeBackground
 * (which highlights it) and the scroll tracker (which shows it as the status
 * bar's "Ln"), so the two can never drift apart.
 */
export const ACTIVE_LINE = {
  /** Height of one code line, in CSS px. */
  lineHeight: 26,
  /** Code scrolls at this fraction of page scroll. */
  parallax: 0.55,
  /** Active line sits at this fraction of the viewport height. */
  at: 0.45,
} as const

/** Vertical offset of the code, in px. No parallax with reduced motion. */
export function codeOffset(scrollY: number, reducedMotion: boolean): number {
  return reducedMotion ? 0 : Math.max(0, scrollY) * ACTIVE_LINE.parallax
}

/** Zero-based index of the highlighted line. The editor shows it as index + 1. */
export function activeLineIndex(
  scrollY: number,
  viewportHeight: number,
  reducedMotion: boolean,
): number {
  const off = codeOffset(scrollY, reducedMotion)
  return Math.floor((off + viewportHeight * ACTIVE_LINE.at) / ACTIVE_LINE.lineHeight)
}
