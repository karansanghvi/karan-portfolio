import { motion, useReducedMotion } from 'framer-motion'
import { profile } from '../../data/profile'
import './HeroName.css'

/** Letter reveal, from the design's `ltr` keyframes. */
const LETTER = {
  duration: 0.9,
  ease: [0.2, 0.8, 0.2, 1] as const,
  stagger: 0.07,
  firstDelay: 0.35,
  lastDelay: 0.75,
}

interface LettersProps {
  word: string
  startDelay: number
  animate: boolean
}

function Letters({ word, startDelay, animate }: LettersProps) {
  return (
    <>
      {word.split('').map((char, i) => (
        <motion.span
          key={i}
          className="hero-name__letter"
          initial={animate ? { opacity: 0, y: '0.55em', rotateX: -90, filter: 'blur(8px)' } : false}
          animate={{ opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }}
          transition={{
            duration: LETTER.duration,
            ease: LETTER.ease,
            delay: startDelay + i * LETTER.stagger,
          }}
        >
          {char}
        </motion.span>
      ))}
    </>
  )
}

/** "Karan / Sanghvi" with per-letter reveal, periodic glitch and amber hover. */
function HeroName() {
  const animate = !useReducedMotion()
  const { first, last, full } = profile.name

  return (
    <h1 className="hero-name" aria-label={full}>
      <span className="hero-name__line" aria-hidden="true">
        <Letters word={first} startDelay={LETTER.firstDelay} animate={animate} />
      </span>
      <span className="hero-name__line hero-name__line--accent" aria-hidden="true">
        <Letters word={last} startDelay={LETTER.lastDelay} animate={animate} />
        <span className="hero-name__cursor" />
      </span>
    </h1>
  )
}

export default HeroName
