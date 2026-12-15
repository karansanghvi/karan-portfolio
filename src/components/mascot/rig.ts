import { createContext, createRef, useContext, type RefObject } from 'react'
import type { CanvasTexture, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial } from 'three'
import { restPose } from './animation'
import { motion } from './mascotTheme'

type Ref<T> = RefObject<T | null>

/**
 * Handles to everything that moves. Parts attach their refs here; the single
 * animation loop (useMascotAnimation) writes the pose into them each frame.
 */
export interface MascotRig {
  root: Ref<Group>
  head: Ref<Group>
  glasses: Ref<Group>
  mouth: Ref<Mesh>
  body: Ref<Mesh>
  eyes: Ref<Mesh>[]
  arms: Ref<Group>[]
  fingers: Ref<Mesh>[][]
  steam: Ref<Mesh>[]
  halo: Ref<MeshBasicMaterial>
  keys: MeshStandardMaterial[]
  screen: CanvasTexture
}

const refs = <T,>(n: number) => Array.from({ length: n }, () => createRef<T>())

export function createRig(keys: MeshStandardMaterial[], screen: CanvasTexture): MascotRig {
  return {
    root: createRef(),
    head: createRef(),
    glasses: createRef(),
    mouth: createRef(),
    body: createRef(),
    eyes: refs<Mesh>(2),
    arms: refs<Group>(2),
    fingers: [refs<Mesh>(4), refs<Mesh>(4)],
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
