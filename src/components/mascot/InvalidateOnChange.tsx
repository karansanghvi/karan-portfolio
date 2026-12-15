import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'

interface InvalidateOnChangeProps {
  /** Any value whose change should trigger a new frame. */
  deps: unknown[]
}

/**
 * Requests a frame when any of `deps` changes, so a still (reduced-motion,
 * on-demand) scene picks up new faceY / tiltDeg values or the switch to still.
 */
function InvalidateOnChange({ deps }: InvalidateOnChangeProps) {
  const invalidate = useThree((s) => s.invalidate)
  const key = JSON.stringify(deps)
  useEffect(() => {
    invalidate()
  }, [key, invalidate])
  return null
}

export default InvalidateOnChange
