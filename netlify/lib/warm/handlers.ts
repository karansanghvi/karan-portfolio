/**
 * Handlers for /api/warm (a visitor's page load) and the scheduled warm-up,
 * with their dependencies passed in so tests can stub the network and clock.
 */
import { isAllowedOrigin } from '../ask/handler.ts'
import { pingTriage, type PingResult } from './ping.ts'
import { inWarmWindow, scheduleEnabled } from './window.ts'

/** Under Netlify's 10 s limit for ordinary functions. */
export const VISIT_TIMEOUT_MS = 8_000
/** Under the 30 s limit for scheduled functions, so a full cold start shows as a time. */
export const SCHEDULE_TIMEOUT_MS = 25_000

export type WarmDeps = { fetch: typeof fetch; log?: (line: string) => void }

/** POST /api/warm: always 204 once the request is allowed, whatever Triage says. */
export function createWarmHandler(deps: WarmDeps) {
  return async (req: Request): Promise<Response> => {
    if (req.method !== 'POST') return new Response(null, { status: 405, headers: { allow: 'POST' } })
    if (!isAllowedOrigin(req.headers.get('origin'))) return new Response(null, { status: 403 })
    await pingTriage(deps.fetch, 'visit', VISIT_TIMEOUT_MS, deps.log)
    return new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } })
  }
}

export type ScheduleDeps = WarmDeps & { env: { WARM_SCHEDULE_ENABLED?: string }; now?: () => Date }
export type ScheduleOutcome = 'disabled' | 'outside-window' | PingResult

/** The scheduled warm-up: pings only when enabled and inside the Pacific weekday window. */
export async function runScheduledWarm(deps: ScheduleDeps): Promise<ScheduleOutcome> {
  if (!scheduleEnabled(deps.env.WARM_SCHEDULE_ENABLED)) return 'disabled'
  if (!inWarmWindow((deps.now ?? (() => new Date()))())) return 'outside-window'
  return pingTriage(deps.fetch, 'schedule', SCHEDULE_TIMEOUT_MS, deps.log)
}
