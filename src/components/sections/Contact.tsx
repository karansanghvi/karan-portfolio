import { profile } from '../../data/profile'
import { sections } from '../../data/sections'
import Reveal from '../common/Reveal'
import SectionHeader from '../common/SectionHeader'
import SectionLayout from '../common/SectionLayout'
import './Contact.css'

const section = sections.find((s) => s.id === 'contact')!

/** `user ~ $ [command]`, decorative: hidden from screen readers. */
function Prompt({ command, cursor = false }: { command?: string; cursor?: boolean }) {
  const { user, dir, symbol } = profile.contact.prompt

  return (
    <div aria-hidden="true">
      <span className="contact__user">{user}</span> <span className="contact__dir">{dir}</span>{' '}
      <span className="contact__symbol">{symbol}</span>
      {command && ` ${command}`}
      {cursor && <span className="contact__cursor" />}
    </div>
  )
}

function Contact() {
  const { terminalTitle, prompt, tagline, links, location } = profile.contact

  return (
    <SectionLayout id="contact" zone="left" className="contact">
      <SectionHeader section={section} />

      <Reveal className="contact__terminal">
        <div className="contact__bar" aria-hidden="true">
          <span className="contact__light contact__light--red" />
          <span className="contact__light contact__light--amber" />
          <span className="contact__light contact__light--green" />
          <span className="contact__title">{terminalTitle}</span>
        </div>

        <div className="contact__body">
          <Prompt command={prompt.command} />
          <p className="contact__tagline">{tagline}</p>

          <dl className="contact__list">
            {links.map((link) => (
              <div key={link.key} className="contact__row">
                <dt className="contact__key">{link.key}</dt>
                <dd className="contact__value">
                  <a
                    href={link.href}
                    aria-label={link.ariaLabel}
                    {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    {link.label}
                  </a>
                </dd>
              </div>
            ))}
            <div className="contact__row">
              <dt className="contact__key">{location.key}</dt>
              <dd className="contact__value contact__value--plain">{location.value}</dd>
            </div>
          </dl>

          <Prompt cursor />
        </div>
      </Reveal>
    </SectionLayout>
  )
}

export default Contact
