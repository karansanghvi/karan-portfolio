// TEMPORARY placeholder. Each section gets its real component in Phase 4.
import type { Section } from '../../data/types'
import './SectionPlaceholder.css'

interface SectionPlaceholderProps {
  section: Section
}

function SectionPlaceholder({ section }: SectionPlaceholderProps) {
  return (
    <section id={section.id} className="section-placeholder">
      <div className="section-placeholder__row">
        <div className="section-placeholder__label">{section.label}</div>
        {/* Right-side zone so the 3D character has a spot to land. */}
        <div className="section-placeholder__zone" data-mascot-zone aria-hidden="true" />
      </div>
    </section>
  )
}

export default SectionPlaceholder
