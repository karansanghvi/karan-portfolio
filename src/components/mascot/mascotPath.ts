/**
 * Where the 3D character sits for a given scroll position, ported from the
 * design's `renderVals()` (`wp()`, `sides`, the e/smoothstep blend, `rot`,
 * `faceY`). Pure: all DOM measurements come in through `PathEnv`.
 */

/** Size the design's mascot was laid out at; scales below are relative to it. */
export const DESIGN_MASCOT_SIZE = 300

export const path = {
  /** Side of the page each section's zone is on: 1 right, −1 left (hero … contact). */
  sides: [1, -1, 1, -1, 1, -1, 1, -1],
  activityBarW: 52,
  /** Fallback x offset: min((W − 52 − 96) / 2 − 170, 450) from the content centre. */
  fallbackOffset: { padding: 96, inset: 170, max: 450 },
  hero: { yRatio: 0.5, yOffset: 50, minY: 470, scale: 1.3 },
  section: { yRatio: 0.55, yOffset: 30, scale: 0.74 },
  projects: { fallbackYRatio: 0.3, scale: 0.66 },
  /** Projects index in `sections` (the zone that follows its heading). */
  projectsIndex: 5,
  mobile: {
    heroMaxScale: 0.85,
    heroMargin: 40,
    heroFallbackYRatio: 0.75,
    corner: { right: 54, bottom: 96, scale: 0.28 },
    /**
     * Phase 9: he moves up to clear `[data-mascot-avoid]` areas and focused
     * text fields, `gap` px above them, as long as his centre stays in the
     * bottom `maxLiftRatio` of the screen; past that he fades out instead.
     */
    dodge: { gap: 8, maxLiftRatio: 0.4 },
  },
  /**
   * Each move is centred on the moment the next section's top edge passes
   * his resting height (0.55·H + 30), less `lead` px of scroll, so he crosses
   * in the gap between sections and lands before the next label reaches him.
   * It lasts `length` × the section's height of scrolling, at least
   * `minLength` px. Hero → about starts `heroLead` px earlier still, since
   * he is largest there and would otherwise brush the about label.
   */
  blend: { length: 0.28, minLength: 220, lead: 40, heroLead: 50 },
  /** Phones keep the original timing (the design's 0.55 → 0.95 window). */
  mobileBlend: { length: 0.4, minLength: 0, lead: 0, heroLead: 0 },
  /** Mid-move dip, sin(e·π) shaped: scale and opacity at the midpoint. */
  dip: { scale: 0.85, opacity: 0.6 },
  /** The bubble hides while he travels (desktop): between these e values. */
  bubbleHidden: { from: 0.05, to: 0.95 },
  /**
   * Projects → ask (desktop): he comes down from above, past the last
   * project cards, so he stays invisible for the first `hiddenUntil` of the
   * move (by scroll distance) and fades in over the rest.
   */
  projectsToAskFade: { from: 5, hiddenUntil: 0.72 },
  /** Peak travel tilt in degrees; the layer itself turns by `layerTilt` of it. */
  tiltDeg: 9,
  layerTilt: 0.4,
  /** How far he turns toward the content: faceY = −side × faceAmount. */
  faceAmount: 0.5,
}

export interface Spot {
  x: number
  y: number
  /** Scale relative to the design's 300px mascot. */
  s: number
}

export interface PathEnv {
  /** Viewport width (without scrollbar) and height. */
  W: number
  H: number
  mobile: boolean
  reduced: boolean
  /** Horizontal centre of section k's mascot zone, or null if not found. */
  zoneX: (k: number) => number | null
  /** Vertical centre of the projects heading zone, or null. */
  projectsY: number | null
  /** Vertical centre of the mobile hero spot, or null. */
  heroMobileY: number | null
}

export interface Placement extends Spot {
  /** Travel tilt in degrees (0 while holding). */
  tiltDeg: number
  /** Base facing angle for the scene, radians. */
  faceY: number
  /** Section whose bubble shows. */
  near: number
  /** Travel blend, 0 (at `from`) → 1 (at `to`). */
  e: number
  /** Layer opacity (the mid-move dip). */
  opacity: number
}

export interface Move {
  /** Section he is leaving (or resting at, when e = 0). */
  from: number
  to: number
  /** Eased blend (smoothstep of `u`). */
  e: number
  /** Linear fraction of the move's scroll distance, 0–1. */
  u: number
}

const smoothstep = (v: number) => {
  const k = Math.min(1, Math.max(0, v))
  return k * k * (3 - 2 * k)
}

const lerp = (a: number, b: number, e: number) => a + (b - a) * e

/** The resting spot for section k (the design's `wp(k)`). */
export function spotFor(k: number, env: PathEnv): Spot {
  const { W, H } = env
  const { mobile } = path

  if (env.mobile) {
    if (k === 0) {
      return {
        x: W / 2,
        y: env.heroMobileY ?? H * mobile.heroFallbackYRatio,
        s: Math.min(mobile.heroMaxScale, (W - mobile.heroMargin) / DESIGN_MASCOT_SIZE),
      }
    }
    return { x: W - mobile.corner.right, y: H - mobile.corner.bottom, s: mobile.corner.scale }
  }

  const cx = path.activityBarW + (W - path.activityBarW) / 2
  const { padding, inset, max } = path.fallbackOffset
  const off = Math.min((W - path.activityBarW - padding) / 2 - inset, max)
  const x = env.zoneX(k) ?? cx + path.sides[k] * off

  if (k === 0) {
    const { yRatio, yOffset, minY, scale } = path.hero
    return { x, y: Math.max(H * yRatio + yOffset, minY), s: scale }
  }
  if (k === path.projectsIndex) {
    return { x, y: env.projectsY ?? H * path.projects.fallbackYRatio, s: path.projects.scale }
  }
  const { yRatio, yOffset, scale } = path.section
  return { x, y: H * yRatio + yOffset, s: scale }
}

/** His resting height for sections after the hero; moves cross here. */
export const crossingY = (H: number) => H * path.section.yRatio + path.section.yOffset

/**
 * Which move is under way. Works in scroll pixels relative to now:
 * `tops` are the sections' viewport tops and `remaining` is how far the page
 * can still scroll. Move k (section k → k+1) is centred just before section
 * k+1's top reaches `crossingY` (see `path.blend`), and is pulled earlier if
 * the page would end before it finishes.
 */
export function moveAt(tops: number[], H: number, remaining: number, reduced: boolean, mobile = false): Move {
  const last = tops.length - 1
  const y = crossingY(H)
  const blend = mobile ? path.mobileBlend : path.blend
  let prevEnd = -Infinity
  for (let k = 0; k < last; k++) {
    const length = Math.max(blend.minLength, Math.max(0, tops[k + 1] - tops[k]) * blend.length)
    let centre = tops[k + 1] - y - blend.lead - (k === 0 ? blend.heroLead : 0)
    centre = Math.min(centre, remaining - length / 2)
    const start = Math.max(centre - length / 2, prevEnd)
    const end = Math.max(centre + length / 2, start)
    prevEnd = end
    if (end <= 0) continue // already done
    const u = end > start ? Math.min(1, Math.max(0, -start / (end - start))) : 1
    const e = reduced ? (centre <= 0 ? 1 : 0) : smoothstep(u)
    if (e >= 1) continue
    return { from: k, to: k + 1, e, u }
  }
  return { from: last, to: last, e: 0, u: 0 }
}

/** Placement for a move (from → to at blend e). */
export function placementFor({ from, to, e, u }: Move, env: PathEnv): Placement {
  const a = spotFor(from, env)
  const b = to === from ? a : spotFor(to, env)
  const direction = b.x > a.x ? 1 : b.x < a.x ? -1 : 0
  const travel = env.reduced ? 0 : Math.sin(e * Math.PI)
  const dip = env.mobile ? 0 : travel
  const { from: fadeFrom, hiddenUntil } = path.projectsToAskFade
  const fadeIn =
    env.mobile || env.reduced || from !== fadeFrom || e === 0
      ? 1
      : smoothstep((u - hiddenUntil) / (1 - hiddenUntil))

  return {
    x: lerp(a.x, b.x, e),
    y: lerp(a.y, b.y, e),
    s: lerp(a.s, b.s, e) * (1 - (1 - path.dip.scale) * dip),
    tiltDeg: travel * path.tiltDeg * direction,
    faceY: lerp(-path.sides[from] * path.faceAmount, -path.sides[to] * path.faceAmount, e),
    near: e > 0.5 ? to : from,
    e,
    opacity: (1 - (1 - path.dip.opacity) * dip) * fadeIn,
  }
}
