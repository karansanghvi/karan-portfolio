import { useEffect, useMemo } from 'react'
import { createFloorShadowTexture } from '../textures'

function FloorShadow() {
  const texture = useMemo(() => createFloorShadowTexture(), [])
  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -0.1]}>
      <planeGeometry args={[5.6, 2.4]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} />
    </mesh>
  )
}

export default FloorShadow
