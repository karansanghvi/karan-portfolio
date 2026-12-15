import { useEffect, useMemo } from 'react'
import { REST_POSE, useRig } from '../rig'
import { createFloorShadowTexture } from '../textures'

/** Soft shadow on the floor; it moves under him while he stands. */
function FloorShadow() {
  const { floorShadow } = useRig()
  const texture = useMemo(() => createFloorShadowTexture(), [])
  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh ref={floorShadow} rotation={[-Math.PI / 2, 0, 0]} position={[REST_POSE.shadowX, 0.01, REST_POSE.shadowZ]}>
      <planeGeometry args={[5.6, 2.4]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} />
    </mesh>
  )
}

export default FloorShadow
