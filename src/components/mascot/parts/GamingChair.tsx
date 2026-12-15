import { useMaterials } from '../materials'
import Part from './Part'

const SIDES = [-1, 1] as const
const BACK_TILT = -0.08
const LEGS = Array.from({ length: 5 }, (_, k) => (k * Math.PI * 2) / 5 + 0.3)

/** Gaming chair with teal accents, behind the character. */
function GamingChair() {
  const m = useMaterials()

  return (
    <group position={[0, 0, -1.12]}>
      {/* backrest, headrest, centre stripe and pillow */}
      <Part material={m.chair} position={[0, 2.7, 0]} rotation={[BACK_TILT, 0, 0]}>
        <boxGeometry args={[1.7, 2.7, 0.26]} />
      </Part>
      <Part material={m.chair} position={[0, 4.15, -0.12]} rotation={[BACK_TILT, 0, 0]}>
        <boxGeometry args={[2.25, 0.7, 0.3]} />
      </Part>
      {SIDES.map((sd) => (
        <group key={`wing${sd}`}>
          <Part material={m.chair} position={[sd * 1.0, 2.65, 0.1]} rotation={[BACK_TILT, 0, sd * -0.05]}>
            <boxGeometry args={[0.34, 2.5, 0.46]} />
          </Part>
          <Part material={m.chairAccent} position={[sd * 0.84, 2.65, 0.11]} rotation={[BACK_TILT, 0, sd * -0.05]}>
            <boxGeometry args={[0.08, 2.4, 0.48]} />
          </Part>
          <Part material={m.chairAccentMatte} position={[sd * 0.62, 4.18, 0.05]}>
            <boxGeometry args={[0.2, 0.36, 0.06]} />
          </Part>
        </group>
      ))}
      <Part material={m.chairAccent} position={[0, 2.7, 0.15]} rotation={[BACK_TILT, 0, 0]}>
        <boxGeometry args={[0.5, 2.3, 0.04]} />
      </Part>
      <Part material={m.pillow} position={[0, 4.02, 0.26]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.19, 0.7, 8, 16]} />
      </Part>

      {/* seat and armrests */}
      <Part material={m.chair} position={[0, 1.05, 0.6]}>
        <boxGeometry args={[1.7, 0.28, 1.5]} />
      </Part>
      {SIDES.map((sd) => (
        <group key={`arm${sd}`}>
          <Part material={m.chairAccent} position={[sd * 0.82, 1.24, 0.6]}>
            <boxGeometry args={[0.22, 0.2, 1.5]} />
          </Part>
          <Part material={m.chairSteel} position={[sd * 1.0, 1.42, 0.55]}>
            <boxGeometry args={[0.1, 0.55, 0.1]} />
          </Part>
          <Part material={m.chair} position={[sd * 1.0, 1.72, 0.6]}>
            <boxGeometry args={[0.22, 0.09, 0.75]} />
          </Part>
        </group>
      ))}

      {/* gas lift and five-star base with casters */}
      <Part material={m.chairSteel} position={[0, 0.5, 0.6]}>
        <cylinderGeometry args={[0.09, 0.11, 0.85, 16]} />
      </Part>
      {LEGS.map((a) => (
        <group key={a}>
          <Part
            material={m.chairSteel}
            position={[Math.cos(a) * 0.42, 0.16, 0.6 + Math.sin(a) * 0.42]}
            rotation={[0, -a, 0]}
          >
            <boxGeometry args={[0.85, 0.08, 0.12]} />
          </Part>
          <Part material={m.chair} position={[Math.cos(a) * 0.85, 0.09, 0.6 + Math.sin(a) * 0.85]}>
            <sphereGeometry args={[0.09, 12, 12]} />
          </Part>
        </group>
      ))}
    </group>
  )
}

export default GamingChair
