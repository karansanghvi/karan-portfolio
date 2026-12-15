import Arms from './Arms'
import Body from './Body'
import Head from './Head'

/** Mini-Karan, in the resting pose of the design's first frame. */
function Character() {
  return (
    <group>
      <Body />
      <Head />
      <Arms />
    </group>
  )
}

export default Character
