import { useState, type ReactNode } from 'react'
import { ScrollSectionContext, useScrollTracker } from '../../hooks/useScrollSection'
import { skipLinkLabel } from '../../data/panels'
import { sections } from '../../data/sections'
import CodeBackground from '../background/CodeBackground'
import MascotBubbleProvider from '../mascot/MascotBubbleProvider'
import MascotStage from '../mascot/MascotStage'
import type { ActivityBarItem, PanelId } from '../../data/types'
import ActivityBar from './ActivityBar'
import FileTabs from './FileTabs'
import ProgressLine from './ProgressLine'
import StatusBar from './StatusBar'
import TitleBar from './TitleBar'
import './EditorShell.css'

interface EditorShellProps {
  children: ReactNode
}

/** The code-editor frame: fixed header, activity bar, status bar, and the scrolling main area. */
function EditorShell({ children }: EditorShellProps) {
  // The tracker returns the same object when nothing changed, so it is a stable context value.
  const scroll = useScrollTracker()
  const { index, sectionId: activeSectionId, overall, displayProgress, line } = scroll

  // Phase 7 opens the matching side panel.
  const [activePanel, setActivePanel] = useState<PanelId | null>(null)

  const handleSelect = (id: ActivityBarItem['id']) => {
    if (id === 'terminal') return // Phase 8: jump to Ask Karan.
    setActivePanel((current) => (current === id ? null : id))
  }

  const activeFile = sections[index].file

  return (
    <ScrollSectionContext.Provider value={scroll}>
      <MascotBubbleProvider>
        <div className="editor-shell">
          <CodeBackground progress={overall} />

          <a className="skip-link" href="#main">
            {skipLinkLabel}
          </a>

          <header className="editor-header">
            <TitleBar />
            <FileTabs activeSectionId={activeSectionId} />
            <ProgressLine progress={displayProgress} />
          </header>

          <ActivityBar activePanel={activePanel} onSelect={handleSelect} />

          <main id="main" className="editor-main" tabIndex={-1}>
            {children}
          </main>

          {/* The one 3D character: fixed, above the content, below the chrome. */}
          <MascotStage />

          <StatusBar file={activeFile} line={line} progress={displayProgress} />
        </div>
      </MascotBubbleProvider>
    </ScrollSectionContext.Provider>
  )
}

export default EditorShell
