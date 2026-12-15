import { props } from '../mascotTheme'
import { useMaterials } from '../materials'
import { useRig } from '../rig'
import Part from './Part'

const { skull, board, tilt, button, cord, tassel } = props.cap

/**
 * Graduation cap: a skull cap over his hair, the flat square board, a button
 * and cord, and a tassel that sways. Built once, scaled in and out.
 */
function GradCap() {
  const m = useMaterials()
  const { cap, tassel: tasselRef } = useRig()

  return (
    <group ref={cap} rotation={[tilt, 0, 0]} visible={false}>
      <Part material={m.capCloth} position={[0, skull.y, 0]} scale={skull.scale}>
        <sphereGeometry args={[skull.radius, 40, 20, 0, Math.PI * 2, 0, Math.PI * skull.coverage]} />
      </Part>
      <Part material={m.capCloth} position={[0, board.y, 0]}>
        <boxGeometry args={[board.size, board.thickness, board.size]} />
      </Part>
      <Part material={m.amber} position={[0, board.y + board.thickness / 2, 0]}>
        <cylinderGeometry args={[button.radius, button.radius, button.height, 16]} />
      </Part>
      <Part
        material={m.amber}
        position={[tassel.x / 2, board.y + board.thickness / 2 + cord.radius, tassel.z / 2]}
        rotation={[0, -Math.atan2(tassel.z, tassel.x), Math.PI / 2]}
      >
        <cylinderGeometry args={[cord.radius, cord.radius, Math.hypot(tassel.x, tassel.z), 6]} />
      </Part>
      <group ref={tasselRef} position={[tassel.x, board.y + board.thickness / 2, tassel.z]}>
        <Part material={m.amber} position={[0, -tassel.string / 2, 0]}>
          <cylinderGeometry args={[cord.radius, cord.radius, tassel.string, 6]} />
        </Part>
        <Part material={m.amber} position={[0, -tassel.string - tassel.length / 2, 0]}>
          <cylinderGeometry args={[tassel.radius * 0.6, tassel.radius, tassel.length, 12]} />
        </Part>
      </group>
    </group>
  )
}

export default GradCap
