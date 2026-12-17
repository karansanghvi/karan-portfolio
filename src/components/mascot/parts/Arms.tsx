import { props } from '../mascotTheme'
import { useMaterials } from '../materials'
import { REST_POSE, useRig } from '../rig'
import Diploma from './Diploma'
import Part from './Part'

const SIDES = [-1, 1]
/** The right hand (viewer's right) holds the diploma. */
const RIGHT = 1
const [SX, SY, SZ] = props.arm.shoulder

/** Blazer sleeves reaching to the keyboard, with hands and four fingers each (and the diploma). */
function Arms() {
  const m = useMaterials()
  const { arms, hands, fingers } = useRig()

  return (
    <group>
      {SIDES.map((side, k) => (
        <group
          key={side}
          ref={arms[k]}
          position={[side * SX, SY, SZ]}
          rotation={[REST_POSE.arms[k].rx, 0, REST_POSE.arms[k].rz]}
        >
          <Part material={m.blazer} position={[0, -0.5, 0]}>
            <capsuleGeometry args={[0.17, 0.75, 8, 16]} />
          </Part>
          <group ref={hands[k]} position={[0, -props.arm.length, 0]}>
            <Part material={m.skin}>
              <sphereGeometry args={[0.16, 20, 20]} />
            </Part>
            {REST_POSE.arms[k].fingerY.map((y, fi) => (
              <Part key={fi} ref={fingers[k][fi]} material={m.skin} position={[(fi - 1.5) * 0.07, y, 0.07]}>
                <capsuleGeometry args={[0.035, 0.1, 4, 8]} />
              </Part>
            ))}
            {k === RIGHT && <Diploma />}
          </group>
        </group>
      ))}
    </group>
  )
}

export default Arms
