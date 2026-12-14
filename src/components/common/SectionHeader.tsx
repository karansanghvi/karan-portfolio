import type { Section } from '../../data/types'
import Reveal from './Reveal'
import RichText from './RichText'
import './SectionHeader.css'

interface SectionHeaderProps {
  section: Section
}

/** "// 0N — file" comment label plus the code-styled h2. */
function SectionHeader({ section }: SectionHeaderProps) {
  return (
    <>
      <Reveal className="section-header__label">{section.label}</Reveal>
      <Reveal>
        <h2 id={`${section.id}-title`} className="section-header__title">
          {section.heading && <RichText segments={section.heading} />}
        </h2>
      </Reveal>
    </>
  )
}

export default SectionHeader
