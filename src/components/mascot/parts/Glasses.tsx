import { flatColors } from '../mascotTheme'
import { useMaterials } from '../materials'
import Part from './Part'

const LENS_X = [-0.23, 0.23]

/** Octagonal gunmetal frames with faintly tinted lenses. */
function Glasses() {
  const m = useMaterials()

  return (
    <group>
      {LENS_X.map((x) => (
        <Part key={x} material={m.gunmetal} position={[x, 0, 0.66]} rotation={[0, 0, Math.PI / 8]}>
          <torusGeometry args={[0.175, 0.015, 8, 8]} />
        </Part>
      ))}
      <Part material={m.gunmetal} position={[0, 0.03, 0.67]}>
        <boxGeometry args={[0.12, 0.025, 0.025]} />
      </Part>
      {[-0.41, 0.41].map((x) => (
        <Part key={x} material={m.gunmetal} position={[x, 0.02, 0.38]}>
          <boxGeometry args={[0.025, 0.025, 0.55]} />
        </Part>
      ))}
      {LENS_X.map((x) => (
        <mesh key={`lens${x}`} position={[x, 0, 0.665]}>
          <circleGeometry args={[0.165, 8]} />
          <meshBasicMaterial color={flatColors.lens} transparent opacity={flatColors.lensOpacity} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

export default Glasses
