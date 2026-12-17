import { lazy, Suspense, useEffect, useState, type RefObject } from 'react'
import type { MascotPose } from '../../data/types'
import { useIdle } from '../../hooks/useIdle'
import { MASCOT_CANVAS_SIZE } from './canvasSize'
import MascotErrorBoundary from './MascotErrorBoundary'
import MascotLoader from './MascotLoader'
import { isWebGLAvailable } from './webgl'

// The same promise feeds lazy() and tells the loader when the download is done.
const loadMascot3D = () => import('./Mascot3D')
const Mascot3D = lazy(loadMascot3D)

const box = { position: 'relative', width: MASCOT_CANVAS_SIZE, height: MASCOT_CANVAS_SIZE } as const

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
  /** Parked in the phone corner (see Mascot3D). */
  corner?: boolean
  /** He is in a hero spot, where the loading text is big enough to read. */
  loaderSpot?: boolean
  /** True once the scene has drawn, false if it can't be shown (no WebGL, error, lost context). */
  onShownChange?: (shown: boolean) => void
}

/**
 * Loads Mascot3D once the page is idle, in a fixed-size box so nothing
 * shifts. A slow download shows MascotLoader in the box; if WebGL is
 * missing, the chunk fails, the scene throws or the GPU context is lost,
 * the box simply stays empty.
 */
function MascotSlot({
  faceY,
  tiltDeg,
  pose,
  thinkingFast,
  talking,
  corner,
  loaderSpot = true,
  onShownChange,
}: MascotSlotProps) {
  const idle = useIdle()
  const [failed, setFailed] = useState(false)
  const [ready, setReady] = useState(false)
  const [downloaded, setDownloaded] = useState(false)

  // The WebGL probe creates a context, so it also waits for idle.
  const canRun = idle && !failed && isWebGLAvailable()

  useEffect(() => {
    if (!canRun) return
    let live = true
    // A failed download is handled by the error boundary (lazy rejects too).
    loadMascot3D().then(
      () => live && setDownloaded(true),
      () => {},
    )
    return () => {
      live = false
    }
  }, [canRun])

  const fail = () => {
    setFailed(true)
    onShownChange?.(false)
  }

  return (
    <div style={box}>
      {canRun && (
        <MascotErrorBoundary onError={fail}>
          <Suspense fallback={null}>
            <Mascot3D
              faceY={faceY}
              tiltDeg={tiltDeg}
              pose={pose}
              thinkingFast={thinkingFast}
              talking={talking}
              corner={corner}
              onReady={() => {
                setReady(true)
                onShownChange?.(true)
              }}
              onContextLost={fail}
            />
          </Suspense>
        </MascotErrorBoundary>
      )}
      <MascotLoader downloading={canRun && !downloaded} ready={ready} ok={canRun && loaderSpot} />
    </div>
  )
}

export default MascotSlot
