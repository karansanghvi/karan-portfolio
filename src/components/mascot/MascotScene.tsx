import { memo, useEffect, useMemo, type RefObject } from 'react'
import { MaterialsContext, createKeyMaterials, createMaterials, disposeMaterials } from './materials'
import Character from './parts/Character'
import Desk from './parts/Desk'
import DeskProps from './parts/DeskProps'
import FloorShadow from './parts/FloorShadow'
import GamingChair from './parts/GamingChair'
import Keyboard, { KEY_COUNT } from './parts/Keyboard'
import Monitor from './parts/Monitor'
import { REST_POSE, RigContext, createRig } from './rig'
import { createCodeScreenTexture } from './textures'
import { useMascotAnimation, type MascotControls } from './useMascotAnimation'

interface MascotSceneProps {
  controls: RefObject<MascotControls>
  /** Hold the still rest pose (prefers-reduced-motion). */
  still: boolean
}

/** The whole desk scene. Owns the shared materials, the rig and the animation loop. */
function MascotScene({ controls, still }: MascotSceneProps) {
  const materials = useMemo(() => createMaterials(), [])
  const rig = useMemo(() => createRig(createKeyMaterials(KEY_COUNT), createCodeScreenTexture()), [])
  useEffect(
    () => () => {
      disposeMaterials(materials)
      disposeMaterials(rig.keys)
      rig.screen.dispose()
    },
    [materials, rig],
  )

  useMascotAnimation(rig, controls, still)
  const { root } = rig

  return (
    <MaterialsContext.Provider value={materials}>
      <RigContext.Provider value={rig}>
        <group ref={root} rotation={[REST_POSE.rootX, REST_POSE.rootY, 0]}>
          <FloorShadow />
          <GamingChair />
          <Character />
          <Desk />
          <Keyboard />
          <Monitor />
          <DeskProps />
        </group>
      </RigContext.Provider>
    </MaterialsContext.Provider>
  )
}

/** Memoised: Mascot3D re-renders while he travels, the scene doesn't need to. */
export default memo(MascotScene)
