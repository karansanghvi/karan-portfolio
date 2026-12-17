import { timeAgoLabels } from '../data/liveGithub'

type Unit = keyof typeof timeAgoLabels.shortUnits

const STEPS: [Unit, number][] = [
  ['year', 365 * 86_400],
  ['month', 30 * 86_400],
  ['week', 7 * 86_400],
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
]

/** Largest whole unit for a past time, or null for under a minute. */
function largestUnit(iso: string, now: number): [Unit, number] | null {
  const seconds = Math.max(0, (now - Date.parse(iso)) / 1000)
  for (const [unit, size] of STEPS) {
    if (seconds >= size) return [unit, Math.floor(seconds / size)]
  }
  return null
}

const relative = new Intl.RelativeTimeFormat(timeAgoLabels.locale, { numeric: 'auto' })

/** "2 hours ago", "yesterday", "last week". */
export function timeAgoLong(iso: string, now = Date.now()): string {
  const step = largestUnit(iso, now)
  return step ? relative.format(-step[1], step[0]) : timeAgoLabels.justNow
}

/** "2h ago", "3d ago". */
export function timeAgoShort(iso: string, now = Date.now()): string {
  const step = largestUnit(iso, now)
  return step ? `${step[1]}${timeAgoLabels.shortUnits[step[0]]}${timeAgoLabels.shortSuffix}` : timeAgoLabels.justNow
}
