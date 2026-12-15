import { useMaterials } from '../materials'
import { useRig } from '../rig'
import Part from './Part'

const ROWS = 3
const COLS = 11
export const KEY_COUNT = ROWS * COLS
const KEYS = Array.from({ length: ROWS * COLS }, (_, i) => ({
  row: Math.floor(i / COLS),
  col: i % COLS,
}))

/** Mechanical keyboard. Each key has its own material so it can flash while he types. */
function Keyboard() {
  const m = useMaterials()
  const { keys: keyMaterials } = useRig()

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
