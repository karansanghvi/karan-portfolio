import { lazy, Suspense, type RefObject } from 'react'
import type { MascotPose } from '../../data/types'
import { MASCOT_CANVAS_SIZE } from './canvasSize'
import MascotErrorBoundary from './MascotErrorBoundary'
import { isWebGLAvailable } from './webgl'

const Mascot3D = lazy(() => import('./Mascot3D'))

interface MascotSlotProps {
  /** Base facing angle in radians (see Mascot3D). */
  faceY?: number
  /** Travel tilt in degrees (see Mascot3D). */
  tiltDeg?: number
  /** Section pose (see Mascot3D). */
  pose?: MascotPose
  /** Faster chin taps while thinking (see Mascot3D). */
  thinkingFast?: boolean
  /** Set while the bubble types (see Mascot3D). */
  talking?: RefObject<boolean>
}

/**
 * Lazy-loads Mascot3D after first paint. While it loads (or if WebGL is
 * missing or fails) an empty box of the same size keeps the layout stable.
 */
function MascotSlot({ faceY, tiltDeg, pose, thinkingFast, talking }: MascotSlotProps) {
  const placeholder = <div style={{ width: MASCOT_CANVAS_SIZE, height: MASCOT_CANVAS_SIZE }} />

  if (!isWebGLAvailable()) return placeholder

  return (
    <MascotErrorBoundary fallback={placeholder}>
      <Suspense fallback={placeholder}>
        <Mascot3D faceY={faceY} tiltDeg={tiltDeg} pose={pose} thinkingFast={thinkingFast} talking={talking} />
      </Suspense>
    </MascotErrorBoundary>
  )
}

export default MascotSlot
