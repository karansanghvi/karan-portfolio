import { lazy, Suspense, useState, type RefObject } from 'react'
import type { MascotPose } from '../../data/types'
import { useIdle } from '../../hooks/useIdle'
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
  /** True once the scene has drawn, false if it can't be shown (no WebGL, error, lost context). */
  onShownChange?: (shown: boolean) => void
}

/**
 * Loads Mascot3D once the page is idle. Until then (and for good if WebGL is
 * missing, the chunk fails to load, the scene throws or the GPU context is
 * lost) an empty box of the same size keeps the layout stable.
 */
function MascotSlot({ faceY, tiltDeg, pose, thinkingFast, talking, onShownChange }: MascotSlotProps) {
  const idle = useIdle()
  const [failed, setFailed] = useState(false)
  const placeholder = <div style={{ width: MASCOT_CANVAS_SIZE, height: MASCOT_CANVAS_SIZE }} />

  // The WebGL probe creates a context, so it also waits for idle.
  if (!idle || failed || !isWebGLAvailable()) return placeholder

  const fail = () => {
    setFailed(true)
    onShownChange?.(false)
  }

  return (
    <MascotErrorBoundary fallback={placeholder} onError={fail}>
      <Suspense fallback={placeholder}>
        <Mascot3D
          faceY={faceY}
          tiltDeg={tiltDeg}
          pose={pose}
          thinkingFast={thinkingFast}
          talking={talking}
          onReady={() => onShownChange?.(true)}
          onContextLost={fail}
        />
      </Suspense>
    </MascotErrorBoundary>
  )
}

export default MascotSlot
