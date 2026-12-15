import { useMaterials } from '../materials'
import { REST_POSE, useRig } from '../rig'
import Part from './Part'

const SIDES = [-1, 1]

/** Blazer sleeves reaching to the keyboard, with hands and four fingers each. */
function Arms() {
  const m = useMaterials()
  const { arms, fingers } = useRig()

  return (
    <group>
      {SIDES.map((side, k) => (
        <group
          key={side}
          ref={arms[k]}
          position={[side * 0.74, 2.5, -0.4]}
          rotation={[REST_POSE.arms[k].rx, 0, REST_POSE.arms[k].rz]}
        >
          <Part material={m.blazer} position={[0, -0.5, 0]}>
            <capsuleGeometry args={[0.17, 0.75, 8, 16]} />
          </Part>
          <group position={[0, -1.05, 0]}>
            <Part material={m.skin}>
              <sphereGeometry args={[0.16, 20, 20]} />
            </Part>
            {REST_POSE.arms[k].fingerY.map((y, fi) => (
              <Part key={fi} ref={fingers[k][fi]} material={m.skin} position={[(fi - 1.5) * 0.07, y, 0.07]}>
                <capsuleGeometry args={[0.035, 0.1, 4, 8]} />
              </Part>
            ))}
          </group>
        </group>
      ))}
    </group>
  )
}

export default Arms
