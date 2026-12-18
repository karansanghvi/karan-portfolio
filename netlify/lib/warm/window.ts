/**
 * When the scheduled warm-up runs: Monday–Friday, 08:00 ≤ time < 20:00 in
 * US Pacific time. Netlify cron runs in UTC, so the exact check (including
 * daylight saving) happens here with Intl.
 */
export const WARM_TIME_ZONE = 'America/Los_Angeles'
export const WARM_START_HOUR = 8
export const WARM_END_HOUR = 20

const formatter = new Intl.DateTimeFormat('en-US', {
  timeZone: WARM_TIME_ZONE,
  weekday: 'short',
  hour: 'numeric',
  hourCycle: 'h23',
})

export function inWarmWindow(date: Date): boolean {
  const parts = formatter.formatToParts(date)
  const weekday = parts.find((p) => p.type === 'weekday')?.value
  const hour = Number(parts.find((p) => p.type === 'hour')?.value)
  if (weekday === 'Sat' || weekday === 'Sun') return false
  return hour >= WARM_START_HOUR && hour < WARM_END_HOUR
}

/** On unless WARM_SCHEDULE_ENABLED is exactly "false" (any case). */
export const scheduleEnabled = (value: string | undefined) => value?.trim().toLowerCase() !== 'false'
