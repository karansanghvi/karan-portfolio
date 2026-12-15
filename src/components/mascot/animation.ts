import { CODE_LENGTH } from './textures'
import { flatColors, motion, restingPose, type IdleWindow } from './mascotTheme'

/** Inputs that steer the scene from outside (pointer and Phase 6c travel). */
export interface PoseInput {
  /** Pointer position, −1…1 across the viewport. */
  mx: number
  my: number
  /** Base facing angle of the whole scene (radians). */
  faceY: number
  /** Extra travel tilt (degrees). */
  tiltDeg: number
}

export interface ArmPose {
  rx: number
  rz: number
  fingerY: number[]
}

export interface SteamPose {
  x: number
  y: number
  opacity: number
  scale: number
}

export interface Pose {
  rootX: number
  rootY: number
  headX: number
  headY: number
  glassesY: number
  mouthScaleX: number
  mouthScaleY: number
  bodyX: number
  eyeScaleY: number
  arms: ArmPose[]
  steam: SteamPose[]
  haloOpacity: number
  /** 1 while typing, 0 during the idle moments. */
  typing: number
}

export const smoothstep = (a: number, b: number, v: number) => {
  const k = Math.max(0, Math.min(1, (v - a) / (b - a)))
  return k * k * (3 - 2 * k)
}

/** 0 → 1 → 0 across an idle window, blended at both ends (the design's `win()`). */
export const idleWeight = (phase: number, [start, end, blend]: IdleWindow) =>
  smoothstep(start, start + blend, phase) * (1 - smoothstep(end - blend, end, phase))

const ARM_SIDES = [-1, 1]
const FINGERS = [0, 1, 2, 3]
const STEAM_OFFSETS = [0, 1, 2].map((k) => k / 3)

/** The full animated pose at time `t` (seconds), ported from the design's `loop()`. */
export function computePose(t: number, input: PoseInput): Pose {
  const { idle, arms, fingers, head, sway, pointer, blink, halo, steam } = motion
  const phase = t % idle.period
  const wLook = idleWeight(phase, idle.look)
  const wGlasses = idleWeight(phase, idle.glasses)
  const wStretch = idleWeight(phase, idle.stretch)
  const wType = 1 - idleWeight(phase, idle.typingPause)
  const tilt = (input.tiltDeg * Math.PI) / 180

  const armPoses = ARM_SIDES.map((side, k) => {
    const tap = arms.tap.reduce((sum, s) => sum + Math.sin(t * s.freq + k * s.phase) * s.amp, 0) * wType
    let rx = restingPose.armRaise + tap
    let rz = -side * restingPose.armSpread
    rx = rx * (1 - wStretch) + arms.stretchRaise * wStretch
    rz = rz * (1 - wStretch) + side * arms.stretchSpread * wStretch
    if (side === 1) {
      rx = rx * (1 - wGlasses) + arms.glassesRaise * wGlasses
      rz = rz * (1 - wGlasses) + arms.glassesSpread * wGlasses
    }
    const fingerY = FINGERS.map(
      (fi) =>
        fingers.restY +
        Math.max(0, Math.sin(t * fingers.freq + fi * fingers.fingerPhase + k * fingers.armPhase)) *
          fingers.lift *
          wType,
    )
    return { rx, rz, fingerY }
  })

  return {
    rootY:
      input.faceY +
      Math.sin(t * sway.speed) * sway.amount +
      input.mx * pointer.yaw +
      tilt * motion.tiltGain,
    rootX: input.my * pointer.pitch,
    headY:
      Math.sin(t * head.swaySpeed) * head.swayAmount * (1 - wLook) +
      Math.sin(t * head.lookSwaySpeed) * head.lookSwayAmount * wLook,
    headX:
      (restingPose.headTilt + Math.sin(t * head.bobSpeed) * head.bobAmount) * (1 - wLook) +
      head.stretchLean * wStretch,
    glassesY: motion.glassesLift * wGlasses,
    mouthScaleX: 1 + motion.smile.x * wLook,
    mouthScaleY: 1 + motion.smile.y * wLook,
    bodyX: motion.bodyStretchLean * wStretch,
    eyeScaleY: t % blink.period < blink.duration ? blink.closedScale : 1,
    arms: armPoses,
    steam: STEAM_OFFSETS.map((o) => {
      const p = (t * steam.speed + o) % 1
      return {
        x: steam.baseX + Math.sin(p * steam.driftFreq + o * steam.driftPhase) * steam.drift,
        y: steam.baseY + p * steam.rise,
        opacity: flatColors.steamOpacity * (1 - p),
        scale: steam.startScale + p * steam.grow,
      }
    }),
    haloOpacity: halo.base + Math.sin(t * halo.speed) * halo.amount,
    typing: wType,
  }
}

/**
 * The still pose (the Phase 6a look): the design's first frame with eyes
 * open and both arms at rest, without the typing tap. Used for
 * prefers-reduced-motion and as every part's initial transform.
 */
export function restPose(input: Pick<PoseInput, 'faceY' | 'tiltDeg'>): Pose {
  const pose = computePose(0, { mx: 0, my: 0, ...input })
  return {
    ...pose,
    eyeScaleY: 1,
    arms: pose.arms.map((arm) => ({ ...arm, rx: restingPose.armRaise })),
  }
}

/** How much of the monitor's code is typed at time `t`, and whether the cursor shows. */
export function screenState(t: number) {
  const { typeSpeed, loopPause, cursorRate } = motion.screen
  return {
    typed: (t * typeSpeed) % (CODE_LENGTH + loopPause),
    cursorOn: Math.floor(t * cursorRate) % 2 === 0,
  }
}
