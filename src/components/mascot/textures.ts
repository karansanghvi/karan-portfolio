import { CanvasTexture, SRGBColorSpace } from 'three'
import { props, screenColors } from './mascotTheme'

/** Code lines on the monitor: [indent, [width, color][]] (from the design's `drawCode`). */
const CODE_LINES: [number, [number, string][]][] = [
  [0, [[70, '#C3A6FF'], [96, '#7AB8FF'], [26, '#E2E8F0']]],
  [1, [[60, '#7AB8FF'], [130, '#A6E3A1']]],
  [1, [[84, '#7AB8FF'], [64, '#FFB454'], [36, '#E2E8F0']]],
  [2, [[104, '#C3A6FF'], [92, '#A6E3A1']]],
  [2, [[72, '#7AB8FF'], [116, '#FFB454']]],
  [1, [[40, '#E2E8F0']]],
  [1, [[96, '#C3A6FF'], [70, '#7AB8FF']]],
  [0, [[30, '#E2E8F0']]],
]

/** Total typed width of all code segments, in canvas px. */
export const CODE_LENGTH = CODE_LINES.reduce(
  (sum, [, segments]) => sum + segments.reduce((s, [w]) => s + w + 10, 0),
  0,
)

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/**
 * Draws the monitor's code screen.
 * @param typed how many px of code are typed (≥ CODE_LENGTH shows everything)
 * @param cursorOn whether the blinking cursor is visible
 */
export function drawCodeScreen(canvas: HTMLCanvasElement, typed: number, cursorOn: boolean) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const { width: w, height: h } = canvas
  ctx.clearRect(0, 0, w, h)
  roundRect(ctx, 4, 4, w - 8, h - 8, 22)
  ctx.fillStyle = screenColors.background
  ctx.fill()

  screenColors.windowDots.forEach((color, k) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(34 + k * 22, 30, 7, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.font = '600 18px monospace'
  ctx.fillStyle = screenColors.fileName
  ctx.fillText('portfolio.tsx', 112, 36)

  let remaining = typed
  let cursorX = 0
  let cursorY = 0
  CODE_LINES.forEach(([indent, segments], li) => {
    const y = 62 + li * 28
    let x = 70 + indent * 34
    ctx.fillStyle = screenColors.lineNumber
    ctx.font = '500 16px monospace'
    ctx.fillText(String(li + 1), 26, y + 12)
    segments.forEach(([width, color]) => {
      if (remaining <= 0) return
      const shown = Math.min(width, remaining)
      remaining -= width + 10
      ctx.fillStyle = color
      roundRect(ctx, x, y, Math.max(shown, 4), 14, 7)
      ctx.fill()
      cursorX = x + shown + 6
      cursorY = y
      x += width + 10
    })
  })
  if (cursorOn) {
    ctx.fillStyle = screenColors.cursor
    ctx.fillRect(cursorX, cursorY - 3, 9, 20)
  }
}

function toTexture(canvas: HTMLCanvasElement) {
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/** Monitor screen texture, drawn fully typed for now (Phase 6b animates it). */
export function createCodeScreenTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 300
  drawCodeScreen(canvas, Infinity, true)
  return toTexture(canvas)
}

/** Glowing `</>` logo on the monitor's back panel. */
export function createLogoTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.font = '800 72px monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.shadowColor = screenColors.logo
    ctx.shadowBlur = 18
    ctx.fillStyle = screenColors.logo
    ctx.fillText('</>', 128, 66)
  }
  return toTexture(canvas)
}

/** Soft radial shadow under the desk and chair. */
/** A black radial gradient; `stops` are [position 0–1, opacity] pairs. */
export function createFloorShadowTexture(
  stops: [number, number][] = [
    [0, 0.6],
    [1, 0],
  ],
) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    stops.forEach(([at, alpha]) => gradient.addColorStop(at, `rgba(0,0,0,${alpha})`))
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 128, 128)
  }
  return toTexture(canvas)
}

/** The Extensions panel's monogram font, scaled to a cube face. */
export const cubeTileFont = () => {
  const { px, tile } = props.cubes
  return `${tile.weight} ${(tile.font * px) / tile.size}px "JetBrains Mono", monospace`
}

/**
 * One face of a juggling cube: the Extensions panel's monogram tile (12 %
 * tint over the panel surface, a border and the letters in the tool's colour).
 */
export function drawCubeTile(canvas: HTMLCanvasElement, short: string, color: string) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const { px, tile, surface, tintAlpha } = props.cubes
  const k = px / tile.size
  ctx.clearRect(0, 0, px, px)
  ctx.fillStyle = surface
  ctx.fillRect(0, 0, px, px)
  ctx.globalAlpha = tintAlpha
  ctx.fillStyle = color
  ctx.fillRect(0, 0, px, px)
  ctx.globalAlpha = 1
  const line = Math.max(2, tile.border * k)
  roundRect(ctx, line / 2, line / 2, px - line, px - line, tile.radius * k)
  ctx.strokeStyle = color
  ctx.lineWidth = line
  ctx.stroke()
  ctx.font = cubeTileFont()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = color
  ctx.fillText(short, px / 2, px / 2 + k * 0.5)
}

export function createCubeTileTexture(short: string, color: string) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = props.cubes.px
  drawCubeTile(canvas, short, color)
  return toTexture(canvas)
}

/** A white radial glow, tinted per use. */
export function createGlowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    gradient.addColorStop(0, 'rgba(255,255,255,1)')
    gradient.addColorStop(0.35, 'rgba(255,255,255,0.35)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 64, 64)
  }
  return toTexture(canvas)
}
