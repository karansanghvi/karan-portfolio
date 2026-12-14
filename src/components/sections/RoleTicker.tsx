import { motion, useReducedMotion } from 'framer-motion'
import { profile } from '../../data/profile'
import './RoleTicker.css'

/** Timing from the design's `tick` keyframes (4 titles: hold 18%, move 4%, final hold 12%). */
const TICK = {
  duration: 10,
  lineHeight: 34,
  /** Share of the cycle used by all title-to-title steps; the rest holds on the repeat. */
  stepsShare: 0.88,
  /** Share of each step spent moving (4% of 22%). */
  moveShare: 4 / 22,
  ease: [0.25, 0.1, 0.25, 1] as const, // CSS `ease`
}

/** Keyframes for N titles plus a repeat of the first, so the loop has no visible jump. */
function tickerKeyframes(count: number) {
  const step = TICK.stepsShare / count
  const y: number[] = [0]
  const times: number[] = [0]
  for (let k = 1; k <= count; k++) {
    y.push(-(k - 1) * TICK.lineHeight, -k * TICK.lineHeight)
    times.push(k * step - step * TICK.moveShare, k * step)
  }
  y.push(-count * TICK.lineHeight)
  times.push(1)
  return { y, times }
}

/** "> Software Engineer" with titles cycling vertically. */
function RoleTicker() {
  const animate = !useReducedMotion()
  const { roles, rolePrompt } = profile.hero
  const { y, times } = tickerKeyframes(roles.length)
  const items = animate ? [...roles, roles[0]] : roles.slice(0, 1)

  return (
    <div className="role-ticker">
      <span className="role-ticker__prompt" aria-hidden="true">
        {rolePrompt}
      </span>
      <div className="role-ticker__window">
        <motion.div
          className="role-ticker__list"
          animate={animate ? { y } : undefined}
          transition={{ duration: TICK.duration, times, ease: TICK.ease, repeat: Infinity }}
          aria-hidden="true"
        >
          {items.map((role, i) => (
            <span key={i}>{role}</span>
          ))}
        </motion.div>
        {/* Screen readers get the full list once instead of a moving ticker. */}
        <span className="visually-hidden">{roles.join(', ')}</span>
      </div>
    </div>
  )
}

export default RoleTicker
