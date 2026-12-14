// TEMPORARY Phase 1 placeholder. Each section gets its real component in Phases 3–4.
import { profile } from '../../data/profile'
import type { Section } from '../../data/types'
import './SectionPlaceholder.css'

interface SectionPlaceholderProps {
  section: Section
}

function SectionPlaceholder({ section }: SectionPlaceholderProps) {
  const { lineNumber, comment, text } = profile.hero.greeting
  return (
    <section id={section.id} className="section-placeholder">
      <div className="section-placeholder__label">
        {section.label ?? `${lineNumber} ${comment} ${text}`}
      </div>
    </section>
  )
}

export default SectionPlaceholder
