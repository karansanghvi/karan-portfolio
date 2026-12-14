import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'

/** From the design's `rv` / `rvl` keyframes; plays once when ~10% is visible. */
const REVEAL = {
  duration: 0.7,
  ease: [0.2, 0.8, 0.2, 1] as const,
  distance: 60,
  scale: 0.98,
  amount: 0.1,
}

const hidden = {
  up: { opacity: 0, y: REVEAL.distance, scale: REVEAL.scale },
  left: { opacity: 0, x: -REVEAL.distance },
}

interface RevealProps {
  children: ReactNode
  variant?: 'up' | 'left'
  className?: string
}

/** Fades and slides its content in the first time it scrolls into view. */
function Reveal({ children, variant = 'up', className }: RevealProps) {
  const reduced = useReducedMotion()

  if (reduced) return <div className={className}>{children}</div>

  return (
    <motion.div
      className={className}
      initial={hidden[variant]}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: REVEAL.amount }}
      transition={{ duration: REVEAL.duration, ease: REVEAL.ease }}
    >
      {children}
    </motion.div>
  )
}

export default Reveal
