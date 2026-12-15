/**
 * Every color, material, light and camera value for the 3D character,
 * ported from `initMascot()` in design-reference/portfolio-v3-design.html.
 */

export type Vec3 = [number, number, number]

export interface MaterialSpec {
  color: number
  roughness: number
  metalness: number
}

const mat = (color: number, roughness = 0.6, metalness = 0): MaterialSpec => ({
  color,
  roughness,
  metalness,
})

/** Shared MeshStandardMaterial settings (the design's `M(color, roughness, metalness)`). */
export const materialSpecs = {
  skin: mat(0xa06a47, 0.55),
  hair: mat(0x120e0c, 0.9),
  blazer: mat(0x141519, 0.7),
  lapel: mat(0x0b0b0e, 0.22, 0.4),
  tee: mat(0xf1f1ef, 0.8),
  amber: mat(0xffb454, 0.35, 0.35),
  earCup: mat(0x1a2230, 0.8),
  eye: mat(0x120d0b, 0.3),
  gunmetal: mat(0x3d424b, 0.3, 0.85),
  mouth: mat(0x6b3a2a, 0.6),
  desk: mat(0x2a3548, 0.6, 0.1),
  metal: mat(0x3a4558, 0.35, 0.6),
  white: mat(0xe2e8f0, 0.4),
  chair: mat(0x0e1117, 0.42, 0.15),
  chairAccent: mat(0x2dd4bf, 0.45, 0.1),
  chairAccentMatte: mat(0x2dd4bf, 0.5),
  chairSteel: mat(0x232a36, 0.5, 0.3),
  pillow: mat(0xe2e8f0, 0.6),
  keyboardBase: mat(0x1a2230, 0.5, 0.3),
  spaceBar: mat(0x3a4558, 0.5, 0.1),
  monitorBezel: mat(0x0e1117, 0.35, 0.4),
  monitorPanel: mat(0x161b24, 0.4, 0.4),
  coffee: mat(0x3b2414, 0.4),
  pot: mat(0xc2603f, 0.8),
  leaf: mat(0x4ade80, 0.7),
} satisfies Record<string, MaterialSpec>

export type MaterialName = keyof typeof materialSpecs

/** Unlit and see-through materials (MeshBasic / transparent). */
export const flatColors = {
  teal: 0x5eead4,
  lens: 0x9fe8de,
  lensOpacity: 0.1,
  stubble: 0x1a1210,
  stubbleOpacity: 0.14,
  mustache: 0x120c0a,
  mustacheOpacity: 0.6,
  steam: 0xcbd5e1,
  steamOpacity: 0.5,
  keyIdle: 0x2f3a4c,
} as const

export const camera = {
  fov: 32,
  near: 0.1,
  far: 100,
  position: [0, 3, 9] as Vec3,
  lookAt: [0, 2.25, 0] as Vec3,
}

/** Camera rotation that looks from `camera.position` at `camera.lookAt`. */
export const cameraRotation: Vec3 = [
  -Math.atan2(camera.position[1] - camera.lookAt[1], camera.position[2] - camera.lookAt[2]),
  0,
  0,
]

/**
 * The design ran three r149 with legacy lighting, which multiplied every
 * light by π and used a linear distance falloff for point lights. Since r155
 * lights are physically based, so intensities are scaled to keep the look:
 * - all lights × π
 * - point lights use decay 0 (smooth cut-off at `distance`) and × 0.63, which
 *   matches the design's linear falloff where the light reaches the character.
 */
const LEGACY = Math.PI
const POINT_FALLOFF_MATCH = 0.63

export const lights = {
  hemisphere: { sky: 0xcfe3ff, ground: 0x20141c, intensity: 0.8 * LEGACY },
  key: {
    color: 0xffffff,
    intensity: 1.3 * LEGACY,
    position: [4, 7, 6] as Vec3,
    shadowMapSize: 1024,
    shadowRadius: 4,
    shadowCamera: { left: -4, right: 4, top: 5, bottom: -2 },
  },
  rim: { color: 0x5eead4, intensity: 2.4 * LEGACY, position: [-5, 4, -5] as Vec3 },
  fill: {
    color: 0xffb454,
    intensity: 1.1 * LEGACY * POINT_FALLOFF_MATCH,
    distance: 12,
    position: [3.5, 2, 3] as Vec3,
  },
  screenGlow: {
    color: 0x5eead4,
    intensity: 0.9 * LEGACY * POINT_FALLOFF_MATCH,
    distance: 2.4,
    position: [0, 2.4, 0.55] as Vec3,
  },
}

export const renderer = {
  toneMappingExposure: 1.2,
}

export { MASCOT_CANVAS_SIZE } from './canvasSize'

/** Base values of the pose the animation moves around (the design's first frame). */
export const restingPose = {
  headTilt: 0.1,
  armRaise: -0.85,
  armSpread: 0.13,
}

/** Texture colors for the monitor screen and logo. */
export const screenColors = {
  background: '#0b1018',
  windowDots: ['#FF6B6B', '#FFB454', '#A6E3A1'],
  fileName: '#7D8CA3',
  lineNumber: '#3A4558',
  cursor: '#5EEAD4',
  logo: '#5EEAD4',
}

/**
 * Animation numbers from the design's `loop()` and `drawCode()`.
 * Times are in seconds, angles in radians.
 */
/** An idle window: [start, end, blend] seconds within the cycle. */
export type IdleWindow = [number, number, number]

export const motion = {
  /** Slow side-to-side sway of the whole scene: sin(t × speed) × amount. */
  sway: { speed: 0.45, amount: 0.22 },
  /** Tilt toward the pointer (mx, my in −1…1) and the travel tilt (deg → rad × gain). */
  pointer: { yaw: 0.22, pitch: 0.05 },
  tiltGain: 2.2,
  /** Default base facing angle (the design's faceY in the hero). */
  faceY: -0.5,

  /** 16 s idle cycle; windows are [start, end, blend] (the design's `win()`). */
  idle: {
    period: 16,
    look: [10, 15.6, 0.5] as IdleWindow,
    glasses: [11.8, 13.4, 0.4] as IdleWindow,
    stretch: [13.4, 15.5, 0.45] as IdleWindow,
    /** Typing stops over the same span as the look, with a shorter blend. */
    typingPause: [10, 15.6, 0.35] as IdleWindow,
  },

  arms: {
    /** Two-sine tapping rhythm: sin(t × f + k × phase) × amp, k = arm index. */
    tap: [
      { freq: 19, phase: 2.1, amp: 0.06 },
      { freq: 31, phase: 1, amp: 0.03 },
    ],
    stretchRaise: -3.05,
    stretchSpread: 0.32,
    /** Right hand pushing the glasses up. */
    glassesRaise: -2.25,
    glassesSpread: -0.36,
  },
  fingers: { freq: 24, fingerPhase: 1.7, armPhase: 3, lift: 0.045, restY: -0.13 },

  head: {
    swayAmount: 0.08,
    swaySpeed: 0.6,
    lookSwayAmount: 0.06,
    lookSwaySpeed: 0.9,
    bobAmount: 0.025,
    bobSpeed: 4.2,
    stretchLean: -0.22,
  },
  glassesLift: 0.04,
  /** Bigger smile while looking at the camera: scale x/y grow by these. */
  smile: { x: 0.35, y: 0.6 },
  bodyStretchLean: -0.08,

  blink: { period: 4.2, duration: 0.12, closedScale: 0.12 },
  halo: { base: 0.14, amount: 0.04, speed: 3 },
  steam: { speed: 0.5, baseY: 2.1, rise: 0.7, baseX: 1.6, drift: 0.06, driftFreq: 6, driftPhase: 5, startScale: 0.6, grow: 1.2 },

  /** Random key flashes while typing, tuned per 60 fps frame like the design. */
  keys: { typingThreshold: 0.6, chancePerFrame: 0.5, flash: 1.5, decayPerFrame: 0.86 },

  screen: { typeSpeed: 300, loopPause: 500, redrawEvery: 0.09, cursorRate: 2.2 },

  /** Longest step the clock takes in one frame (avoids jumps after a pause). */
  maxStep: 0.1,
}
