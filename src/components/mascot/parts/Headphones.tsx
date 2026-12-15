import { flatColors } from '../mascotTheme'
import { useMaterials } from '../materials'
import Part from './Part'

/** Amber over-ear headphones with teal LEDs on the cups. */
function Headphones() {
  const m = useMaterials()

  return (
    <group>
      <Part material={m.amber} position={[0, 0.02, -0.02]}>
        <torusGeometry args={[0.74, 0.065, 14, 40, Math.PI]} />
      </Part>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Part material={m.amber} position={[s * 0.74, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.24, 0.24, 0.18, 28]} />
          </Part>
          <Part material={m.earCup} position={[s * 0.64, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.19, 0.19, 0.08, 24]} />
          </Part>
          <Part position={[s * 0.84, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 0.02, 16]} />
            <meshBasicMaterial color={flatColors.teal} />
          </Part>
        </group>
      ))}
    </group>
  )
}

export default Headphones
