import { poses } from '../mascotTheme'
import OwnMaterials from '../OwnMaterials'
import { useRig } from '../rig'
import Desk from './Desk'
import DeskProps from './DeskProps'
import GamingChair from './GamingChair'
import Keyboard from './Keyboard'
import Monitor from './Monitor'

const [CX, CY, CZ] = poses.deskSetup.centre

/**
 * Desk, gaming chair, monitor, keyboard, mug with steam and plant, shown only
 * in the typing pose. It shrinks toward its centre as it fades (see fade.ts).
 */
function DeskSetup() {
  const { deskSetup } = useRig()

  return (
    <OwnMaterials>
      <group ref={deskSetup} position={[CX, CY, CZ]}>
        <group position={[-CX, -CY, -CZ]}>
          <GamingChair />
          <Desk />
          <Keyboard />
          <Monitor />
          <DeskProps />
        </group>
      </group>
    </OwnMaterials>
  )
}

export default DeskSetup
