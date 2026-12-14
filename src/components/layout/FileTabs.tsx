import { fileTabsAriaLabel } from '../../data/panels'
import { sections } from '../../data/sections'
import type { SectionId } from '../../data/types'
import './FileTabs.css'

interface FileTabsProps {
  activeSectionId: SectionId
}

function FileTabs({ activeSectionId }: FileTabsProps) {
  return (
    <nav className="file-tabs" aria-label={fileTabsAriaLabel}>
      {sections.map((section) => {
        const active = section.id === activeSectionId
        return (
          <a
            key={section.id}
            href={`#${section.id}`}
            className={active ? 'file-tab file-tab--active' : 'file-tab'}
            aria-current={active ? 'location' : undefined}
          >
            <span
              className="file-tab__dot"
              style={{ background: section.dot }}
              aria-hidden="true"
            />
            {section.file}
          </a>
        )
      })}
    </nav>
  )
}

export default FileTabs
