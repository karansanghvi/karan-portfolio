import type { CSSProperties } from 'react'
import { profile } from '../../data/profile'
import ButtonLink from '../common/ButtonLink'
import HeroName from './HeroName'
import RoleTicker from './RoleTicker'
import './Hero.css'

function Hero() {
  const { prompt, greeting, intro, actions, scrollHint } = profile.hero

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
          <span className="hero__line-number" aria-hidden="true">{greeting.lineNumber}</span>{' '}
          <span className="hero__comment">{greeting.comment}</span> {greeting.text}
        </div>

        <HeroName />
        <RoleTicker />

        <p className="hero__intro">{intro}</p>

        <div className="hero__actions">
          {actions.map((action) => (
            <ButtonLink
              key={action.label}
              href={action.href}
              variant={action.variant}
              external={action.external}
              ariaLabel={action.ariaLabel}
            >
              {action.label}
            </ButtonLink>
          ))}
        </div>
      </div>

      {/* Empty spots that reserve space; the 3D character (MascotStage) is
          positioned over them. */}
      <div className="hero__zone" data-mascot-zone aria-hidden="true">
        <div className="hero__mascot-spot" />
      </div>
      <div id="hero-mascot-mobile" className="hero__mascot-mobile" aria-hidden="true" />

      <div className="hero__scroll-hint" aria-hidden="true">
        {scrollHint}
      </div>
    </section>
  )
}

export default Hero
