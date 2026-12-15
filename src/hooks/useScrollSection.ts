import { createContext, useContext, useEffect, useState } from 'react'
import { activeLineIndex } from '../components/background/activeLine'
import { sections } from '../data/sections'
import type { SectionId } from '../data/types'

/**
 * Scroll tracking for the editor chrome (tabs, progress line, status bar,
 * minimap) and, later, the 3D character.
 *
 * Model (ported from the design's `measure()`):
 * - An anchor line sits at 45% of the viewport height.
 * - `index` is the last section whose top is at or above the anchor.
 * - `progress` runs 0 → 1 from that section's top to the next section's top.
 * - `overall` is `(index + progress) / (sections − 1)`, clamped 0–1.
 *
 * Near the bottom of the page the last section may never reach the anchor.
 * In that case the anchor slides down over the final viewport of scrolling so
 * the last section's top meets it exactly at the bottom: the last section
 * becomes active and `overall` reaches 1, with no jump.
 *
 * The raw values (`progress`, `overall`) follow the design's formula and are
 * what the 3D character should use. The progress line, status-bar percentage
 * and loss curve show `displayProgress`, which starts at 0 at the very top.
 * `line` is the code background's highlighted line, for the status bar's "Ln".
 *
 * `EditorShell` measures once (`useScrollTracker`) and provides the result
 * through `ScrollSectionContext`; everything else reads it with
 * `useScrollSection()`.
 */
export interface ScrollState {
  /** Index of the active section in `sections`. */
  index: number
  /** Id of the active section. */
  sectionId: SectionId
  /** Progress through the active section, 0–1. */
  progress: number
  /** Progress through the whole page, 0–1. */
  overall: number
  /**
   * `overall` for display: 0 at the very top, 1 at the bottom. Equal to
   * `overall` from the second section on; inside the first section its
   * progress is rescaled, because the anchor line already sits partway into
   * the hero on load.
   */
  displayProgress: number
  /**
   * 1-based number of the line the code background highlights (the status
   * bar's "Ln"). Same calculation as CodeBackground, via ./activeLine.
   */
  line: number
}

const ANCHOR = 0.45
/** Smallest progress change worth a re-render. */
const THRESHOLD = 0.002

const LAST = sections.length - 1

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

export const initialScrollState: ScrollState = {
  index: 0,
  sectionId: sections[0].id,
  progress: 0,
  overall: 0,
  displayProgress: 0,
  line: 1,
}

/**
 * Active section and progress within it, given section tops relative to the
 * viewport and how far the page is from its bottom (`remaining`, in px).
 */
function locate(tops: number[], vh: number, maxScroll: number, remaining: number) {
  let anchor = vh * ANCHOR

  // Bottom of the page: slide the anchor down so the last section can reach it.
  const lastTopAtBottom = tops[LAST] - remaining
  if (Number.isFinite(lastTopAtBottom) && lastTopAtBottom > anchor) {
    const span = Math.min(vh, maxScroll)
    const f = span > 0 ? clamp01(1 - remaining / span) : 1
    anchor += (lastTopAtBottom - anchor) * f
  }

  let index = 0
  for (let k = 0; k < tops.length; k++) if (tops[k] <= anchor) index = k

  let progress = 0
  if (index < LAST) {
    const span = tops[index + 1] - tops[index]
    progress = span > 0 ? clamp01((anchor - tops[index]) / span) : 0
  }

  return { index, progress }
}

/** Reads section positions from the DOM and returns the current scroll state. */
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

function measure(): ScrollState {
  const vh = window.innerHeight || 1
  const scrollY = Math.max(0, window.scrollY)
  const tops = sections.map((s) => {
    const el = document.getElementById(s.id)
    return el ? el.getBoundingClientRect().top : Number.POSITIVE_INFINITY
  })
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh)

  const { index, progress } = locate(tops, vh, maxScroll, Math.max(0, maxScroll - scrollY))

  // Where the first section's progress starts at scrollY = 0; rescale from there to 0.
  let displaySectionProgress = progress
  if (index === 0) {
    const atTop = locate(
      tops.map((t) => t + scrollY),
      vh,
      maxScroll,
      maxScroll,
    )
    const p0 = atTop.index === 0 ? atTop.progress : 0
    displaySectionProgress = p0 < 1 ? clamp01((progress - p0) / (1 - p0)) : progress
  }

  return {
    index,
    sectionId: sections[index].id,
    progress,
    overall: clamp01((index + progress) / LAST),
    displayProgress: clamp01((index + displaySectionProgress) / LAST),
    line: activeLineIndex(scrollY, vh, reducedMotionQuery.matches) + 1,
  }
}

type ScrollFrameListener = (state: ScrollState) => void
const frameListeners = new Set<ScrollFrameListener>()
let latestFrame: ScrollState = initialScrollState

/**
 * Called on every frame the tracker measures (scroll, resize, layout
 * changes), even when the React state didn't change. For per-frame work that
 * shouldn't re-render, like positioning the 3D character. Returns an
 * unsubscribe function; the listener is called once right away.
 */
export function subscribeScrollFrames(listener: ScrollFrameListener): () => void {
  frameListeners.add(listener)
  listener(latestFrame)
  return () => {
    frameListeners.delete(listener)
  }
}

/**
 * Measures scroll position against the sections. Call it once (EditorShell);
 * other components should use `useScrollSection()` instead.
 */
export function useScrollTracker(): ScrollState {
  const [state, setState] = useState<ScrollState>(initialScrollState)

  useEffect(() => {
    let raf = 0

    const update = () => {
      raf = 0
      const next = measure()
      latestFrame = next
      frameListeners.forEach((listener) => listener(next))
      setState((prev) =>
        prev.index === next.index &&
        Math.abs(prev.progress - next.progress) <= THRESHOLD &&
        Math.abs(prev.displayProgress - next.displayProgress) <= THRESHOLD &&
        prev.line === next.line
          ? prev
          : next,
      )
    }

    /** Batch every trigger into one measurement per frame. */
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })

    // Content height changes (fonts, images, reveals) move section tops.
    const observer = new ResizeObserver(schedule)
    observer.observe(document.body)

    // Ln follows the background, which drops its parallax under reduced motion.
    reducedMotionQuery.addEventListener('change', schedule)

    let alive = true
    document.fonts?.ready.then(() => {
      if (alive) schedule()
    })

    // Covers first load, including opening the page at a #section link.
    schedule()

    return () => {
      alive = false
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      observer.disconnect()
      reducedMotionQuery.removeEventListener('change', schedule)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return state
}

export const ScrollSectionContext = createContext<ScrollState>(initialScrollState)

/** Current scroll state, as measured by EditorShell. */
export function useScrollSection(): ScrollState {
  return useContext(ScrollSectionContext)
}
