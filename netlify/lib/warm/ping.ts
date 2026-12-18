/**
 * Pings Triage's health endpoint so Render wakes it before a visitor asks.
 * No key, no model call, no cost. Render starts waking as soon as the
 * request arrives, so giving up early does not stop the wake-up.
 */
export const HEALTH_URL = 'https://api.gettriage.dev/healthz'

export type Trigger = 'visit' | 'schedule'
export type PingResult = { status: number | 'timeout' | 'error'; ms?: number }

/**
 * GET /healthz with a time limit; logs one JSON line (never headers).
 * A warm Triage answers 200 in well under a second; a cold start shows a
 * long `ms`, or `timeout` with no `ms`.
 */
export async function pingTriage(
  fetchImpl: typeof fetch,
  trigger: Trigger,
  timeoutMs: number,
  log: (line: string) => void = (line) => console.log(line),
): Promise<PingResult> {
  const started = Date.now()
  let result: PingResult
  try {
    const res = await fetchImpl(HEALTH_URL, { method: 'GET', signal: AbortSignal.timeout(timeoutMs) })
    result = { status: res.status, ms: Date.now() - started }
    await res.body?.cancel()
  } catch (error) {
    const timedOut = error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError')
    result = timedOut ? { status: 'timeout' } : { status: 'error', ms: Date.now() - started }
  }
  log(JSON.stringify({ fn: 'warm', trigger, ...result }))
  return result
}
