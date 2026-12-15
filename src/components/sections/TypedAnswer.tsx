import { useEffect, useRef, useState } from 'react'

/** Characters revealed per tick, and the tick length (the design's 3 per 18 ms). */
const CHARS_PER_TICK = 3
const TICK_MS = 18

interface TypedAnswerProps {
  text: string
  /** Called once, when the whole text is shown. Not called if unmounted first. */
  onDone: () => void
}

/**
 * Types `text` out with a block cursor. The counter lives here, so only this
 * small component re-renders while typing. Unmounting (a new question) clears
 * the timer, which is how an answer is cancelled.
 */
function TypedAnswer({ text, onDone }: TypedAnswerProps) {
  const [shown, setShown] = useState(0)
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  })

  useEffect(() => {
    let n = 0
    const timer = window.setInterval(() => {
      n = Math.min(n + CHARS_PER_TICK, text.length)
      setShown(n)
      if (n >= text.length) {
        window.clearInterval(timer)
        done.current()
      }
    }, TICK_MS)
    return () => window.clearInterval(timer)
  }, [text])

  return (
    <>
      {text.slice(0, shown)}
      <span className="ask__cursor" />
    </>
  )
}

export default TypedAnswer
