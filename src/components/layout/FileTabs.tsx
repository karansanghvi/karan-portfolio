import { useEffect, useRef } from 'react'
import { fileTabsAriaLabel } from '../../data/panels'
import { sections } from '../../data/sections'
import type { SectionId } from '../../data/types'
import './FileTabs.css'

interface FileTabsProps {
  activeSectionId: SectionId
}

function FileTabs({ activeSectionId }: FileTabsProps) {
  const navRef = useRef<HTMLElement>(null)

  // Keep the active tab visible when the bar overflows (narrow screens).
  // Scrolls only the tab bar, never the page.
  useEffect(() => {
    const nav = navRef.current
    const tab = nav?.querySelector<HTMLElement>('[aria-current]')
    if (!nav || !tab) return

    const n = nav.getBoundingClientRect()
    const t = tab.getBoundingClientRect()
    if (t.left >= n.left && t.right <= n.right) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    nav.scrollTo({
      left: nav.scrollLeft + (t.left - n.left) - (n.width - t.width) / 2,
      behavior: reduced ? 'auto' : 'smooth',
    })
  }, [activeSectionId])

  return (
    <nav ref={navRef} className="file-tabs" aria-label={fileTabsAriaLabel}>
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
