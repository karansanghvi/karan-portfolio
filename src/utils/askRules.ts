import type { AskDone } from './askStream.ts'

/** The routing line only appears under a real answer, not a refusal or "not in my notes". */
export function showsRouting(done: AskDone): boolean {
  return !done.declined && !done.fallback
}

/** Only real answers are sent back as context for follow-ups. */
export function keepsAsHistory(done: AskDone): boolean {
  return !done.declined && !done.fallback
}
