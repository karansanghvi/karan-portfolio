import { useEffect, useMemo } from 'react'
import { restingPose } from './mascotTheme'
import { MaterialsContext, createMaterials, disposeMaterials } from './materials'
import Character from './parts/Character'
import Desk from './parts/Desk'
import DeskProps from './parts/DeskProps'
import FloorShadow from './parts/FloorShadow'
import GamingChair from './parts/GamingChair'
import Keyboard from './parts/Keyboard'
import Monitor from './parts/Monitor'

/** The whole desk scene, turned to the design's first-frame angle. */
function MascotScene() {
  const materials = useMemo(() => createMaterials(), [])
  useEffect(() => () => disposeMaterials(materials), [materials])

  return (
    <MaterialsContext.Provider value={materials}>
      <group rotation={restingPose.rootRotation}>
        <FloorShadow />
        <GamingChair />
        <Character />
        <Desk />
        <Keyboard />
        <Monitor />
        <DeskProps />
      </group>
    </MaterialsContext.Provider>
  )
}

export default MascotScene
