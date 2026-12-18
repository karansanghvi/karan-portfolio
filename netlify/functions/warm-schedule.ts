/**
 * Scheduled warm-up: pings Triage's health endpoint every 10 minutes,
 * Monday–Friday 08:00–20:00 US Pacific, so Render's free plan doesn't put
 * it to sleep while recruiters are likely to visit.
 *
 * Netlify cron runs in UTC. The cron below covers 08:00–20:00 Pacific in both
 * standard (UTC-8) and daylight (UTC-7) time on every UTC day (Friday evening
 * Pacific is Saturday in UTC); the exact window is checked in code.
 * WARM_SCHEDULE_ENABLED=false turns it off (redeploy after changing it).
 * Scheduled functions only run on the published production deploy.
 */
import { runScheduledWarm } from '../lib/warm/handlers.ts'

export default async (): Promise<void> => {
  await runScheduledWarm({ fetch, env: process.env })
}

export const config = {
  schedule: '*/10 15-23,0-3 * * *',
}
