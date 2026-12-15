import { useEffect, useMemo } from 'react'
import { MeshStandardMaterial } from 'three'
import { flatColors } from '../mascotTheme'
import { useMaterials } from '../materials'
import Part from './Part'

const ROWS = 3
const COLS = 11
const KEYS = Array.from({ length: ROWS * COLS }, (_, i) => ({
  row: Math.floor(i / COLS),
  col: i % COLS,
}))

/** Mechanical keyboard. Each key has its own material so Phase 6b can light keys up. */
function Keyboard() {
  const m = useMaterials()
  const keyMaterials = useMemo(
    () =>
      KEYS.map(
        () =>
          new MeshStandardMaterial({
            color: flatColors.keyIdle,
            roughness: 0.5,
            metalness: 0.1,
            emissive: flatColors.teal,
            emissiveIntensity: 0,
          }),
      ),
    [],
  )
  useEffect(() => () => keyMaterials.forEach((km) => km.dispose()), [keyMaterials])

  return (
    <group position={[0, 1.73, 0.36]}>
      <Part material={m.keyboardBase}>
        <boxGeometry args={[1.32, 0.06, 0.44]} />
      </Part>
      {KEYS.map(({ row, col }, i) => (
        <Part key={i} material={keyMaterials[i]} position={[-0.5 + col * 0.1, 0.05, -0.12 + row * 0.11]}>
          <boxGeometry args={[0.085, 0.045, 0.085]} />
        </Part>
      ))}
      <Part material={m.spaceBar} position={[0, 0.05, 0.19]}>
        <boxGeometry args={[0.5, 0.045, 0.08]} />
      </Part>
    </group>
  )
}

export default Keyboard
