import { memo, useEffect, useMemo, type RefObject } from 'react'
import { MaterialsContext, createKeyMaterials, createMaterials, disposeMaterials } from './materials'
import { lights } from './mascotTheme'
import Character from './parts/Character'
import DeskSetup from './parts/DeskSetup'
import FloorMat from './parts/FloorMat'
import FloorShadow from './parts/FloorShadow'
import { KEY_COUNT } from './parts/Keyboard'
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
  const { root, glow } = rig
  const { screenGlow } = lights

  return (
    <MaterialsContext.Provider value={materials}>
      <RigContext.Provider value={rig}>
        <group ref={root} rotation={[REST_POSE.rootX, REST_POSE.rootY, 0]}>
          <FloorMat />
          <FloorShadow />
          <DeskSetup />
          <Character />
        </group>
        {/* The monitor's glow stays in world space, as in the design; it dims with the desk setup. */}
        <pointLight
          ref={glow}
          color={screenGlow.color}
          intensity={screenGlow.intensity}
          distance={screenGlow.distance}
          decay={0}
          position={screenGlow.position}
        />
      </RigContext.Provider>
    </MaterialsContext.Provider>
  )
}

/** Memoised: Mascot3D re-renders while he travels, the scene doesn't need to. */
export default memo(MascotScene)
