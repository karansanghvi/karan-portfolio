import { AdditiveBlending } from 'three'
import { flatColors, props } from '../mascotTheme'
import { useRig } from '../rig'

const { radius, thickness, rim, glow } = props.floorMat

/**
 * Round floor mat he stands on in the standing poses (it replaces the desk as
 * his ground): a flat dark disc with a faint teal glowing rim. Unlit, so its
 * colour matches the site; the contact and floor shadows draw on top of it.
 * Its materials are its own, so it can fade (see fade.ts).
 */
function FloorMat() {
  const { floorMat } = useRig()

  return (
    <group ref={floorMat} visible={false}>
      {/* Top face at y = 0, the floor his shoes rest on. */}
      <mesh position={[0, -thickness / 2, 0]}>
        <cylinderGeometry args={[radius, radius, thickness, 64]} />
        <meshBasicMaterial color={flatColors.floorMat} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, rim.tube, 8, 96]} />
        <meshBasicMaterial color={flatColors.teal} transparent opacity={rim.opacity} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, glow.y, 0]}>
        <ringGeometry args={[radius, radius + glow.width, 96]} />
        <meshBasicMaterial
          color={flatColors.teal}
          transparent
          opacity={glow.opacity}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

export default FloorMat
