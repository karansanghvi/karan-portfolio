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
  /** Phase 6d props: trousers and shoes, graduation cap, diploma. */
  trousers: mat(0x111216, 0.75),
  shoe: mat(0x1b1d22, 0.4, 0.15),
  capCloth: mat(0x0c0d10, 0.85),
  paper: mat(0xf3efe2, 0.75),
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
  /**
   * Standing poses' floor mat, unlit so it stays the site's surface-2 colour:
   * a touch lighter than the page background (#0A0D12).
   */
  floorMat: 0x141a23,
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

/** A loop window: [start, end, blend] seconds within a pose's period (see `idleWeight`). */
export type PoseWindow = IdleWindow

/**
 * Phase 6d section poses. Angles in radians, times in seconds, lengths in
 * scene units (the head is 0.66 across). Arm angles are the arm group's
 * rotation: rx swings it forward/up, rz out to the side (× side for both arms).
 * "Right hand" is the viewer's right arm (k = 1), as in the idle cycle.
 */
export const poses = {
  /** Blend time between the outgoing and incoming pose (lands in the travel dip). */
  blendSeconds: 0.5,
  /** The character turns and leans around this point (his seat / hips). */
  pivot: [0, 1.1, -0.4] as Vec3,

  /**
   * Desk setup and headphones: shown only while typing. They shrink toward
   * `minScale` as they fade during the pose blend, then are hidden.
   */
  deskSetup: { centre: [0, 1.4, 0.2] as Vec3, minScale: 0.6 },
  headphones: { minScale: 0.85 },

  /** The soft floor shadow: under the desk setup while typing, under him when standing. */
  floorShadow: {
    typing: { x: 0, z: -0.1, scaleX: 1, scaleZ: 1 },
    /** Round (the texture plane is 5.6 × 2.4), so turning never changes its shape. */
    standing: { scaleX: 0.32, scaleZ: 0.75 },
  },

  /** Shared by waving, graduate and thinking (no desk: he stands alone, centred). */
  standing: {
    /** Where he stands, relative to his seat: on the scene's turning axis, so he stays centred. */
    spot: [0, 0, 0.4] as Vec3,
    /**
     * Scene shift and size while standing (the camera never moves). Sized so
     * the mat's front edge and the cap's top have equal margins in the canvas.
     */
    scene: { x: 0, y: 0.36, scale: 0.92 },
    /** Share of the scene's sway and pointer yaw kept while standing. */
    swayGain: 0.4,
    /** How much he turns back toward the camera (1 = faces it fully; less leaves a turn toward the content). */
    faceCamera: 0.65,
    /** Relaxed hanging arm. */
    armHang: { rx: 0.06, rz: 0.12 },
    headX: 0.02,
    /** Gentle idle sway of his body. */
    idleSway: { speed: 0.9, amount: 0.015 },
  },

  waving: {
    period: 7,
    /** Arm up for a few waves, then down. */
    raise: [0, 3.4, 0.45] as PoseWindow,
    /** Small weight shift while the arm rests. */
    shift: [4.0, 6.4, 0.7] as PoseWindow,
    /**
     * Raised arm. It comes up in front of him (rx), not out to the side, so the
     * hand never swings past the canvas edge; the wave is a side-to-side rz.
     */
    arm: { rx: -2.75, rz: 0.35 },
    wave: { speed: 8.5, amount: 0.2, wrist: 0.32 },
    /** Wrist turn so the palm and fingers face the camera with the arm up. */
    palmTurn: Math.PI,
    shiftSide: { x: 0.07, tilt: 0.035 },
    /** Still (reduced motion): arm up, mid-wave. */
    stillWave: 0.5,
  },

  graduate: {
    period: 6,
    lift: [2.8, 5.0, 0.6] as PoseWindow,
    /** Right hand holding the diploma in front of his chest, and lifted up. */
    hold: { rx: -1.2, rz: -0.32, handRz: 0 },
    raised: { rx: -2.7, rz: 0.32, handRz: 0.25 },
    /** He looks up a little as he lifts it. */
    liftHeadX: -0.12,
    tassel: { speed: 1.8, amount: 0.2, sideSpeed: 1.3, sideAmount: 0.1, liftKick: 0.25 },
  },

  thinking: {
    /** Weight on one leg: hips shifted and tilted (feet stay planted). */
    weight: { x: 0.08, tilt: 0.04 },
    /** A slight lean back. */
    lean: -0.04,
    /** Right hand up at the right side of his chin (aimed so the arm doesn't cross his chest). */
    arm: { rx: -1.98, rz: -0.6, handRz: -0.4 },
    /** Left arm folded across his waist. */
    fold: { rx: -0.71, rz: 0.61, handRz: 0.5 },
    head: { x: -0.14, y: 0.12, z: 0.16 },
    /** Eyes glance up. */
    eyeLift: 0.05,
    sway: { speed: 0.5, amount: 0.02, headAmount: 0.04 },
    /** Chin taps: rate in rad/s (eased when it changes), and how far the hand lifts. */
    tap: { rate: 2.6, fastRate: 6.5, ease: 3, amount: 0.06, finger: 0.05 },
  },

  /**
   * Skills: a three-cube cascade. Throws alternate hands every `beat`; each
   * cube is caught `dwell` before its next throw and carried in the palm.
   */
  juggling: {
    beat: 0.42,
    dwell: 0.24,
    /** Both hands in front of his waist (arm rz × side, negative = inward). */
    arm: { rx: -1.15, rz: -0.12 },
    /** Hand loop: inward at the throw, outward at the catch (rz), and a dip before the throw (rx). */
    loop: { inward: 0.12, lift: 0.1, liftPhase: 0.4 },
    /** Where a cube sits above the wrist while held. */
    palm: [0, 0.2, 0.06] as Vec3,
    /**
     * Highest point of a throw, in his own coordinates (his chin is ≈ 3, the top
     * of his head ≈ 4): high beside his head toward the side away from the
     * bubble, low across his chest coming back, so his face stays clear.
     */
    apexY: { away: 3.5, back: 2.85 },
    /** Each throw's top drifts this far toward the side away from the bubble, and forward of him. */
    apexShift: { away: 1.1, back: 0.8 },
    apexForward: 0.3,
    /** Turns about the vertical per throw (whole turns, so a caught cube lands as it was thrown; letters stay upright). */
    spinTurns: 1,
    /** Head follows the cubes: how strongly, how much the highest one counts, and his head's height. */
    track: { yaw: 0.35, pitch: 0.22, focus: 3, headY: 3.34 },
    eyeLift: 0.04,
    /** Still (reduced motion): the three cubes frozen along one high throw, at these points of it (0 = in his palm). */
    stillAt: [0, 0.5, 0.78],
  },

  /**
   * Projects: he points at the cards with the arm on the content side; every
   * few seconds a little jab for emphasis.
   */
  pointing: {
    period: 3.2,
    jab: [0.5, 1.3, 0.25] as PoseWindow,
    /** Down and out toward the cards below (rz × the pointing side). */
    arm: { rx: -0.55, rz: 0.82 },
    /** The jab: the arm pushes a little further along the point, the finger stretches. */
    jabArm: { rx: -0.14, rz: 0.06, finger: 0.04 },
    /** Index finger out, the others curled into the palm (finger y in the hand). */
    finger: { extended: -0.25, curled: -0.04 },
    head: { x: 0.2, y: 0.3 },
    eyeDrop: -0.035,
    lean: 0.04,
    weight: { x: 0.06, tilt: 0.03 },
    /**
     * Phone corner: the page is to his left (and above), so he turns that way
     * and points across at it, roughly level.
     */
    corner: { arm: { rx: -0.35, rz: 1.72 }, head: { x: -0.04, y: 0.36 } },
  },
} satisfies Record<string, unknown>

/** Sizes of the Phase 6d props. */
export const props = {
  /** Below this weight a prop is hidden instead of drawn tiny. */
  hideBelow: 0.01,
  /**
   * Ears: flattened ovals, turned slightly forward. Only seen without the
   * headphones (the cups cover them while typing).
   */
  ears: { x: 0.64, y: -0.02, radius: 0.13, scale: [0.55, 1.1, 0.85] as Vec3, turn: 0.35 },
  legs: {
    /** Feet apart (each leg's x, from his centre). */
    footX: 0.28,
    /** Trousers run from the ankle (where they lean from) up into the hips. */
    ankleY: 0.16,
    hipY: 1.12,
    trouserRadius: 0.19,
    /** Shoe: a flattened sphere whose bottom rests exactly on the floor (y = 0). */
    shoe: { radius: 0.2, scale: [1, 0.5, 1.45] as Vec3, z: 0.09 },
    /** Heel lift (radians, about the toe) on the unweighted leg during a weight shift. */
    heelLift: 0.14,
  },
  /** A small, dark, tight shadow under each shoe, on top of the soft floor shadow. */
  contactShadow: {
    /** A little larger than the shoe, so it shows around it from the camera's low angle. */
    radius: 0.36,
    /** Stretched along the shoe. */
    scaleZ: 1.35,
    y: 0.006,
    /** Nudged back and left, away from the key light. */
    offsetX: -0.04,
    offsetZ: -0.05,
    /** Radial gradient stops: [position, opacity]. */
    stops: [
      [0, 0.95],
      [0.45, 0.7],
      [1, 0],
    ] as [number, number][],
  },
  /**
   * Round floor mat he stands on (standing poses only; it replaces the desk as
   * his ground). Its top is the floor, y = 0.
   */
  floorMat: {
    /** About 1.5 × his shoulder width (≈ 1.8). */
    radius: 1.35,
    thickness: 0.05,
    rim: { tube: 0.016, opacity: 0.75 },
    /** Faint glow just outside the rim, flat on the floor. */
    glow: { width: 0.22, opacity: 0.18, y: 0.002 },
    minScale: 0.8,
  },
  cap: {
    /** Snug on his head (no headphone band under it any more). */
    skull: { radius: 0.6, y: 0.42, scale: [1.08, 0.85, 1.1] as Vec3, coverage: 0.42 },
    board: { size: 1.35, thickness: 0.06, y: 0.92 },
    tilt: -0.12,
    button: { radius: 0.06, height: 0.03 },
    cord: { radius: 0.012, length: 0.56 },
    /** The tassel hangs from the front-right edge of the board. */
    tassel: { x: 0.52, z: 0.24, string: 0.3, radius: 0.04, length: 0.16 },
  },
  /** Arm joints, in the figure's own coordinates (shoulder × side for x). */
  arm: { shoulder: [0.74, 2.5, -0.4] as Vec3, length: 1.05 },
  /**
   * Juggling cubes: monogram tiles like the Extensions panel's (40 px tile,
   * 1 px border, 10 px radius, 800 14 px mono), drawn at `px` per tile.
   */
  cubes: {
    size: 0.36,
    px: 128,
    tile: { size: 40, border: 1, radius: 10, font: 14, weight: 800 },
    /** The panel's surface, under the tile's 12 % tint. */
    surface: '#0F141B',
    tintAlpha: 0x1f / 255,
    emissive: 0.55,
    halo: { scale: 1.05, opacity: 0.45 },
  },
  diploma: {
    radius: 0.075,
    length: 0.72,
    /** Where it sits in the hand. */
    offset: [0, -0.06, 0.12] as Vec3,
    ribbon: { radius: 0.082, tube: 0.018, bow: 0.04 },
  },
}

/**
 * The speech bubble. Positions are in the 390 px canvas (before the layer is
 * scaled); the bubble grows up and away from its tail tip, so it never covers
 * his face.
 */
export const speechBubble = {
  /** Slightly lighter than the surface colour (#0F141B). */
  background: '#161E28',
  border: 'rgba(94, 234, 212, 0.28)',
  text: '#E2E8F0',
  caret: '#5EEAD4',
  shadow: 'drop-shadow(0 10px 18px rgba(0, 0, 0, 0.5))',
  radius: 14,
  fontSize: 14,
  padding: { x: 14, y: 9 },
  /** Tail: base width, height, sideways slant toward him, and distance from the bubble's corner. */
  tail: { base: 14, height: 11, slant: 9, inset: 18 },
  /**
   * His head in the canvas, from the camera: x = x + sideShift × side (he
   * turns toward the content), and the top of his hair (or cap).
   */
  head: {
    seated: { x: 195, sideShift: 10.6, top: 49 },
    standing: { x: 195, sideShift: -3.4, top: 35 },
  },
  /** Tail tip: `dx` to the bubble's side of his head centre, and its height. */
  tip: {
    seated: { dx: 50, y: 60 },
    standing: { dx: 64, y: 42 },
    /** Phones: straight above his head, this far over the top. */
    aboveGap: 8,
  },
  /** Pop-in from the tail (with a slight overshoot) and fade-out toward it. */
  popInMs: 250,
  popOvershoot: 1.08,
  popOutMs: 180,
  /** Letter-by-letter typing. */
  typing: { charsPerSecond: 35, delayMs: 180 },
  caretBlinkMs: 900,
}

/** His mouth while the bubble types: quick, small, slightly irregular. */
export const talking = {
  /** How fast talking eases in and out (per second). */
  ease: 12,
  /** Sum of sines (rad/s, weight, phase), clamped to 0–1: the mouth's openness. */
  waves: [
    { freq: 17, amp: 0.55, phase: 0 },
    { freq: 11.3, amp: 0.35, phase: 1.3 },
    { freq: 26.5, amp: 0.2, phase: 2.1 },
  ],
  /** Mouth scale at full openness: taller and a bit narrower. */
  openY: 0.9,
  openX: -0.18,
}
