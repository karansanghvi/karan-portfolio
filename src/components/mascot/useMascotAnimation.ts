import { useFrame } from '@react-three/fiber'
import { useEffect, useRef, useState, type RefObject } from 'react'
import type { Material, MeshBasicMaterial, Object3D } from 'three'
import type { MascotPose } from '../../data/types'
import { screenState, type Pose } from './animation'
import { createFader, setFade, type Fader } from './fade'
import { lights, motion, poses, props, talking as talk } from './mascotTheme'
import { mixPose, poseFor } from './poses'
import type { MascotRig } from './rig'
import { drawCodeScreen } from './textures'

/** Values steered from outside the canvas (Phase 6c travel, Phase 6d poses). */
export interface MascotControls {
  faceY: number
  tiltDeg: number
  /** The section pose he is in (or switching to). */
  pose: MascotPose
  /** The bubble's say() override is on: thinking taps his chin faster. */
  thinkingFast: boolean
  /** True while the speech bubble types: his mouth moves. */
  talking: RefObject<boolean>
  /** Parked small in the phone corner (pointing aims at the page instead). */
  corner: boolean
}

/** Scales a prop in or out, hiding it once it is too small to see. */
function showProp(obj: Object3D | null, weight: number) {
  if (!obj) return
  obj.visible = weight > props.hideBelow
  if (obj.visible) obj.scale.setScalar(weight)
}

/** Faders for the desk setup and headphones, made on the first frame (once the refs exist). */
interface Faders {
  desk: Fader
  phones: Fader
  mat: Fader
}

function createFaders(rig: MascotRig): Faders | null {
  const desk = rig.deskSetup.current
  const phones = rig.headphones.current
  const mat = rig.floorMat.current
  if (!desk || !phones || !mat) return null
  // The halo and steam fade through their per-frame opacity instead.
  const skip = new Set<Material>()
  if (rig.halo.current) skip.add(rig.halo.current)
  rig.steam.forEach((puff) => puff.current && skip.add(puff.current.material as Material))
  return {
    desk: createFader(desk, poses.deskSetup.minScale, skip),
    phones: createFader(phones, poses.headphones.minScale, skip),
    mat: createFader(mat, props.floorMat.minScale, skip),
  }
}

function applyPose(rig: MascotRig, pose: Pose, faders: Faders | null) {
  const root = rig.root.current
  if (root) {
    root.rotation.set(pose.rootX, pose.rootY, 0)
    root.position.set(pose.rootPosX, pose.rootPosY, 0)
    root.scale.setScalar(pose.rootScale)
  }
  const [px, py, pz] = poses.pivot
  rig.character.current?.position.set(px + pose.charX, pose.charY, pz + pose.charZ)
  const upper = rig.upper.current
  if (upper) {
    upper.position.set(pose.hipX, py, pose.hipZ)
    upper.rotation.set(pose.charRotX, pose.charRotY, pose.charRotZ)
  }
  rig.head.current?.rotation.set(pose.headX, pose.headY, pose.headZ)
  if (rig.glasses.current) rig.glasses.current.position.y = pose.glassesY
  rig.mouth.current?.scale.set(pose.mouthScaleX, pose.mouthScaleY, 1)
  if (rig.body.current) rig.body.current.rotation.x = pose.bodyX
  rig.eyes.forEach((eye) => {
    if (!eye.current) return
    eye.current.scale.y = pose.eyeScaleY
    eye.current.position.y = pose.eyeY
  })
  pose.arms.forEach((arm, k) => {
    const group = rig.arms[k].current
    if (group) {
      group.rotation.x = arm.rx
      group.rotation.z = arm.rz
    }
    const hand = rig.hands[k].current
    hand?.rotation.set(0, arm.handRy, arm.handRz)
    arm.fingerY.forEach((y, fi) => {
      const finger = rig.fingers[k][fi].current
      if (finger) finger.position.y = y
    })
  })
  pose.legs.forEach((leg, k) => {
    if (rig.legs[k].current) rig.legs[k].current.rotation.z = leg.rz
    if (rig.shoes[k].current) rig.shoes[k].current.rotation.x = leg.rx
  })
  showProp(rig.legsGroup.current, pose.legsShow)
  if (rig.legsGroup.current) rig.legsGroup.current.rotation.y = pose.legsYaw
  rig.contactShadows.forEach((shadow) => {
    if (shadow.current) shadow.current.opacity = pose.legsShow
  })
  showProp(rig.cap.current, pose.capShow)
  showProp(rig.diploma.current, pose.diplomaShow)
  showProp(rig.cubes.current, pose.cubesShow)
  if (pose.cubesShow > props.hideBelow) {
    pose.cubes.forEach((c, k) => {
      const cube = rig.cube[k].current
      if (!cube) return
      cube.position.set(c.x, c.y, c.z)
      cube.rotation.y = c.ry
    })
  }
  rig.tassel.current?.rotation.set(pose.tasselX, 0, pose.tasselZ)
  if (faders) {
    setFade(faders.desk, pose.deskShow)
    setFade(faders.phones, pose.phonesShow)
  }
  // Dimmed, never hidden: changing the number of lights would recompile shaders.
  if (rig.glow.current) rig.glow.current.intensity = lights.screenGlow.intensity * pose.deskShow
  const shadow = rig.floorShadow.current
  if (shadow) {
    shadow.position.x = pose.shadowX
    shadow.position.z = pose.shadowZ
    shadow.scale.set(pose.shadowScaleX, pose.shadowScaleZ, 1)
  }
  // The floor mat replaces the desk as his ground: it fades in as the desk fades out.
  if (faders) setFade(faders.mat, 1 - pose.deskShow)
  rig.floorMat.current?.position.set(px + pose.charX, 0, pz + pose.charZ)
  pose.steam.forEach((puff, k) => {
    const mesh = rig.steam[k].current
    if (!mesh) return
    mesh.position.x = puff.x
    mesh.position.y = puff.y
    mesh.scale.setScalar(puff.scale)
    ;(mesh.material as MeshBasicMaterial).opacity = puff.opacity * pose.deskShow
  })
  if (rig.halo.current) rig.halo.current.opacity = pose.haloOpacity * pose.deskShow
}

interface FrameState {
  /** Animation clock in seconds. */
  t: number
  /** Clock time of the last screen redraw. */
  lastScreen: number
  /** Whether the still (fully typed) screen has been drawn. */
  stillDrawn: boolean
  /** The pose being shown (null until the first frame). */
  pose: MascotPose | null
  /** The pose as it was when the current switch began, and how far the blend is (0–1). */
  blendFrom: Pose | null
  blend: number
  /** The last pose applied, kept as the start of the next blend. */
  last: Pose | null
  /** Chin-tap phase and its eased rate (thinking). */
  tapPhase: number
  tapRate: number
  faders: Faders | null
  /** Eased talking weight, 0–1. */
  talk: number
}

interface Pointer {
  mx: number
  my: number
}

/** Advances the scene by one rendered frame. */
function stepFrame(
  rig: MascotRig,
  state: FrameState,
  pointer: Pointer,
  { faceY, tiltDeg, pose: name, thinkingFast, talking, corner }: MascotControls,
  still: boolean,
  delta: number,
) {
  state.faders ??= createFaders(rig)
  if (still) {
    // Reduced motion: the still version of each pose, switched instantly.
    const pose = poseFor(name, 0, { mx: 0, my: 0, faceY, tiltDeg, tapPhase: 0, corner }, true)
    applyPose(rig, pose, state.faders)
    state.pose = name
    state.blendFrom = null
    state.last = pose
    rig.keys.forEach((key) => (key.emissiveIntensity = 0))
    if (!state.stillDrawn) {
      drawCodeScreen(rig.screen.image as HTMLCanvasElement, Infinity, true)
      rig.screen.needsUpdate = true
      state.stillDrawn = true
      state.lastScreen = -Infinity
    }
    return
  }
  state.stillDrawn = false

  const dt = Math.min(delta, motion.maxStep)
  state.t += dt

  // Chin taps: ease the rate so a change of speed never jumps the hand.
  const { tap } = poses.thinking
  const targetRate = thinkingFast ? tap.fastRate : tap.rate
  state.tapRate += (targetRate - state.tapRate) * Math.min(1, dt * tap.ease)
  state.tapPhase += state.tapRate * dt

  // A new section pose: blend from wherever he is now.
  if (state.pose !== name) {
    state.blendFrom = state.pose === null ? null : state.last
    state.blend = 0
    state.pose = name
  }
  const target = poseFor(name, state.t, { ...pointer, faceY, tiltDeg, tapPhase: state.tapPhase, corner }, false)
  let pose = target
  if (state.blendFrom) {
    state.blend = Math.min(1, state.blend + dt / poses.blendSeconds)
    pose = mixPose(state.blendFrom, target, state.blend)
    if (state.blend >= 1) state.blendFrom = null
  }
  // Talking while the bubble types: the mouth opens and closes over the pose's smile.
  state.talk += ((talking.current ? 1 : 0) - state.talk) * Math.min(1, dt * talk.ease)
  if (state.talk > 0.001) {
    const wave = talk.waves.reduce((sum, w) => sum + Math.sin(state.t * w.freq + w.phase) * w.amp, 0)
    const open = state.talk * Math.max(0, Math.min(1, 0.5 + wave))
    pose = { ...pose, mouthScaleX: pose.mouthScaleX * (1 + talk.openX * open), mouthScaleY: pose.mouthScaleY * (1 + talk.openY * open) }
  }
  applyPose(rig, pose, state.faders)
  state.last = pose

  // Key flashes: the design's per-frame chance and fade, scaled to 60 fps.
  const frames = dt * 60
  const { keys } = motion
  if (pose.typing > keys.typingThreshold && Math.random() < 1 - Math.pow(1 - keys.chancePerFrame, frames)) {
    rig.keys[Math.floor(Math.random() * rig.keys.length)].emissiveIntensity = keys.flash
  }
  const decay = Math.pow(keys.decayPerFrame, frames)
  rig.keys.forEach((key) => (key.emissiveIntensity *= decay))

  // Monitor code: redrawn on its own ~90 ms cadence, not every frame.
  if (state.t - state.lastScreen >= motion.screen.redrawEvery) {
    state.lastScreen = state.t
    const { typed, cursorOn } = screenState(state.t)
    drawCodeScreen(rig.screen.image as HTMLCanvasElement, typed, cursorOn)
    rig.screen.needsUpdate = true
  }
}

/**
 * The one animation loop for the scene. Keeps its own clock (advanced by the
 * frame delta, capped), so the 16 s idle cycle resumes where it paused.
 * Section poses blend over `poses.blendSeconds` when `controls.pose` changes.
 * With `still` it holds each pose's still version and the fully typed screen.
 */
export function useMascotAnimation(rig: MascotRig, controls: RefObject<MascotControls>, still: boolean) {
  const frame = useRef<FrameState>({
    t: 0,
    lastScreen: -Infinity,
    stillDrawn: false,
    pose: null,
    blendFrom: null,
    blend: 1,
    last: null,
    tapPhase: 0,
    tapRate: poses.thinking.tap.rate,
    faders: null,
    talk: 0,
  })
  const pointer = useRef<Pointer>({ mx: 0, my: 0 })

  useEffect(() => {
    if (still) return
    const onMove = (e: PointerEvent) => {
      pointer.current.mx = (e.clientX / (window.innerWidth || 1)) * 2 - 1
      pointer.current.my = (e.clientY / (window.innerHeight || 1)) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [still])

  // useFrame runs outside React's render, so a throw there would never reach
  // an error boundary (and would repeat every frame). Catch it once and
  // re-throw it during render, where MascotErrorBoundary hides the scene.
  const [, rethrow] = useState()
  const failed = useRef(false)
  useFrame((_, delta) => {
    if (failed.current) return
    try {
      stepFrame(rig, frame.current, pointer.current, controls.current, still, delta)
    } catch (error) {
      failed.current = true
      rethrow(() => {
        throw error
      })
    }
  })
}
