import { DESIGN_MASCOT_SIZE, path } from './mascotPath'

/** Text fields that bring up a keyboard; he keeps clear of them while focused. */
const TEXT_FIELD = 'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]), textarea'

export interface Dodge {
  /** Where his centre goes (unchanged if nothing is in the way). */
  y: number
  /** False when he can't get clear without rising too far: fade him out. */
  visible: boolean
}

/** Rects he must not cover: marked areas plus the focused text field, lowest first. */
function obstacles(): DOMRect[] {
  const els = Array.from(document.querySelectorAll<HTMLElement>('[data-mascot-avoid]'))
  const focused = document.activeElement
  if (focused instanceof HTMLElement && focused.matches(TEXT_FIELD)) els.push(focused)
  return els
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.height > 0)
    .sort((a, b) => b.bottom - a.bottom)
}

/**
 * Phones only: keeps the parked character (centre x, y at scale s) off
 * interactive rows such as the Ask Karan chips and input. He is
 * pointer-events: none either way; this keeps those rows visible.
 */
export function dodgeObstacles(x: number, y: number, s: number, H: number): Dodge {
  const half = (DESIGN_MASCOT_SIZE * s) / 2
  const { gap, maxLiftRatio } = path.mobile.dodge
  let cy = y
  for (const r of obstacles()) {
    const overlaps = x + half > r.left && x - half < r.right && cy + half > r.top - gap && cy - half < r.bottom
    if (overlaps) cy = r.top - gap - half
  }
  return cy >= H * (1 - maxLiftRatio) ? { y: cy, visible: true } : { y, visible: false }
}
