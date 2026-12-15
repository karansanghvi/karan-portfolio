import { useMaterials } from '../materials'
import Part from './Part'

/** Messy tufts on top: [x, y, z, radius]. */
const TUFTS: [number, number, number, number][] = [
  [-0.25, 0.7, 0.18, 0.2],
  [0.05, 0.74, 0.22, 0.22],
  [0.3, 0.68, 0.12, 0.19],
  [-0.05, 0.72, -0.12, 0.21],
  [0.22, 0.64, 0.34, 0.16],
]

/** Short near-black hair: cap, back coverage, fringe sweep, crown, tufts and sideburns. */
function Hair() {
  const m = useMaterials()

  return (
    <group>
      <Part material={m.hair} position={[0, 0.02, -0.02]} rotation={[-0.32, 0, 0]}>
        <sphereGeometry args={[0.695, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.4]} />
      </Part>
      <Part material={m.hair}>
        <sphereGeometry args={[0.685, 40, 24, Math.PI, Math.PI, Math.PI * 0.22, Math.PI * 0.42]} />
      </Part>
      <Part material={m.hair} position={[0.06, 0.4, 0.3]} scale={[1.5, 0.46, 0.95]} rotation={[-0.42, 0, -0.14]}>
        <sphereGeometry args={[0.42, 40, 28]} />
      </Part>
      <Part material={m.hair} position={[-0.3, 0.38, 0.3]} scale={[1.0, 0.5, 0.9]} rotation={[-0.4, 0, 0.35]}>
        <sphereGeometry args={[0.3, 32, 24]} />
      </Part>
      <Part material={m.hair} position={[0, 0.52, 0.05]} scale={[1.32, 0.56, 1.25]}>
        <sphereGeometry args={[0.5, 40, 28]} />
      </Part>
      {TUFTS.map(([x, y, z, r], k) => (
        <Part
          key={k}
          material={m.hair}
          position={[x, y, z]}
          scale={[1.15, 0.55, 1.05]}
          rotation={[-0.3, k * 0.6, (k - 2) * 0.12]}
        >
          <sphereGeometry args={[r, 20, 16]} />
        </Part>
      ))}
      {[-1, 1].map((sd) => (
        <Part key={sd} material={m.hair} position={[sd * 0.6, 0.06, 0.2]} rotation={[0, sd * 0.35, 0]}>
          <boxGeometry args={[0.07, 0.22, 0.12]} />
        </Part>
      ))}
    </group>
  )
}

export default Hair
