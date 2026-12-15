import type { ThreeElements } from '@react-three/fiber'

type PartProps = ThreeElements['mesh']

/** A mesh that casts and receives shadows (the design's `add()` helper). */
function Part(props: PartProps) {
  return <mesh castShadow receiveShadow {...props} />
}

export default Part
