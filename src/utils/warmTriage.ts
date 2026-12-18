/**
 * Wakes Triage once per page load so the first Ask Karan question doesn't
 * hit a cold start. Fire-and-forget: runs after load when the browser is
 * idle, never awaited, and silent on failure (/api/warm always answers 204).
 * Skipped in Vite dev mode (npm run dev has no functions).
 */
export function warmTriage(): void {
  if (import.meta.env.DEV) return
  const send = () => {
    fetch('/api/warm', { method: 'POST', keepalive: true }).catch(() => {})
  }
  const whenIdle = () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(send, { timeout: 5000 })
    else setTimeout(send, 1000)
  }
  if (document.readyState === 'complete') whenIdle()
  else window.addEventListener('load', whenIdle, { once: true })
}
