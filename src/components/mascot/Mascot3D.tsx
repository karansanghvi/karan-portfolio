import { Canvas } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { ACESFilmicToneMapping, SRGBColorSpace } from 'three'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import InvalidateOnChange from './InvalidateOnChange'
import Lights from './Lights'
import { MASCOT_CANVAS_SIZE, camera, cameraRotation, motion, renderer } from './mascotTheme'
import MascotScene from './MascotScene'
import { useCanvasActive } from './useCanvasActive'
import type { MascotPose } from '../../data/types'
import type { MascotControls } from './useMascotAnimation'
import './Mascot3D.css'

const NOT_TALKING: RefObject<boolean> = { current: false }

interface Mascot3DProps {
  /**
   * Display scale, at most 1. The canvas is always rendered at
   * MASCOT_CANVAS_SIZE and only scaled down, so it stays sharp.
   */
  scale?: number
  /** Base facing angle of the scene in radians (the design's faceY). */
  faceY?: number
  /** Extra tilt in degrees while travelling (the design's tiltDeg). */
  tiltDeg?: number
  /** Section pose to show (Phase 6d); changes blend in. */
  pose?: MascotPose
  /** The bubble's say() override is on: the thinking pose taps faster. */
  thinkingFast?: boolean
  /**
   * Set while the speech bubble types its text: his mouth moves. A ref, read
   * by the animation loop, so typing never re-renders the scene.
   */
  talking?: RefObject<boolean>
  /** Parked small in the phone corner: the pointing pose aims at the page. */
  corner?: boolean
  /** Called once the WebGL renderer exists and the first frame is queued. */
  onReady?: () => void
  /** Called if the browser drops the WebGL context (GPU reset, too many contexts). */
  onContextLost?: () => void
}

/**
 * The 3D mini-Karan scene. Self-contained: it renders a square box of
 * MASCOT_CANVAS_SIZE × scale and knows nothing about where it is placed.
 */
function Mascot3D({
  scale = 1,
  faceY = motion.faceY,
  tiltDeg = 0,
  pose = 'typing',
  thinkingFast = false,
  talking = NOT_TALKING,
  corner = false,
  onReady,
  onContextLost,
}: Mascot3DProps) {
  const s = Math.min(1, Math.max(0, scale))
  const size = MASCOT_CANVAS_SIZE * s
  const wrapper = useRef<HTMLDivElement>(null)
  const controls = useRef<MascotControls>({ faceY, tiltDeg, pose, thinkingFast, talking, corner })
  useLayoutEffect(() => {
    controls.current = { faceY, tiltDeg, pose, thinkingFast, talking, corner }
  }, [faceY, tiltDeg, pose, thinkingFast, talking, corner])
  const active = useCanvasActive(wrapper)
  const still = useMediaQuery('(prefers-reduced-motion: reduce)')
  // Animate only while visible; a still scene renders on demand.
  const frameloop = still ? 'demand' : active ? 'always' : 'never'

  // A lost context means a blank canvas: let the slot hide him. The listener
  // goes before R3F's own teardown, whose forceContextLoss() isn't a failure.
  const lostCleanup = useRef<(() => void) | null>(null)
  const onLost = useRef(onContextLost)
  useLayoutEffect(() => {
    onLost.current = onContextLost
  }, [onContextLost])
  useEffect(() => () => lostCleanup.current?.(), [])

  return (
    <div ref={wrapper} className="mascot3d" style={{ width: size, height: size }} aria-hidden="true">
      <div
        className="mascot3d__stage"
        style={{ width: MASCOT_CANVAS_SIZE, height: MASCOT_CANVAS_SIZE, transform: `scale(${s})` }}
      >
        <Canvas
          frameloop={frameloop}
          // Measure the untransformed size, so the CSS scale isn't applied twice.
          resize={{ offsetSize: true }}
          dpr={[1, 2]}
          shadows="percentage"
          gl={{ antialias: true, alpha: true }}
          camera={{ ...camera, rotation: cameraRotation }}
          onCreated={({ gl, invalidate }) => {
            gl.outputColorSpace = SRGBColorSpace
            gl.toneMapping = ACESFilmicToneMapping
            gl.toneMappingExposure = renderer.toneMappingExposure
            gl.setClearColor(0x000000, 0)
            const canvas = gl.domElement
            const handleLost = () => onLost.current?.()
            canvas.addEventListener('webglcontextlost', handleLost)
            lostCleanup.current = () => canvas.removeEventListener('webglcontextlost', handleLost)
            invalidate()
            onReady?.()
          }}
        >
          <InvalidateOnChange deps={[faceY, tiltDeg, pose, corner, still]} />
          <Lights />
          <MascotScene controls={controls} still={still} />
        </Canvas>
      </div>
    </div>
  )
}

export default Mascot3D
