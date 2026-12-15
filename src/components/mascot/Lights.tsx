import { memo } from 'react'
import { lights } from './mascotTheme'

const { hemisphere, key, rim, fill, screenGlow } = lights

/** Hemisphere, key light with soft shadows, teal rim, amber fill and teal screen glow. */
function Lights() {
  return (
    <>
      <hemisphereLight args={[hemisphere.sky, hemisphere.ground, hemisphere.intensity]} />
      <directionalLight
        color={key.color}
        intensity={key.intensity}
        position={key.position}
        castShadow
        shadow-mapSize={[key.shadowMapSize, key.shadowMapSize]}
        shadow-radius={key.shadowRadius}
        shadow-camera-left={key.shadowCamera.left}
        shadow-camera-right={key.shadowCamera.right}
        shadow-camera-top={key.shadowCamera.top}
        shadow-camera-bottom={key.shadowCamera.bottom}
      />
      <directionalLight color={rim.color} intensity={rim.intensity} position={rim.position} />
      <pointLight
        color={fill.color}
        intensity={fill.intensity}
        distance={fill.distance}
        decay={0}
        position={fill.position}
      />
      <pointLight
        color={screenGlow.color}
        intensity={screenGlow.intensity}
        distance={screenGlow.distance}
        decay={0}
        position={screenGlow.position}
      />
    </>
  )
}

export default memo(Lights)
