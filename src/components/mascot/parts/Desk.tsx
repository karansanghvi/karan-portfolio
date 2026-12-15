import { useMaterials } from '../materials'
import Part from './Part'

const LEGS: [number, number][] = [
  [-1.8, -0.25],
  [1.8, -0.25],
  [-1.8, 1.35],
  [1.8, 1.35],
]

function Desk() {
  const m = useMaterials()

  return (
    <group>
      <Part material={m.desk} position={[0, 1.62, 0.55]}>
        <boxGeometry args={[4.0, 0.16, 1.9]} />
      </Part>
      {LEGS.map(([x, z]) => (
        <Part key={`${x},${z}`} material={m.metal} position={[x, 0.77, z]}>
          <boxGeometry args={[0.12, 1.54, 0.12]} />
        </Part>
      ))}
    </group>
  )
}

export default Desk
