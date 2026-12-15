import { Canvas } from '@react-three/fiber'
import { ACESFilmicToneMapping, SRGBColorSpace } from 'three'
import Lights from './Lights'
import { MASCOT_CANVAS_SIZE, camera, cameraRotation, renderer } from './mascotTheme'
import MascotScene from './MascotScene'
import './Mascot3D.css'

interface Mascot3DProps {
  /**
   * Display scale, at most 1. The canvas is always rendered at
   * MASCOT_CANVAS_SIZE and only scaled down, so it stays sharp.
   */
  scale?: number
}

/**
 * The 3D mini-Karan scene. Self-contained: it renders a square box of
 * MASCOT_CANVAS_SIZE × scale and knows nothing about where it is placed.
 */
function Mascot3D({ scale = 1 }: Mascot3DProps) {
  const s = Math.min(1, Math.max(0, scale))
  const size = MASCOT_CANVAS_SIZE * s

  return (
    <div className="mascot3d" style={{ width: size, height: size }} aria-hidden="true">
      <div
        className="mascot3d__stage"
        style={{ width: MASCOT_CANVAS_SIZE, height: MASCOT_CANVAS_SIZE, transform: `scale(${s})` }}
      >
        <Canvas
          frameloop="demand"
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
            invalidate()
          }}
        >
          <Lights />
          <MascotScene />
        </Canvas>
      </div>
    </div>
  )
}

export default Mascot3D
