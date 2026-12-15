import type { MascotPose } from '../../data/types'
import {
  ARM_SIDES,
  FINGERS,
  computePose,
  idleWeight,
  restPose,
  sceneYaw,
  smoothstep,
  type ArmPose,
  type Pose,
  type PoseInput,
} from './animation'
import { motion, poses, props } from './mascotTheme'

/** Everything a section pose reads besides the clock. */
export interface PoseContext extends PoseInput {
  /** Chin-tap phase (radians), advanced by the loop at an eased rate. */
  tapPhase: number
}

const lerp = (a: number, b: number, w: number) => a + (b - a) * w
const RIGHT = 1
const FINGERS_AT_REST = FINGERS.map(() => motion.fingers.restY)

/** A relaxed arm hanging at his side. */
const hangingArm = (side: number): ArmPose => ({
  rx: poses.standing.armHang.rx,
  rz: side * poses.standing.armHang.rz,
  handRy: 0,
  handRz: 0,
  fingerY: FINGERS_AT_REST,
})

/**
 * Standing alone (no desk setup or headphones), centred, turned mostly to the
 * camera, smiling; both arms down; the floor shadow under his feet.
 */
function standing(t: number, ctx: PoseContext, still: boolean): Pose {
  const base = still ? restPose(ctx) : computePose(t, ctx)
  const s = poses.standing
  const rootY = still ? base.rootY : sceneYaw(t, ctx, s.swayGain)
  return {
    ...base,
    rootY,
    rootPosX: s.scene.x,
    rootPosY: s.scene.y,
    rootScale: s.scene.scale,
    charX: s.spot[0],
    charY: s.spot[1],
    charZ: s.spot[2],
    hipX: 0,
    hipZ: 0,
    // Feet keep the stance (the section's facing, turned like his body at rest);
    // the scene's sway, pointer yaw and travel tilt are cancelled out.
    legsYaw: ctx.faceY * (1 - s.faceCamera) - rootY,
    charRotX: 0,
    charRotY: -rootY * s.faceCamera,
    charRotZ: still ? 0 : Math.sin(t * s.idleSway.speed) * s.idleSway.amount,
    headX: s.headX,
    headY: 0,
    headZ: 0,
    eyeY: 0,
    glassesY: 0,
    mouthScaleX: 1 + motion.smile.x,
    mouthScaleY: 1 + motion.smile.y,
    bodyX: 0,
    arms: ARM_SIDES.map(hangingArm),
    legs: ARM_SIDES.map(() => ({ rx: 0, rz: 0 })),
    deskShow: 0,
    phonesShow: 0,
    legsShow: 1,
    shadowX: poses.pivot[0] + s.spot[0],
    shadowZ: poses.pivot[2] + s.spot[2],
    shadowScaleX: poses.floorShadow.standing.scaleX,
    shadowScaleZ: poses.floorShadow.standing.scaleZ,
    typing: 0,
  }
}

const LEG_LENGTH = props.legs.hipY - props.legs.ankleY

/**
 * Shifts his weight by `amount` (0–1) of `shift`: the hips move along his
 * stance and the upper body tilts; the legs lean from the ankles so the feet
 * stay planted, and the unweighted heel lifts a little.
 */
function shiftWeight(p: Pose, amount: number, shift: { x: number; tilt: number }) {
  const x = amount * shift.x
  p.hipX += x * Math.cos(p.legsYaw)
  p.hipZ -= x * Math.sin(p.legsYaw)
  p.charRotZ += amount * shift.tilt
  const lean = -Math.asin(Math.max(-1, Math.min(1, x / LEG_LENGTH)))
  // Weight moves toward +x: the −x leg (k = 0) is the unweighted one.
  const unweighted = x >= 0 ? 0 : 1
  p.legs = ARM_SIDES.map((_, k) => ({ rx: k === unweighted ? amount * props.legs.heelLift : 0, rz: lean }))
}

/** A few waves with the right hand, a pause and a small weight shift. */
function waving(t: number, ctx: PoseContext, still: boolean): Pose {
  const p = standing(t, ctx, still)
  const w = poses.waving
  const phase = t % w.period
  const raise = still ? 1 : idleWeight(phase, w.raise)
  const shift = still ? 0 : idleWeight(phase, w.shift)
  const wave = still ? w.stillWave : Math.sin(t * w.wave.speed)
  const hang = hangingArm(RIGHT)

  p.arms[RIGHT] = {
    rx: lerp(hang.rx, w.arm.rx, raise),
    rz: lerp(hang.rz, w.arm.rz + wave * w.wave.amount, raise),
    handRy: w.palmTurn * raise,
    handRz: wave * w.wave.wrist * raise,
    fingerY: FINGERS_AT_REST,
  }
  shiftWeight(p, shift, w.shiftSide)
  return p
}

/** Cap on, diploma in hand; every few seconds he lifts it up proudly. */
function graduate(t: number, ctx: PoseContext, still: boolean): Pose {
  const p = standing(t, ctx, still)
  const g = poses.graduate
  const lift = still ? 0 : idleWeight(t % g.period, g.lift)
  const { tassel } = g

  p.arms[RIGHT] = {
    rx: lerp(g.hold.rx, g.raised.rx, lift),
    rz: lerp(g.hold.rz, g.raised.rz, lift),
    handRy: 0,
    handRz: lerp(g.hold.handRz, g.raised.handRz, lift),
    fingerY: FINGERS_AT_REST,
  }
  p.headX += g.liftHeadX * lift
  p.capShow = 1
  p.diplomaShow = 1
  p.tasselZ = still ? 0 : Math.sin(t * tassel.speed) * (tassel.amount + tassel.liftKick * lift)
  p.tasselX = still ? 0 : Math.sin(t * tassel.sideSpeed) * tassel.sideAmount
  return p
}

/**
 * Standing, weight on one leg, left arm folded across his waist, right hand
 * on his chin, head tilted, eyes up; slow sway and chin taps.
 */
function thinking(t: number, ctx: PoseContext, still: boolean): Pose {
  const p = standing(t, ctx, still)
  const th = poses.thinking
  const sway = still ? 0 : Math.sin(t * th.sway.speed)
  const tap = still ? 0 : Math.max(0, Math.sin(ctx.tapPhase))

  p.arms = ARM_SIDES.map(
    (_, k): ArmPose =>
      k === RIGHT
        ? {
            rx: th.arm.rx + tap * th.tap.amount,
            rz: th.arm.rz,
            handRy: 0,
            handRz: th.arm.handRz,
            fingerY: FINGERS.map((fi) => motion.fingers.restY + (fi === 0 ? tap * th.tap.finger : 0)),
          }
        : { rx: th.fold.rx, rz: th.fold.rz, handRy: 0, handRz: th.fold.handRz, fingerY: FINGERS_AT_REST },
  )
  p.charRotX = th.lean
  p.charRotZ = sway * th.sway.amount
  shiftWeight(p, 1, th.weight)
  p.headX = th.head.x
  p.headY = th.head.y + sway * th.sway.headAmount
  p.headZ = th.head.z
  p.eyeY = th.eyeLift
  p.mouthScaleX = 1
  p.mouthScaleY = 1
  return p
}

const POSES: Record<MascotPose, (t: number, ctx: PoseContext, still: boolean) => Pose> = {
  typing: (t, ctx, still) => (still ? restPose(ctx) : computePose(t, ctx)),
  waving,
  graduate,
  thinking,
}

/** The pose `name` at time `t`; `still` gives its reduced-motion version. */
export function poseFor(name: MascotPose, t: number, ctx: PoseContext, still: boolean): Pose {
  return POSES[name](t, ctx, still)
}

const mixArm = (a: ArmPose, b: ArmPose, w: number): ArmPose => ({
  rx: lerp(a.rx, b.rx, w),
  rz: lerp(a.rz, b.rz, w),
  handRy: lerp(a.handRy, b.handRy, w),
  handRz: lerp(a.handRz, b.handRz, w),
  fingerY: a.fingerY.map((y, fi) => lerp(y, b.fingerY[fi], w)),
})

/**
 * Blend from `a` (the pose as it was when the switch began) to the live pose
 * `b`. Blinks, steam and the monitor halo always follow `b`; the desk setup
 * and headphones fade with the same blend.
 */
export function mixPose(a: Pose, b: Pose, w: number): Pose {
  const k = smoothstep(0, 1, w)
  const m = (key: keyof Pose) => lerp(a[key] as number, b[key] as number, k)
  return {
    ...b,
    rootX: m('rootX'),
    rootY: m('rootY'),
    rootPosX: m('rootPosX'),
    rootPosY: m('rootPosY'),
    rootScale: m('rootScale'),
    charX: m('charX'),
    charY: m('charY'),
    charZ: m('charZ'),
    hipX: m('hipX'),
    hipZ: m('hipZ'),
    legsYaw: m('legsYaw'),
    charRotX: m('charRotX'),
    charRotY: m('charRotY'),
    charRotZ: m('charRotZ'),
    headX: m('headX'),
    headY: m('headY'),
    headZ: m('headZ'),
    eyeY: m('eyeY'),
    glassesY: m('glassesY'),
    mouthScaleX: m('mouthScaleX'),
    mouthScaleY: m('mouthScaleY'),
    bodyX: m('bodyX'),
    arms: a.arms.map((arm, i) => mixArm(arm, b.arms[i], k)),
    legs: a.legs.map((leg, i) => ({ rx: lerp(leg.rx, b.legs[i].rx, k), rz: lerp(leg.rz, b.legs[i].rz, k) })),
    deskShow: m('deskShow'),
    phonesShow: m('phonesShow'),
    legsShow: m('legsShow'),
    capShow: m('capShow'),
    diplomaShow: m('diplomaShow'),
    tasselX: m('tasselX'),
    tasselZ: m('tasselZ'),
    shadowX: m('shadowX'),
    shadowZ: m('shadowZ'),
    shadowScaleX: m('shadowScaleX'),
    shadowScaleZ: m('shadowScaleZ'),
    typing: m('typing'),
  }
}
