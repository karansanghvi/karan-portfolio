/** How long the scroll position must hold still to count as settled. */
const SETTLE_MS = 100
/** Give up waiting after this long and focus anyway. */
const MAX_WAIT_MS = 3000

/**
 * Focus `el` once the current (smooth) page scroll has settled, without
 * scrolling again. Only if the element still ends up off-screen (a short
 * window) is it nudged into view, by the smallest amount.
 */
export function focusAfterScroll(el: HTMLElement): void {
  const start = performance.now()
  let lastY = window.scrollY
  let still = start

  const tick = (now: number) => {
    if (window.scrollY !== lastY) {
      lastY = window.scrollY
      still = now
    }
    const settled = now - still >= SETTLE_MS
    if (!settled && now - start < MAX_WAIT_MS) {
      requestAnimationFrame(tick)
      return
    }
    el.focus({ preventScroll: true })
    // Never nudge while a scroll may still be running.
    const r = el.getBoundingClientRect()
    if (settled && (r.top < 0 || r.bottom > window.innerHeight)) el.scrollIntoView({ block: 'nearest' })
  }
  requestAnimationFrame(tick)
}
