import { lazy, Suspense, useEffect } from 'react'
import { closePanelLabel, panelTitles } from '../../data/panels'
import type { PanelId } from '../../data/types'
import { SIDE_PANEL_ID } from './panelIds'
import './SidePanel.css'

// Each panel's content loads on first open (Extensions brings its logos along).
const Explorer = lazy(() => import('./Explorer'))
const Search = lazy(() => import('./Search'))
const SourceControl = lazy(() => import('./SourceControl'))
const Extensions = lazy(() => import('./Extensions'))


interface SidePanelProps {
  panel: PanelId
  onClose: () => void
}

/**
 * The editor side panel, right of the activity bar: a title row with a close
 * button, and the active panel's content. Escape closes it.
 */
function SidePanel({ panel, onClose }: SidePanelProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const title = panelTitles[panel]
  return (
    <aside id={SIDE_PANEL_ID} className="side-panel" aria-label={title}>
      <div className="side-panel__title">
        <h2 className="side-panel__heading">{title}</h2>
        <button type="button" className="side-panel__close" aria-label={closePanelLabel} onClick={onClose}>
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <div className="side-panel__body">
        <Suspense fallback={null}>
          {panel === 'explorer' && <Explorer />}
          {panel === 'search' && <Search />}
          {panel === 'git' && <SourceControl />}
          {panel === 'ext' && <Extensions />}
        </Suspense>
      </div>
    </aside>
  )
}

export default SidePanel
