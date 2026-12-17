import { poses } from '../mascotTheme'
import { useRig } from '../rig'
import Arms from './Arms'
import Body from './Body'
import Head from './Head'
import JugglingCubes from './JugglingCubes'
import Legs from './Legs'

const [PX, PY, PZ] = poses.pivot

/**
 * Mini-Karan. The outer group stands on the floor under his hips and is never
 * rotated, so his feet stay planted. The upper group sits on the pivot (his
 * seat / hips): each pose shifts, turns and leans him there, and the parts keep
 * their Phase 6a coordinates.
 */
function Character() {
  const { character, upper } = useRig()

  return (
    <group ref={character} position={[PX, 0, PZ]}>
      <group ref={upper} position={[0, PY, 0]}>
        <group position={[-PX, -PY, -PZ]}>
          <Body />
          <Head />
          <Arms />
          <JugglingCubes />
        </group>
      </group>
      <Legs />
    </group>
  )
}

export default Character
