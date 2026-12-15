import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react'

function subscribeVisibility(onChange: () => void) {
  document.addEventListener('visibilitychange', onChange)
  return () => document.removeEventListener('visibilitychange', onChange)
}

/** True while the element is at least partly on screen and the tab is visible. */
export function useCanvasActive(ref: RefObject<HTMLElement | null>): boolean {
  const [onScreen, setOnScreen] = useState(false)
  const tabVisible = useSyncExternalStore(subscribeVisibility, () => document.visibilityState === 'visible')

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting))
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])

  return onScreen && tabVisible
}
