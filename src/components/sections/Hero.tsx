import type { CSSProperties } from 'react'
import { profile } from '../../data/profile'
import ButtonLink from '../common/ButtonLink'
import HeroName from './HeroName'
import RoleTicker from './RoleTicker'
import './Hero.css'

function Hero() {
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

      {/* TEMPORARY: replaced by the 3D character in Phase 6. */}
      <div className="hero__zone" aria-hidden="true">
        <div className="hero__mascot-placeholder">{'<Mascot3D /> · phase 6'}</div>
      </div>
      <div id="hero-mascot-mobile" className="hero__mascot-mobile" aria-hidden="true">
        <div className="hero__mascot-placeholder">{'<Mascot3D /> · phase 6'}</div>
      </div>

      <div className="hero__scroll-hint" aria-hidden="true">
        {scrollHint}
      </div>
    </section>
  )
}

export default Hero
