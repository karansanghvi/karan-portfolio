import type { AskDone } from './askStream.ts'

/** The routing line only appears under a real answer, not a refusal or "not in my notes". */
export function showsRouting(done: AskDone): boolean {
  return !done.declined && !done.fallback
}

/** Only real answers are sent back as context for follow-ups. */
export function keepsAsHistory(done: AskDone): boolean {
  return !done.declined && !done.fallback
}

/** Percent saved by routing, rounded; null unless it rounds to at least 1%. */
export function savedPercent(done: AskDone): number | null {
  if (!done.saved || !done.strongCost) return null
  const pct = Math.round((100 * done.saved) / done.strongCost)
  return pct > 0 ? pct : null
}

/** With no words yet after this long, mini-Karan's "Let me think…" becomes "Still thinking…". */
export const STILL_THINKING_MS = 5_000

/**
 * Calls `show` once after `ms` unless cancelled first. Returns the cancel
 * function: call it on the first words, the end of the answer or an abort.
 */
export function afterDelay(show: () => void, ms: number = STILL_THINKING_MS): () => void {
  const timer = setTimeout(show, ms)
  return () => clearTimeout(timer)
}
