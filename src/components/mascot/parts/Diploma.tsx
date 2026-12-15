import { props } from '../mascotTheme'
import { useMaterials } from '../materials'
import { useRig } from '../rig'
import Part from './Part'

const { radius, length, offset, ribbon } = props.diploma

/** A rolled diploma tied with an amber ribbon, held in his right hand. Built once, scaled in and out. */
function Diploma() {
  const m = useMaterials()
  const { diploma } = useRig()

  return (
    <group ref={diploma} position={offset} visible={false}>
      {/* No cast shadow: on his blazer it read as a dark stain. */}
      <Part material={m.paper} rotation={[0, 0, Math.PI / 2]} castShadow={false}>
        <cylinderGeometry args={[radius, radius, length, 20]} />
      </Part>
      <Part material={m.amber} rotation={[0, Math.PI / 2, 0]} castShadow={false}>
        <torusGeometry args={[ribbon.radius, ribbon.tube, 8, 24]} />
      </Part>
      <Part material={m.amber} position={[0, -ribbon.radius, ribbon.bow]} rotation={[0.5, 0, 0]} castShadow={false}>
        <boxGeometry args={[ribbon.tube * 2, ribbon.bow * 2.5, ribbon.tube]} />
      </Part>
    </group>
  )
}

export default Diploma
