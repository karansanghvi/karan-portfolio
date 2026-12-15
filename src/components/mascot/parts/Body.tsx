import { useMaterials } from '../materials'
import { REST_POSE, useRig } from '../rig'
import Part from './Part'

/** Black blazer with satin lapels over a white tee, and the neck. */
function Body() {
  const m = useMaterials()
  const { body } = useRig()

  return (
    <group>
      <Part
        ref={body}
        material={m.blazer}
        position={[0, 1.95, -0.4]}
        rotation={[REST_POSE.bodyX, 0, 0]}
        scale={[1, 1, 0.78]}
      >
        <capsuleGeometry args={[0.66, 0.8, 8, 20]} />
      </Part>
      <Part material={m.tee} position={[0, 2.62, -0.36]} rotation={[Math.PI / 2 - 0.25, 0, 0]}>
        <torusGeometry args={[0.24, 0.06, 10, 28]} />
      </Part>
      <Part material={m.tee} position={[0, 2.3, 0.1]}>
        <boxGeometry args={[0.34, 0.62, 0.04]} />
      </Part>
      {[-1, 1].map((sd) => (
        <Part key={sd} material={m.lapel} position={[sd * 0.2, 2.3, 0.13]} rotation={[0, 0, sd * 0.32]}>
          <boxGeometry args={[0.17, 0.78, 0.05]} />
        </Part>
      ))}
      <Part material={m.skin} position={[0, 2.78, -0.38]}>
        <cylinderGeometry args={[0.18, 0.2, 0.35, 16]} />
      </Part>
    </group>
  )
}

export default Body
