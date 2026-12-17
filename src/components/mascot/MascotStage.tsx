import { useLayoutEffect, useRef, useState } from 'react'
import { sections } from '../../data/sections'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { subscribeScrollFrames } from '../../hooks/useScrollSection'
import { MASCOT_CANVAS_SIZE } from './canvasSize'
import { useMascotBubble } from './mascotBubble'
import { moveAt, path, placementFor, type PathEnv } from './mascotPath'
import { bubbleAnchor, type BubblePlacement } from './bubbleLayout'
import { dodgeObstacles } from './dodge'
import { useShortcutTip } from './useShortcutTip'
import MascotSlot from './MascotSlot'
import SpeechBubble from './SpeechBubble'
import './MascotStage.css'

/** The canvas is drawn at the design's largest scale (1.3); smaller spots scale it down. */
const CANVAS_SCALE = MASCOT_CANVAS_SIZE / 300
const HALF = MASCOT_CANVAS_SIZE / 2
/** How long the bubble stays up after a section change on phones. */
const MOBILE_BUBBLE_MS = 2500
/** Keeps the bubble readable when he is tiny (the design's max(0.3, scale)). */
const MIN_BUBBLE_SCALE = 0.3

function rectOf(selector: string): DOMRect | null {
  const el = document.querySelector(selector)
  if (!el) return null
  const r = el.getBoundingClientRect()
  return r.width > 0 || r.height > 0 ? r : null
}

/** Measures only what this frame needs, so a scroll frame reads at most a few rects. */
function measureEnv(mobile: boolean, reduced: boolean): PathEnv {
  return {
    W: document.documentElement.clientWidth || window.innerWidth,
    H: window.innerHeight,
    mobile,
    reduced,
    zoneX: (k) => {
      const r = rectOf(`#${sections[k].id} [data-mascot-zone]`)
      return r ? r.left + r.width / 2 : null
    },
    get projectsY() {
      const r = rectOf('#projhead')
      return r ? r.top + (r.height || 240) / 2 : null
    },
    get heroMobileY() {
      const r = rectOf('#hero-mascot-mobile')
      return r ? r.top + r.height / 2 : null
    },
  }
}

/** Viewport tops of all sections, and how far the page can still scroll. */
function measureSections() {
  const tops = sections.map((s) => document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity)
  const remaining = Math.max(0, document.documentElement.scrollHeight - window.innerHeight - window.scrollY)
  return { tops, remaining }
}

interface StageView {
  near: number
  faceY: number
  tiltDeg: number
  /** Bubble recently changed (phones show it briefly). */
  fresh: boolean
  /** Mid-travel on desktop: the section bubble fades out. */
  travelling: boolean
}

/**
 * The single fixed layer the 3D character lives in. It follows the scroll
 * tracker frame by frame and moves by CSS transform, written straight to the
 * DOM; React only re-renders when the bubble or his facing changes.
 */
interface MascotStageProps {
  /** The Search panel is open (ends or skips the ⌘K tip). */
  searchOpen?: boolean
}

function MascotStage({ searchOpen = false }: MascotStageProps) {
  const layer = useRef<HTMLDivElement>(null)
  const mobile = useMediaQuery('(max-width: 1000px)')
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const { override } = useMascotBubble()
  /** True while the bubble types; the 3D loop reads it to move his mouth. */
  const talking = useRef(false)
  /** The 3D scene has drawn (it loads after idle, and hides if WebGL fails). */
  const [shown, setShown] = useState(false)
  const [view, setView] = useState<StageView>({
    near: 0,
    faceY: -path.sides[0] * path.faceAmount,
    tiltDeg: 0,
    fresh: false,
    travelling: false,
  })

  useLayoutEffect(() => {
    const el = layer.current
    if (!el) return
    let first = true
    let lastNear = -1
    let timer = 0
    let raf = 0

    // The tracker's frames are the trigger; the move itself is timed from section edges.
    const update = () => {
      const { tops, remaining } = measureSections()
      const p = placementFor(
        moveAt(tops, window.innerHeight, remaining, reduced, mobile),
        measureEnv(mobile, reduced),
      )
      // Phones: step up off the Ask Karan rows and focused fields, or fade out.
      const dodge = mobile ? dodgeObstacles(p.x, p.y, p.s, window.innerHeight) : null
      const y = dodge?.y ?? p.y
      const opacity = dodge && !dodge.visible ? 0 : p.opacity
      const scale = p.s / CANVAS_SCALE
      el.style.transform =
        `translate3d(${(p.x - HALF).toFixed(1)}px, ${(y - HALF).toFixed(1)}px, 0) ` +
        `scale(${scale.toFixed(3)}) rotate(${(p.tiltDeg * path.layerTilt).toFixed(2)}deg)`
      el.style.opacity = opacity < 1 ? opacity.toFixed(3) : ''
      el.style.setProperty('--bubble-scale', (CANVAS_SCALE / Math.max(MIN_BUBBLE_SCALE, p.s)).toFixed(3))

      if (first) {
        // Place him before the first paint, then turn on the smoothing.
        first = false
        raf = requestAnimationFrame(() => el.classList.add('mascot-stage--ready'))
      }

      const nearChanged = lastNear !== -1 && p.near !== lastNear
      lastNear = p.near
      if (nearChanged) {
        window.clearTimeout(timer)
        timer = window.setTimeout(() => setView((v) => ({ ...v, fresh: false })), MOBILE_BUBBLE_MS)
      }
      const faceY = Math.round(p.faceY * 1000) / 1000
      const tiltDeg = Math.round(p.tiltDeg * 100) / 100
      const travelling = !mobile && p.e > path.bubbleHidden.from && p.e <= path.bubbleHidden.to
      setView((v) =>
        v.near === p.near && v.faceY === faceY && v.tiltDeg === tiltDeg && v.travelling === travelling && !nearChanged
          ? v
          : { near: p.near, faceY, tiltDeg, travelling, fresh: nearChanged || v.fresh },
      )
    }
    const unsubscribe = subscribeScrollFrames(update)

    // Focus and the on-screen keyboard move obstacles without scrolling. Read
    // focus a frame later, once activeElement has settled.
    const viewport = window.visualViewport
    let focusRaf = 0
    const afterFocus = () => {
      cancelAnimationFrame(focusRaf)
      focusRaf = requestAnimationFrame(update)
    }
    if (mobile) {
      document.addEventListener('focusin', afterFocus)
      document.addEventListener('focusout', afterFocus)
      viewport?.addEventListener('resize', update)
    }

    return () => {
      unsubscribe()
      document.removeEventListener('focusin', afterFocus)
      document.removeEventListener('focusout', afterFocus)
      viewport?.removeEventListener('resize', update)
      cancelAnimationFrame(focusRaf)
      window.clearTimeout(timer)
      cancelAnimationFrame(raf)
    }
  }, [mobile, reduced])

  // One-time "Psst… press ⌘K to search" in the hero (desktop).
  useShortcutTip({ shown, inHero: view.near === 0, mobile, reduced, searchOpen })

  const corner = mobile && view.near > 0
  const hasOverride = override !== null
  // Only once he's on screen. Desktop: always up while resting, faded out
  // mid-travel. Phones: in the hero and briefly after each change. An override
  // (Phase 8) always shows.
  const visible =
    shown &&
    (hasOverride || (mobile ? view.near === 0 || view.fresh : !view.travelling))
  const section = sections[view.near]
  const text = override ?? section.bubble
  const side = path.sides[view.near]
  // Desktop: beside his head, on the side toward the middle of the page. Phones: above him.
  const placement: BubblePlacement = mobile ? (corner ? 'aboveLeft' : 'above') : side === 1 ? 'left' : 'right'
  const anchor = bubbleAnchor(placement, section.mascotPose !== 'typing', side)

  return (
    <div ref={layer} className="mascot-stage" aria-hidden="true">
      <MascotSlot
        faceY={view.faceY}
        tiltDeg={view.tiltDeg}
        // `near` flips to the next section at the travel midpoint (e > 0.5), so the
        // pose swaps while he is smallest and most faded.
        pose={sections[view.near].mascotPose}
        thinkingFast={hasOverride}
        talking={talking}
        corner={corner}
        loaderSpot={view.near === 0}
        onShownChange={setShown}
      />
      <SpeechBubble
        text={text}
        visible={visible}
        placement={placement}
        anchor={anchor}
        reduced={reduced}
        talking={talking}
      />
    </div>
  )
}

export default MascotStage
