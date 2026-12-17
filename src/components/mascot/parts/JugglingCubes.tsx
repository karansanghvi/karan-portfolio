import { useEffect, useMemo } from 'react'
import { AdditiveBlending, MeshStandardMaterial, SpriteMaterial, type CanvasTexture } from 'three'
import { jugglingCubes } from '../../../data/mascot'
import { props } from '../mascotTheme'
import { REST_POSE, useRig } from '../rig'
import { createCubeTileTexture, createGlowTexture, cubeTileFont, drawCubeTile } from '../textures'

const { size, emissive, halo } = props.cubes

/**
 * The three glowing cubes he juggles on Skills, each faced with a tool's
 * monogram tile from the Extensions panel. Built once, scaled in and out;
 * the pose moves them. No lights: the glow is emissive plus a soft sprite.
 */
function JugglingCubes() {
  const { cubes, cube } = useRig()

  const parts = useMemo(() => {
    const glow = createGlowTexture()
    const items = jugglingCubes.map(({ short, color }) => {
      const tile = createCubeTileTexture(short, color)
      return {
        short,
        color,
        tile,
        material: new MeshStandardMaterial({
          map: tile,
          emissive: 0xffffff,
          emissiveMap: tile,
          emissiveIntensity: emissive,
          roughness: 0.4,
        }),
        halo: new SpriteMaterial({
          map: glow,
          color,
          opacity: halo.opacity,
          transparent: true,
          depthWrite: false,
          blending: AdditiveBlending,
        }),
      }
    })
    return { glow, items }
  }, [])

  useEffect(() => {
    // The tiles are drawn before the page font may be ready: redraw once it is.
    let live = true
    const redraw = (tile: CanvasTexture, short: string, color: string) => {
      drawCubeTile(tile.image as HTMLCanvasElement, short, color)
      tile.needsUpdate = true
    }
    document.fonts
      ?.load(cubeTileFont())
      .then(() => live && parts.items.forEach((item) => redraw(item.tile, item.short, item.color)))
      .catch(() => {})
    return () => {
      live = false
      parts.glow.dispose()
      parts.items.forEach((item) => {
        item.tile.dispose()
        item.material.dispose()
        item.halo.dispose()
      })
    }
  }, [parts])

  return (
    <group ref={cubes} visible={false}>
      {parts.items.map((item, k) => {
        const rest = REST_POSE.cubes[k]
        return (
          <group key={item.short} ref={cube[k]} position={[rest.x, rest.y, rest.z]}>
            {/* No cast shadow: on his blazer it read as a dark stain (as with the diploma). */}
            <mesh material={item.material}>
              <boxGeometry args={[size, size, size]} />
            </mesh>
            <sprite material={item.halo} scale={halo.scale} />
          </group>
        )
      })}
    </group>
  )
}

export default JugglingCubes
