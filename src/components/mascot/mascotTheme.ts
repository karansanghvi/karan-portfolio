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
  /** Halo behind the monitor; the design's first frame sets 0.14. */
  haloOpacity: 0.14,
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

/**
 * The canvas is rendered at its largest display size (the design's 300px
 * canvas shown at 1.3×) and only ever scaled down with CSS, so it stays sharp.
 */
export const MASCOT_CANVAS_SIZE = 390

/** The design's first frame (t = 0, pointer centred, hero section). */
export const restingPose = {
  rootRotation: [0, -0.5, 0] as Vec3,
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
