import { flatColors } from '../mascotTheme'
import { useMaterials } from '../materials'
import Part from './Part'

/** Steam puffs at the design's first frame (t = 0): progress p = k / 3. */
const STEAM = [0, 1, 2].map((k) => {
  const p = k / 3
  return {
    position: [1.6 + Math.sin(p * 6 + p * 5) * 0.06, 2.1 + p * 0.7, 0.6] as [number, number, number],
    opacity: flatColors.steamOpacity * (1 - p),
    scale: 0.6 + p * 1.2,
  }
})

/** Coffee mug with steam, and a low-poly plant. */
function DeskProps() {
  const m = useMaterials()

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
      {STEAM.map((s, k) => (
        <mesh key={k} position={s.position} scale={s.scale}>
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
