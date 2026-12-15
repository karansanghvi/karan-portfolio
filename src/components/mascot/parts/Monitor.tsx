import { useEffect, useMemo } from 'react'
import { flatColors } from '../mascotTheme'
import { useMaterials } from '../materials'
import { REST_POSE, useRig } from '../rig'
import { createLogoTexture } from '../textures'
import Part from './Part'

/**
 * Monitor in front of him: the screen faces the character, so the camera sees
 * the back panel with the glowing </> logo and the teal halo around it.
 */
function Monitor() {
  const m = useMaterials()
  const { screen: screenTexture, halo } = useRig()
  const logoTexture = useMemo(() => createLogoTexture(), [])
  useEffect(() => () => logoTexture.dispose(), [logoTexture])

  return (
    <group position={[0, 1.71, 0.92]}>
      {/* stand */}
      <Part material={m.metal} position={[0, 0.02, 0]}>
        <boxGeometry args={[0.62, 0.04, 0.36]} />
      </Part>
      <Part material={m.metal} position={[0, 0.24, 0.04]}>
        <boxGeometry args={[0.09, 0.42, 0.09]} />
      </Part>

      <group position={[0, 0.62, 0]} rotation={[0.06, 0, 0]}>
        <Part material={m.monitorBezel}>
          <boxGeometry args={[1.5, 0.84, 0.06]} />
        </Part>
        <Part material={m.monitorPanel} position={[0, 0, 0.05]}>
          <boxGeometry args={[0.9, 0.5, 0.06]} />
        </Part>
        <mesh position={[0, 0, -0.035]}>
          <planeGeometry args={[1.62, 0.96]} />
          <meshBasicMaterial
            ref={halo}
            color={flatColors.teal}
            transparent
            opacity={REST_POSE.haloOpacity}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 0, -0.032]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.42, 0.78]} />
          <meshBasicMaterial map={screenTexture} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, 0.082]}>
          <planeGeometry args={[0.44, 0.22]} />
          <meshBasicMaterial map={logoTexture} transparent toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.43, 0.03]}>
          <boxGeometry args={[1.3, 0.015, 0.015]} />
          <meshBasicMaterial color={flatColors.teal} />
        </mesh>
      </group>
    </group>
  )
}

export default Monitor
