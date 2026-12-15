import { flatColors, props } from '../mascotTheme'
import { useMaterials } from '../materials'
import { REST_POSE, useRig } from '../rig'
import Glasses from './Glasses'
import GradCap from './GradCap'
import OwnMaterials from '../OwnMaterials'
import Hair from './Hair'
import Headphones from './Headphones'
import Part from './Part'

const { ears } = props

/** Head: skin, ears, eyes, mouth, stubble, mustache, hair, glasses, headphones and the graduation cap. */
function Head() {
  const m = useMaterials()
  const { head, eyes, glasses, mouth, headphones } = useRig()

  return (
    <group ref={head} position={[0, 3.34, -0.3]} rotation={[REST_POSE.headX, REST_POSE.headY, 0]}>
      <Part material={m.skin}>
        <sphereGeometry args={[0.66, 40, 40]} />
      </Part>
      <Hair />
      {[-1, 1].map((side) => (
        <Part
          key={side}
          material={m.skin}
          position={[side * ears.x, ears.y, 0]}
          rotation={[0, side * ears.turn, 0]}
          scale={ears.scale}
        >
          <sphereGeometry args={[ears.radius, 20, 16]} />
        </Part>
      ))}
      {[-0.23, 0.23].map((x, k) => (
        <Part key={x} ref={eyes[k]} material={m.eye} position={[x, 0, 0.61]}>
          <sphereGeometry args={[0.075, 16, 16]} />
        </Part>
      ))}
      <group ref={glasses} position={[0, REST_POSE.glassesY, 0]}>
        <Glasses />
      </group>
      <Part ref={mouth} material={m.mouth} position={[0, -0.29, 0.6]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.1, 0.018, 8, 20, Math.PI]} />
      </Part>
      <mesh>
        <sphereGeometry args={[0.664, 40, 24, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.66, Math.PI * 0.24]} />
        <meshStandardMaterial
          color={flatColors.stubble}
          roughness={1}
          transparent
          opacity={flatColors.stubbleOpacity}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, -0.215, 0.64]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.032, 0.18, 6, 12]} />
        <meshStandardMaterial color={flatColors.mustache} roughness={1} transparent opacity={flatColors.mustacheOpacity} />
      </mesh>
      {/* Own materials, so they can fade out without fading the cap's amber. */}
      <OwnMaterials>
        <group ref={headphones}>
          <Headphones />
        </group>
      </OwnMaterials>
      <GradCap />
    </group>
  )
}

export default Head
