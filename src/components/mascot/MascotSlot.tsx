import { lazy, Suspense } from 'react'
import { MASCOT_CANVAS_SIZE } from './mascotTheme'
import MascotErrorBoundary from './MascotErrorBoundary'
import { isWebGLAvailable } from './webgl'

const Mascot3D = lazy(() => import('./Mascot3D'))

interface MascotSlotProps {
  /** Display scale, at most 1 (see Mascot3D). */
  scale?: number
}

/**
 * Lazy-loads Mascot3D after first paint. While it loads (or if WebGL is
 * missing or fails) an empty box of the same size keeps the layout stable.
 */
function MascotSlot({ scale = 1 }: MascotSlotProps) {
  const size = MASCOT_CANVAS_SIZE * Math.min(1, Math.max(0, scale))
  const placeholder = <div style={{ width: size, height: size }} aria-hidden="true" />

  if (!isWebGLAvailable()) return placeholder

  return (
    <MascotErrorBoundary fallback={placeholder}>
      <Suspense fallback={placeholder}>
        <Mascot3D scale={scale} />
      </Suspense>
    </MascotErrorBoundary>
  )
}

export default MascotSlot
