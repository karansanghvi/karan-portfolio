import { useState, type CSSProperties, type RefObject } from 'react'
import type { BubbleAnchor, BubblePlacement } from './bubbleLayout'
import { speechBubble } from './mascotTheme'
import SpeechText from './SpeechText'
import './SpeechBubble.css'

interface SpeechBubbleProps {
  text: string
  visible: boolean
  placement: BubblePlacement
  /** Tail tip in the 390 px canvas. */
  anchor: BubbleAnchor
  reduced: boolean
  talking: RefObject<boolean>
}

const { tail } = speechBubble

/** Theme values as CSS custom properties. */
const VARS = {
  '--speech-bg': speechBubble.background,
  '--speech-border': speechBubble.border,
  '--speech-text': speechBubble.text,
  '--speech-caret': speechBubble.caret,
  '--speech-shadow': speechBubble.shadow,
  '--speech-radius': `${speechBubble.radius}px`,
  '--speech-font-size': `${speechBubble.fontSize}px`,
  '--speech-pad-x': `${speechBubble.padding.x}px`,
  '--speech-pad-y': `${speechBubble.padding.y}px`,
  '--speech-tail-base': `${tail.base}px`,
  '--speech-tail-height': `${tail.height}px`,
  '--speech-tail-slant': `${tail.slant}px`,
  '--speech-tail-inset': `${tail.inset}px`,
  '--speech-pop-in': `${speechBubble.popInMs}ms`,
  '--speech-pop-overshoot': speechBubble.popOvershoot,
  '--speech-pop-out': `${speechBubble.popOutMs}ms`,
  '--speech-caret-blink': `${speechBubble.caretBlinkMs}ms`,
} as CSSProperties

/** The tail: same fill and border as the bubble; its open top covers the bubble's border, so there is no seam. */
function Tail({ placement }: { placement: BubblePlacement }) {
  const slant = placement === 'left' || placement === 'right' ? tail.slant : 0
  const width = tail.base + slant
  const h = tail.height
  // Drawn for 'left' (tip down-right); CSS mirrors it for 'right'.
  const tipX = slant ? width : tail.base / 2
  return (
    <svg className="speech-bubble__tail" width={width} height={h + 1} viewBox={`0 0 ${width} ${h + 1}`} aria-hidden="true">
      <path d={`M0 0 L${tipX} ${h} L${tail.base} 0 Z`} fill="var(--speech-bg)" />
      <path d={`M0 0 L${tipX} ${h} L${tail.base} 0`} fill="none" stroke="var(--speech-border)" strokeWidth="1" />
    </svg>
  )
}

interface BodyProps {
  text: string
  visible: boolean
  placement: BubblePlacement
  reduced: boolean
  talking: RefObject<boolean>
}

/** One appearance of the bubble: pops in from the tail and types its text, or fades back into the tail. */
function Body({ text, visible, placement, reduced, talking }: BodyProps) {
  // Mounted hidden (text changed mid-travel): stay invisible until shown, no fade-out.
  const [seen, setSeen] = useState(visible)
  if (visible && !seen) setSeen(true)
  const state = visible ? 'in' : seen ? 'out' : 'off'

  return (
    <div className={`speech-bubble__pop speech-bubble__pop--${state}`}>
      <div className={`speech-bubble__box speech-bubble__box--${placement}`}>
        <SpeechText text={text} animate={visible && !reduced} talking={talking} />
        <Tail placement={placement} />
      </div>
    </div>
  )
}

/**
 * His speech bubble, with its tail tip at `anchor` (near his head). It sits
 * in the character's layer and is counter-scaled from the tip
 * (--bubble-scale), so it stays readable at any size. Each new text, and each
 * time it reappears after travelling, pops in and types out again.
 */
function SpeechBubble({ text, visible, placement, anchor, reduced, talking }: SpeechBubbleProps) {
  const [shown, setShown] = useState({ visible, epoch: 0 })
  if (shown.visible !== visible) setShown({ visible, epoch: visible ? shown.epoch + 1 : shown.epoch })

  return (
    <div className="speech-bubble" style={{ ...VARS, left: anchor.x, top: anchor.y }}>
      <Body
        key={`${shown.epoch}|${text}`}
        text={text}
        visible={visible}
        placement={placement}
        reduced={reduced}
        talking={talking}
      />
    </div>
  )
}

export default SpeechBubble
