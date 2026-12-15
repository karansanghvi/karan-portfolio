import { useEffect, useState, type RefObject } from 'react'
import { speechBubble } from './mascotTheme'

interface SpeechTextProps {
  text: string
  /** Type it out (false: the full text appears at once, e.g. reduced motion). */
  animate: boolean
  /** Set while typing, so the 3D loop moves his mouth (no React render there). */
  talking: RefObject<boolean>
}

/**
 * Types `text` out letter by letter with a blinking caret. Only this small
 * component re-renders per letter. The untyped rest is kept (invisible), so
 * the bubble has its final size from the start.
 */
function SpeechText({ text, animate, talking }: SpeechTextProps) {
  const [count, setCount] = useState(animate ? 0 : text.length)

  useEffect(() => {
    if (!animate) return
    const { charsPerSecond, delayMs } = speechBubble.typing
    let interval = 0
    let typed = 0
    const start = window.setTimeout(() => {
      talking.current = true
      interval = window.setInterval(() => {
        typed += 1
        setCount(typed)
        if (typed >= text.length) {
          window.clearInterval(interval)
          talking.current = false
        }
      }, 1000 / charsPerSecond)
    }, delayMs)
    return () => {
      window.clearTimeout(start)
      window.clearInterval(interval)
      talking.current = false
    }
  }, [animate, text, talking])

  const typing = count < text.length
  return (
    <span className="speech-text">
      {text.slice(0, count)}
      {typing && <span className="speech-text__caret" />}
      <span className="speech-text__rest">{text.slice(count)}</span>
    </span>
  )
}

export default SpeechText
