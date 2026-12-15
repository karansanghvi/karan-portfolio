import { askKaran } from '../../data/askKaran'
import './ComingSoonBadge.css'

const { label, status, srText } = askKaran.terminal.badge

/** Four-point sparkle, stroked to match the text. */
function SparkleIcon() {
  return (
    <svg className="ask-badge__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M12 3l1.9 5.6a2 2 0 0 0 1.3 1.3L21 12l-5.8 2.1a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.6a2 2 0 0 0-1.3-1.3L3 12l5.8-2.1a2 2 0 0 0 1.3-1.3z" />
    </svg>
  )
}

/**
 * "Live AI answers · coming soon" pill: says the scripted answers are a stand-in
 * for the real assistant. Shortens to "coming soon" when the header is narrow.
 */
function ComingSoonBadge() {
  return (
    <span className="ask-badge">
      <span className="ask-badge__visible" aria-hidden="true">
        <span className="ask-badge__dot" />
        <SparkleIcon />
        <span className="ask-badge__label">{label}</span>
        <span className="ask-badge__divider" />
        <span>{status}</span>
      </span>
      <span className="visually-hidden">{srText}</span>
    </span>
  )
}

export default ComingSoonBadge
