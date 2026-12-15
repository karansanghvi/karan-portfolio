import { useEffect, useMemo } from 'react'
import { props } from '../mascotTheme'
import { useMaterials } from '../materials'
import { useRig } from '../rig'
import { createFloorShadowTexture } from '../textures'
import Part from './Part'

const SIDES = [-1, 1]
const { footX, ankleY, hipY, trouserRadius, shoe } = props.legs
const contact = props.contactShadow
/** Half the shoe's height: its centre sits this far above the floor. */
const SHOE_HALF_HEIGHT = shoe.radius * shoe.scale[1]
/** The toe, where the heel lifts from. */
const TOE_Z = shoe.z + shoe.radius * shoe.scale[2]
const TROUSER_LENGTH = hipY - ankleY

/**
 * Black trousers and dark shoes, standing on the floor (y = 0), with a contact
 * shadow under each shoe. Shown only while he stands; built once, scaled in
 * and out from the floor.
 */
function Legs() {
  const m = useMaterials()
  const { legsGroup, legs, shoes, contactShadows } = useRig()
  const texture = useMemo(() => createFloorShadowTexture(contact.stops), [])
  useEffect(() => () => texture.dispose(), [texture])

  return (
    <group ref={legsGroup} visible={false}>
      {SIDES.map((side, k) => (
        <group key={side} position={[side * footX, 0, 0]}>
          <mesh
            position={[contact.offsetX, contact.y, shoe.z + contact.offsetZ]}
            rotation={[-Math.PI / 2, 0, 0]} scale={[1, contact.scaleZ, 1]}>
            <circleGeometry args={[contact.radius, 24]} />
            <meshBasicMaterial ref={contactShadows[k]} map={texture} transparent depthWrite={false} />
          </mesh>
          <group ref={shoes[k]} position={[0, 0, TOE_Z]}>
            <Part material={m.shoe} position={[0, SHOE_HALF_HEIGHT, shoe.z - TOE_Z]} scale={shoe.scale}>
              <sphereGeometry args={[shoe.radius, 20, 14]} />
            </Part>
          </group>
          <group ref={legs[k]} position={[0, ankleY, 0]}>
            <Part material={m.trousers} position={[0, TROUSER_LENGTH / 2, 0]}>
              <capsuleGeometry args={[trouserRadius, TROUSER_LENGTH - trouserRadius * 2, 8, 16]} />
            </Part>
          </group>
        </group>
      ))}
    </group>
  )
}

export default Legs
