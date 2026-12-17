import { useEffect, useState } from 'react'
import { mascotLoader } from '../../data/mascot'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import './MascotLoader.css'

interface MascotLoaderProps {
  /** The 3D code is still downloading. */
  downloading: boolean
  /** He has drawn: fade out. */
  ready: boolean
  /** False once the 3D failed or can't run: disappear without fading. */
  ok: boolean
}

/**
 * "$ loading mini-karan ⠋" centred in his box while the 3D code downloads.
 * Appears only if the download is still going after mascotLoader.showAfterMs
 * (scene setup after a quick download doesn't count), then stays until he
 * draws and fades out as he fades in, and is purely decorative (aria-hidden, no pointer events,
 * absolutely positioned so nothing shifts).
 */
function MascotLoader({ downloading, ready, ok }: MascotLoaderProps) {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [due, setDue] = useState(false)
  const [frame, setFrame] = useState(0)

  // Only slow downloads see it: a download that ends first cancels the timer.
  useEffect(() => {
    if (!downloading) return
    const timer = window.setTimeout(() => setDue(true), mascotLoader.showAfterMs)
    return () => window.clearTimeout(timer)
  }, [downloading])

  const visible = due && !ready && ok

  useEffect(() => {
    if (!visible || reduced) return
    const timer = window.setInterval(
      () => setFrame((f) => (f + 1) % mascotLoader.spinner.length),
      mascotLoader.frameMs,
    )
    return () => window.clearInterval(timer)
  }, [visible, reduced])

  if (!due || !ok) return null

  return (
    <div className={visible ? 'mascot-loader' : 'mascot-loader mascot-loader--out'} aria-hidden="true">
      <span className="mascot-loader__line">
        <span className="mascot-loader__prompt">{mascotLoader.prompt}</span> {mascotLoader.text}
        {!reduced && <span className="mascot-loader__spinner">{mascotLoader.spinner[frame]}</span>}
      </span>
    </div>
  )
}

export default MascotLoader
