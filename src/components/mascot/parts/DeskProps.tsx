import { flatColors } from '../mascotTheme'
import { useMaterials } from '../materials'
import { REST_POSE, useRig } from '../rig'
import Part from './Part'

/** Steam puffs sit 0.6 deep on the mug; x, y, size and fade are animated. */
const STEAM_Z = 0.6

/** Coffee mug with steam, and a low-poly plant. */
function DeskProps() {
  const m = useMaterials()
  const { steam } = useRig()

  return (
    <group>
      <Part material={m.white} position={[1.6, 1.86, 0.6]}>
        <cylinderGeometry args={[0.16, 0.14, 0.32, 24]} />
      </Part>
      <Part material={m.white} position={[1.78, 1.86, 0.6]}>
        <torusGeometry args={[0.09, 0.03, 10, 20]} />
      </Part>
      <Part material={m.coffee} position={[1.6, 2.021, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.145, 24]} />
      </Part>
      {REST_POSE.steam.map((s, k) => (
        <mesh key={k} ref={steam[k]} position={[s.x, s.y, STEAM_Z]} scale={s.scale}>
          <sphereGeometry args={[0.06, 10, 10]} />
          <meshBasicMaterial color={flatColors.steam} transparent opacity={s.opacity} depthWrite={false} />
        </mesh>
      ))}

      <Part material={m.pot} position={[1.85, 1.86, -0.05]}>
        <cylinderGeometry args={[0.2, 0.15, 0.32, 20]} />
      </Part>
      <Part material={m.leaf} position={[1.85, 2.22, -0.05]}>
        <icosahedronGeometry args={[0.3, 0]} />
      </Part>
      <Part material={m.leaf} position={[1.68, 2.42, 0.02]}>
        <icosahedronGeometry args={[0.2, 0]} />
      </Part>
    </group>
  )
}

export default DeskProps
