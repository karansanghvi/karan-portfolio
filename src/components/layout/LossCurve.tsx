import { profile } from '../../data/profile'
import './LossCurve.css'

/** Training-loss curve from the design, 110×16. */
const CURVE =
  'M0 2.0 L5 4.3 L10 5.4 L15 7.8 L20 9.1 L25 9.2 L30 10.9 L35 11.3 L40 11.4 L45 12.5 L50 12.4 L55 12.6 L60 13.3 L65 13.1 L70 13.3 L75 13.7 L80 13.4 L85 13.6 L90 13.7 L95 13.8 L100 13.8 L105 13.8 L110 13.9'
const WIDTH = 110
const EPOCHS = 8

interface LossCurveProps {
  /** Scroll progress through the page, 0–1. */
  progress: number
}

/** "train" mini chart: the curve fills in as you scroll and the loss falls. */
function LossCurve({ progress }: LossCurveProps) {
  const fr = Math.min(1, Math.max(0, progress))
  const { trainLabel, lossLabel, epochLabel, convergedLabel } = profile.statusBar
  const loss = (2.3 * Math.exp(-4.5 * fr) + 0.04).toFixed(3)
  const epoch = 1 + Math.floor(fr * (EPOCHS - 0.01))
  const label =
    fr >= 0.985 ? convergedLabel : `${lossLabel} ${loss} · ${epochLabel} ${epoch}/${EPOCHS}`

  return (
    <span className="loss-curve">
      {trainLabel}
      <span className="loss-curve__chart" aria-hidden="true">
        <svg className="loss-curve__track" width={WIDTH} height="16" viewBox="0 0 110 16">
          <path d={CURVE} />
        </svg>
        <span className="loss-curve__clip" style={{ width: `${Math.round(fr * WIDTH)}px` }}>
          <svg className="loss-curve__fill" width={WIDTH} height="16" viewBox="0 0 110 16">
            <path d={CURVE} />
          </svg>
        </span>
      </span>
      {label}
    </span>
  )
}

export default LossCurve
