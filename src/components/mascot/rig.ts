import { createContext, createRef, useContext, type RefObject } from 'react'
import type { CanvasTexture, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PointLight } from 'three'
import { restPose } from './animation'
import { motion } from './mascotTheme'

type Ref<T> = RefObject<T | null>

/**
 * Handles to everything that moves. Parts attach their refs here; the single
 * animation loop (useMascotAnimation) writes the pose into them each frame.
 */
export interface MascotRig {
  root: Ref<Group>
  /** Desk, chair, monitor, keyboard, mug and plant: shown only while typing. */
  deskSetup: Ref<Group>
  /** The monitor's teal glow light (dimmed with the desk setup). */
  glow: Ref<PointLight>
  floorShadow: Ref<Mesh>
  /** Round floor mat under him in the standing poses. */
  floorMat: Ref<Group>
  /** The figure, placed on the floor where he stands (never rotated, so his feet stay planted). */
  character: Ref<Group>
  /** Hips and everything above: shifts, turns, leans and sways per pose. */
  upper: Ref<Group>
  head: Ref<Group>
  glasses: Ref<Group>
  /** Shown only while typing. */
  headphones: Ref<Group>
  mouth: Ref<Mesh>
  body: Ref<Mesh>
  eyes: Ref<Mesh>[]
  arms: Ref<Group>[]
  /** Wrists, at the end of each arm. */
  hands: Ref<Group>[]
  fingers: Ref<Mesh>[][]
  /** Both legs (shown only while standing), turned to his stance; each leg leans from the ankle. */
  legsGroup: Ref<Group>
  legs: Ref<Group>[]
  /** Each shoe, pivoting at the toe (heel lift). */
  shoes: Ref<Group>[]
  /** The contact shadows under the shoes (faded with the legs). */
  contactShadows: Ref<MeshBasicMaterial>[]
  cap: Ref<Group>
  tassel: Ref<Group>
  diploma: Ref<Group>
  /** The juggling cubes: all three (scaled in and out), and each one. */
  cubes: Ref<Group>
  cube: Ref<Group>[]
  steam: Ref<Mesh>[]
  halo: Ref<MeshBasicMaterial>
  keys: MeshStandardMaterial[]
  screen: CanvasTexture
}

const refs = <T,>(n: number) => Array.from({ length: n }, () => createRef<T>())

export function createRig(keys: MeshStandardMaterial[], screen: CanvasTexture): MascotRig {
  return {
    root: createRef(),
    deskSetup: createRef(),
    glow: createRef(),
    floorShadow: createRef(),
    floorMat: createRef(),
    character: createRef(),
    upper: createRef(),
    head: createRef(),
    glasses: createRef(),
    headphones: createRef(),
    mouth: createRef(),
    body: createRef(),
    eyes: refs<Mesh>(2),
    arms: refs<Group>(2),
    hands: refs<Group>(2),
    fingers: [refs<Mesh>(4), refs<Mesh>(4)],
    legsGroup: createRef(),
    legs: refs<Group>(2),
    shoes: refs<Group>(2),
    contactShadows: refs<MeshBasicMaterial>(2),
    cap: createRef(),
    tassel: createRef(),
    diploma: createRef(),
    cubes: createRef(),
    cube: refs<Group>(3),
    steam: refs<Mesh>(3),
    halo: createRef(),
    keys,
    screen,
  }
}

export const RigContext = createContext<MascotRig | null>(null)

export function useRig(): MascotRig {
  const rig = useContext(RigContext)
  if (!rig) throw new Error('useRig must be used inside MascotScene')
  return rig
}

/** The still pose every part renders with before (or without) animation. */
export const REST_POSE = restPose({ faceY: motion.faceY, tiltDeg: 0 })
