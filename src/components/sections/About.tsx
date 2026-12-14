import { profile } from '../../data/profile'
import { sections } from '../../data/sections'
import Reveal from '../common/Reveal'
import RichText from '../common/RichText'
import SectionHeader from '../common/SectionHeader'
import SectionLayout from '../common/SectionLayout'
import './About.css'

const section = sections.find((s) => s.id === 'about')!

function About() {
  const { paragraphs, code } = profile.about

  return (
    <SectionLayout id="about" zone="left">
      <SectionHeader section={section} />

      {paragraphs.map((paragraph, i) => (
        <Reveal key={i}>
          <p className={i === 0 ? 'about__paragraph about__paragraph--first' : 'about__paragraph'}>
            <RichText segments={paragraph} />
          </p>
        </Reveal>
      ))}

      <Reveal className="about__code">
        {code.map((line) => (
          <div key={line.key}>
            <span className="about__key">{line.key}</span>:{' '}
            <span className="about__value">"{line.value}"</span>,
          </div>
        ))}
      </Reveal>

      {section.closing && (
        <Reveal className="about__closing">
          {section.closing}
        </Reveal>
      )}
    </SectionLayout>
  )
}

export default About
