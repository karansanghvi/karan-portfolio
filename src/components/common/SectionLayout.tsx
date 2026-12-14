import type { ReactNode } from 'react'
import type { SectionId } from '../../data/types'
import './SectionLayout.css'

interface SectionLayoutProps {
  id: SectionId
  /** Side of the empty 340px zone the 3D character moves into. */
  zone: 'left' | 'right'
  /** Extra class on the <section>, for per-section spacing tweaks. */
  className?: string
  children: ReactNode
}

/** Standard section: 1240px container, content column plus a reserved mascot zone. */
function SectionLayout({ id, zone, className, children }: SectionLayoutProps) {
  const zoneEl = <div className="section-layout__zone" aria-hidden="true" />

  return (
    <section
      id={id}
      className={className ? `section-layout ${className}` : 'section-layout'}
      aria-labelledby={`${id}-title`}
    >
      <div className="section-layout__row">
        {zone === 'left' && zoneEl}
        <div className="section-layout__content">{children}</div>
        {zone === 'right' && zoneEl}
      </div>
    </section>
  )
}

export default SectionLayout
