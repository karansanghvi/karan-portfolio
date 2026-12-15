import { useEffect, useState } from 'react'

/** Longest wait for an idle moment before running anyway. */
const IDLE_TIMEOUT_MS = 2000
/** Safari has no requestIdleCallback: wait this long after load instead. */
const FALLBACK_DELAY_MS = 300

/**
 * False until the page has loaded and the browser is idle (or IDLE_TIMEOUT_MS
 * passes), then true. Used to start heavy, non-essential work, like loading
 * the 3D character, without competing with first paint and hydration.
 */
export function useIdle(): boolean {
  const [idle, setIdle] = useState(false)

  useEffect(() => {
    let idleId = 0
    let timer = 0
    const schedule = () => {
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(() => setIdle(true), { timeout: IDLE_TIMEOUT_MS })
      } else {
        timer = window.setTimeout(() => setIdle(true), FALLBACK_DELAY_MS)
      }
    }

    if (document.readyState === 'complete') schedule()
    else window.addEventListener('load', schedule, { once: true })

    return () => {
      window.removeEventListener('load', schedule)
      if (idleId) window.cancelIdleCallback(idleId)
      window.clearTimeout(timer)
    }
  }, [])

  return idle
}
