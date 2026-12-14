import './ProgressLine.css'

interface ProgressLineProps {
  /** Scroll progress through the page, 0–1. */
  progress: number
}

function ProgressLine({ progress }: ProgressLineProps) {
  const pct = Math.round(Math.min(1, Math.max(0, progress)) * 100)
  return (
    <div className="progress-line" aria-hidden="true">
      <div className="progress-line__fill" style={{ width: `${pct}%` }} />
    </div>
  )
}

export default ProgressLine
