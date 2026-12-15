import { useFrame } from '@react-three/fiber'
import { useEffect, useRef, type RefObject } from 'react'
import type { MeshBasicMaterial } from 'three'
import { computePose, restPose, screenState, type Pose } from './animation'
import { motion } from './mascotTheme'
import type { MascotRig } from './rig'
import { drawCodeScreen } from './textures'

/** Values steered from outside the canvas (Phase 6c travel). */
export interface MascotControls {
  faceY: number
  tiltDeg: number
}

function applyPose(rig: MascotRig, pose: Pose) {
  rig.root.current?.rotation.set(pose.rootX, pose.rootY, 0)
  rig.head.current?.rotation.set(pose.headX, pose.headY, 0)
  if (rig.glasses.current) rig.glasses.current.position.y = pose.glassesY
  rig.mouth.current?.scale.set(pose.mouthScaleX, pose.mouthScaleY, 1)
  if (rig.body.current) rig.body.current.rotation.x = pose.bodyX
  rig.eyes.forEach((eye) => {
    if (eye.current) eye.current.scale.y = pose.eyeScaleY
  })
  pose.arms.forEach((arm, k) => {
    const group = rig.arms[k].current
    if (group) {
      group.rotation.x = arm.rx
      group.rotation.z = arm.rz
    }
    arm.fingerY.forEach((y, fi) => {
      const finger = rig.fingers[k][fi].current
      if (finger) finger.position.y = y
    })
  })
  pose.steam.forEach((puff, k) => {
    const mesh = rig.steam[k].current
    if (!mesh) return
    mesh.position.x = puff.x
    mesh.position.y = puff.y
    mesh.scale.setScalar(puff.scale)
    ;(mesh.material as MeshBasicMaterial).opacity = puff.opacity
  })
  if (rig.halo.current) rig.halo.current.opacity = pose.haloOpacity
}

interface FrameState {
  /** Animation clock in seconds. */
  t: number
  /** Clock time of the last screen redraw. */
  lastScreen: number
  /** Whether the still (fully typed) screen has been drawn. */
  stillDrawn: boolean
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
  { faceY, tiltDeg }: MascotControls,
  still: boolean,
  delta: number,
) {
  if (still) {
    applyPose(rig, restPose({ faceY, tiltDeg }))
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
  const pose = computePose(state.t, { ...pointer, faceY, tiltDeg })
  applyPose(rig, pose)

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
 * With `still` it holds the rest pose and the fully typed screen.
 */
export function useMascotAnimation(rig: MascotRig, controls: RefObject<MascotControls>, still: boolean) {
  const frame = useRef<FrameState>({ t: 0, lastScreen: -Infinity, stillDrawn: false })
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

  useFrame((_, delta) => {
    stepFrame(rig, frame.current, pointer.current, controls.current, still, delta)
  })
}
