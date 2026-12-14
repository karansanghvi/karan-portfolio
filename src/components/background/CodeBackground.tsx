import { useEffect, useRef } from 'react'
import { backgroundCode, codeTokenColors } from '../../data/backgroundCode'
import { ACTIVE_LINE, activeLineIndex, codeOffset } from './activeLine'
import './CodeBackground.css'

/** Tunable values. Ported 1:1 from drawBg in the design reference. */
const BG = {
  font: '500 13px "JetBrains Mono", monospace',
  /** Line height, parallax and active-line position live in ./activeLine (shared with the status bar). */
  lineHeight: ACTIVE_LINE.lineHeight,
  /** Fallback only: the real glyph width is measured with measureText once the font loads. */
  charWidth: 8.4,
  indentChars: 4,

  /** Code text is fully visible until fadeStart px of scroll, then fades over fadeRange px. */
  fadeStart: 250,
  fadeRange: 650,
  fadeMin: 0.12,

  textAlpha: 0.09,
  activeTextAlpha: 0.22,
  /** Band alpha = bandAlphaBase + bandAlphaFade * fade. */
  bandAlphaBase: 0.4,
  bandAlphaFade: 0.6,
  /** Cursor only shows while fade is above this. */
  cursorMinFade: 0.5,
  blinkMs: 500,

  /** Layout, in CSS px. */
  mobileBreakpoint: 1000,
  activityBarWidth: 52,
  gutterWidth: 56,
  /** Code starts this far right of the gutter's left edge. */
  codeOffset: 64,
  /** Line numbers are right-aligned at this x inside the gutter. */
  lineNumberX: 46,
  rulerColumn: 100,
  minimapWidth: 70,
  minimapRowHeight: 4,
  minimapCharWidth: 1.1,
  minimapAlpha: 0.45,
  /** Height of the fixed header and status bar the minimap box moves between. */
  headerHeight: 80,
  statusBarHeight: 26,

  maxPixelRatio: 2,

  colors: {
    bg: '#0A0D12',
    gutter: '#0C1016',
    divider: '#141B24',
    ruler: '#111821',
    indentGuide: '#131A23',
    lineNumber: '#2A3442',
    teal: '#5EEAD4',
    bandFill: 'rgba(94,234,212,0.035)',
    bandEdge: 'rgba(94,234,212,0.10)',
    minimapView: 'rgba(226,232,240,0.07)',
    minimapViewEdge: 'rgba(94,234,212,0.5)',
  },
} as const

interface CodeBackgroundProps {
  /**
   * Overall page progress 0–1 for the minimap viewport box (section-based,
   * from useScrollSection). Falls back to the document scroll fraction.
   */
  progress?: number
}

function docScrollFraction() {
  const max = document.documentElement.scrollHeight - window.innerHeight
  return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
}

/** Full-screen canvas that looks like an editor backdrop: gutter, faint code, active line, minimap. */
function CodeBackground({ progress }: CodeBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const progressRef = useRef(progress)
  const requestDrawRef = useRef<() => void>(() => {})

  useEffect(() => {
    progressRef.current = progress
    requestDrawRef.current()
  }, [progress])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const src = backgroundCode
    const n = src.length
    const C = BG.colors
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    let w = 0
    let h = 0
    let dpr = 1
    let reduced = motionQuery.matches
    let blinkOn = true
    let lastKey = ''
    let raf = 0
    let timer = 0
    let charWidth: number = BG.charWidth

    /** Width of one monospace glyph in the canvas font, averaged over 100 chars for precision. */
    const measureCharWidth = () => {
      ctx.font = BG.font
      const measured = ctx.measureText('0'.repeat(100)).width / 100
      if (measured > 0 && measured !== charWidth) {
        charWidth = measured
        lastKey = ''
      }
    }

    const size = () => {
      w = window.innerWidth
      h = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, BG.maxPixelRatio)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      lastKey = ''
      // Resizing resets context state; re-measure in case zoom/DPR changed glyph metrics.
      measureCharWidth()
    }

    const draw = () => {
      const sp = Math.max(0, window.scrollY)
      const mobile = w < BG.mobileBreakpoint
      const frac = progressRef.current ?? docScrollFraction()
      const blink = !mobile && !reduced && blinkOn

      const key = `${Math.round(sp)}:${blink}:${w}:${h}:${dpr}:${mobile || frac.toFixed(3)}`
      if (key === lastKey) return
      lastKey = key

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalAlpha = 1
      ctx.fillStyle = C.bg
      ctx.fillRect(0, 0, w, h)
      if (mobile) return

      const LH = BG.lineHeight
      const CH = charWidth
      const gx = BG.activityBarWidth
      const codeX = gx + BG.codeOffset
      const mmW = BG.minimapWidth

      const off = codeOffset(sp, reduced)
      const first = Math.floor(off / LH)
      const dy = -(off % LH)
      const act = activeLineIndex(sp, h, reduced)
      const fade = Math.max(BG.fadeMin, 1 - Math.max(0, sp - BG.fadeStart) / BG.fadeRange)

      // Gutter
      ctx.fillStyle = C.gutter
      ctx.fillRect(gx, 0, BG.gutterWidth, h)
      ctx.fillStyle = C.divider
      ctx.fillRect(gx + BG.gutterWidth, 0, 1, h)

      // Ruler
      ctx.fillStyle = C.ruler
      ctx.fillRect(codeX + BG.rulerColumn * CH, 0, 1, h)

      // Active line band
      const ay = dy + (act - first) * LH
      const bandW = w - gx - mmW
      ctx.globalAlpha = BG.bandAlphaBase + BG.bandAlphaFade * fade
      ctx.fillStyle = C.bandFill
      ctx.fillRect(gx, ay, bandW, LH)
      ctx.fillStyle = C.bandEdge
      ctx.fillRect(gx, ay, bandW, 1)
      ctx.fillRect(gx, ay + LH - 1, bandW, 1)
      ctx.globalAlpha = 1

      // Lines
      ctx.font = BG.font
      ctx.textBaseline = 'middle'
      const rows = Math.ceil(h / LH) + 1
      for (let r = 0; r <= rows; r++) {
        const ln = first + r
        const y = dy + r * LH
        const line = src[((ln % n) + n) % n]
        const isActive = ln === act

        ctx.textAlign = 'right'
        ctx.fillStyle = isActive ? C.teal : C.lineNumber
        ctx.fillText(String(ln + 1), gx + BG.lineNumberX, y + LH / 2)
        ctx.textAlign = 'left'

        const indentW = BG.indentChars * CH
        ctx.fillStyle = C.indentGuide
        for (let g = 0; g < line.indent; g++) ctx.fillRect(codeX + g * indentW + 3, y, 1, LH)

        let cx = codeX + line.indent * indentW
        ctx.globalAlpha = (isActive ? BG.activeTextAlpha : BG.textAlpha) * fade
        for (const [kind, text] of line.tokens) {
          ctx.fillStyle = codeTokenColors[kind]
          ctx.fillText(text, cx, y + LH / 2)
          cx += text.length * CH
        }
        ctx.globalAlpha = 1

        if (isActive && blink && fade > BG.cursorMinFade) {
          ctx.fillStyle = C.teal
          ctx.fillRect(cx + 2, y + 5, 2, LH - 10)
        }
      }

      // Minimap
      const mx0 = w - mmW
      ctx.fillStyle = C.gutter
      ctx.fillRect(mx0, 0, mmW, h)
      ctx.fillStyle = C.divider
      ctx.fillRect(mx0, 0, 1, h)

      const RH = BG.minimapRowHeight
      const mmRows = Math.floor(h / RH)
      ctx.globalAlpha = BG.minimapAlpha
      for (let r = 0; r < mmRows; r++) {
        const line = src[r % n]
        let px = mx0 + 10 + line.indent * 4
        for (const [kind, text] of line.tokens) {
          const len = Math.min(text.length * BG.minimapCharWidth, mx0 + mmW - 8 - px)
          if (len <= 0) continue
          ctx.fillStyle = codeTokenColors[kind]
          ctx.fillRect(px, r * RH + 1, len, 2)
          px += len + 1
        }
      }
      ctx.globalAlpha = 1

      const vh = Math.max(60, h * 0.14)
      const vy = frac * (h - vh - BG.statusBarHeight) + BG.headerHeight * (1 - frac)
      ctx.fillStyle = C.minimapView
      ctx.fillRect(mx0 + 1, vy, mmW - 1, vh)
      ctx.fillStyle = C.minimapViewEdge
      ctx.fillRect(mx0 + 1, vy, 2, vh)
    }

    const requestDraw = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        draw()
      })
    }
    requestDrawRef.current = requestDraw

    // Blink timer runs only when the cursor can be seen.
    const updateTimer = () => {
      const want = !reduced && !document.hidden && w >= BG.mobileBreakpoint
      if (want && !timer) {
        timer = window.setInterval(() => {
          blinkOn = !blinkOn
          requestDraw()
        }, BG.blinkMs)
      } else if (!want && timer) {
        window.clearInterval(timer)
        timer = 0
      }
    }

    const onResize = () => {
      size()
      updateTimer()
      requestDraw()
    }
    const onMotionChange = () => {
      reduced = motionQuery.matches
      updateTimer()
      requestDraw()
    }

    size()
    draw()
    updateTimer()

    window.addEventListener('scroll', requestDraw, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    document.addEventListener('visibilitychange', updateTimer)
    motionQuery.addEventListener('change', onMotionChange)

    // Once the canvas font is ready, measure its real glyph width and redraw.
    let alive = true
    document.fonts?.load(BG.font).then(() => {
      if (!alive) return
      measureCharWidth()
      lastKey = ''
      requestDraw()
    })

    return () => {
      alive = false
      requestDrawRef.current = () => {}
      if (raf) cancelAnimationFrame(raf)
      if (timer) window.clearInterval(timer)
      window.removeEventListener('scroll', requestDraw)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', updateTimer)
      motionQuery.removeEventListener('change', onMotionChange)
    }
  }, [])

  return <canvas ref={canvasRef} className="code-background" aria-hidden="true" />
}

export default CodeBackground
