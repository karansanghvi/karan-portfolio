import type { ReactNode } from 'react'
import type { SectionId } from '../../data/types'
import './SectionLayout.css'

interface SectionLayoutProps {
  id: SectionId
  /** Side of the empty 340px zone the 3D character moves into. */
  zone: 'left' | 'right'
  /** Extra class on the <section>, for per-section spacing tweaks. */
  className?: string
  /** Vertical alignment of the zone and content column. Default 'start'. */
  align?: 'start' | 'end'
  /** Optional id on the zone, for sections the character targets directly. */
  zoneId?: string
  /** Full-width content rendered below the zone/content row. */
  below?: ReactNode
  children: ReactNode
}

/** Standard section: 1240px container, content column plus a reserved mascot zone. */
function SectionLayout({
  id,
  zone,
  className,
  align = 'start',
  zoneId,
  below,
  children,
}: SectionLayoutProps) {
  const zoneEl = <div id={zoneId} className="section-layout__zone" data-mascot-zone aria-hidden="true" />

  return (
    <section
      id={id}
      className={className ? `section-layout ${className}` : 'section-layout'}
      aria-labelledby={`${id}-title`}
    >
      <div className={`section-layout__row section-layout__row--${align}`}>
        {zone === 'left' && zoneEl}
        <div className="section-layout__content">{children}</div>
        {zone === 'right' && zoneEl}
      </div>
      {below}
    </section>
  )
}

export default SectionLayout
