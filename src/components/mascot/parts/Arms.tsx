import { restingPose } from '../mascotTheme'
import { useMaterials } from '../materials'
import Part from './Part'

const ARMS = [-1, 1].map((side, index) => ({
  side,
  /** Finger heights at the design's first frame (t = 0). */
  fingerY: [0, 1, 2, 3].map((fi) => -0.13 + Math.max(0, Math.sin(fi * 1.7 + index * 3)) * 0.045),
}))

/** Blazer sleeves reaching to the keyboard, with hands and four fingers each. */
function Arms() {
  const m = useMaterials()

  return (
    <group>
      {ARMS.map(({ side, fingerY }) => (
        <group
          key={side}
          position={[side * 0.74, 2.5, -0.4]}
          rotation={[restingPose.armRaise, 0, -side * restingPose.armSpread]}
        >
          <Part material={m.blazer} position={[0, -0.5, 0]}>
            <capsuleGeometry args={[0.17, 0.75, 8, 16]} />
          </Part>
          <group position={[0, -1.05, 0]}>
            <Part material={m.skin}>
              <sphereGeometry args={[0.16, 20, 20]} />
            </Part>
            {fingerY.map((y, k) => (
              <Part key={k} material={m.skin} position={[(k - 1.5) * 0.07, y, 0.07]}>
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
