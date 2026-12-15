import type { CSSProperties } from 'react'
import { profile } from '../../data/profile'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useViewportWidth } from '../../hooks/useViewportWidth'
import MascotSlot from '../mascot/MascotSlot'
import ButtonLink from '../common/ButtonLink'
import HeroName from './HeroName'
import RoleTicker from './RoleTicker'
import './Hero.css'

/**
 * Mascot display scale relative to its 390px canvas. The design shows its
 * 300px mascot at 1.3× on desktop (= 390px) and at min(0.85, (W − 40) / 300)
 * in the mobile hero.
 */
const DESIGN_CANVAS = 300
const DESKTOP_SCALE = 1
const mobileScale = (width: number) =>
  (Math.min(0.85, (width - 40) / DESIGN_CANVAS) * DESIGN_CANVAS) / 390

function Hero() {
  const isMobile = useMediaQuery('(max-width: 1000px)')
  const viewportWidth = useViewportWidth()
  const { prompt, greeting, intro, currentlyLabel, currently, actions, scrollHint } = profile.hero

  return (
    <section id="hero" className="hero">
      <div className="hero__main">
        <div className="hero__prompt">
          <span className="hero__pulse" aria-hidden="true" />
          <span className="hero__path">{prompt.path}</span>
          <span className="hero__symbol">{prompt.symbol}</span>
          <span
            className="hero__typed"
            style={{ '--chars': prompt.command.length } as CSSProperties}
          >
            {prompt.command}
          </span>
        </div>

        <div className="hero__greeting">
          <span className="hero__line-number">{greeting.lineNumber}</span>{' '}
          <span className="hero__comment">{greeting.comment}</span> {greeting.text}
        </div>

        <HeroName />
        <RoleTicker />

        <p className="hero__intro">{intro}</p>

        <div className="hero__currently">
          <span>{currentlyLabel}</span>
          {currently.map((item) => (
            <span key={item.highlight} className="hero__currently-item">
              {item.prefix} <span style={{ color: item.color }}>{item.highlight}</span>
            </span>
          ))}
        </div>

        <div className="hero__actions">
          {actions.map((action) => (
            <ButtonLink key={action.label} href={action.href} variant={action.variant}>
              {action.label}
            </ButtonLink>
          ))}
        </div>
      </div>

      {/* Spots that reserve space for the 3D character; only the visible one
          mounts a canvas. Phase 6c moves it into a fixed, travelling layer. */}
      <div className="hero__zone" aria-hidden="true">
        <div className="hero__mascot-spot">{!isMobile && <MascotSlot scale={DESKTOP_SCALE} />}</div>
      </div>
      <div id="hero-mascot-mobile" className="hero__mascot-mobile" aria-hidden="true">
        {isMobile && <MascotSlot scale={mobileScale(viewportWidth)} />}
      </div>

      <div className="hero__scroll-hint" aria-hidden="true">
        {scrollHint}
      </div>
    </section>
  )
}

export default Hero
