import { useState, type ReactNode } from 'react'
import { skipLinkLabel } from '../../data/panels'
import { sections } from '../../data/sections'
import CodeBackground from '../background/CodeBackground'
import type { ActivityBarItem, PanelId, SectionId } from '../../data/types'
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
  // Phase 5 replaces these constants with real scroll tracking.
  const activeSectionId: SectionId = 'hero'
  const progress = 0
  const line = 1

  // Phase 7 opens the matching side panel.
  const [activePanel, setActivePanel] = useState<PanelId | null>(null)

  const handleSelect = (id: ActivityBarItem['id']) => {
    if (id === 'terminal') return // Phase 8: jump to Ask Karan.
    setActivePanel((current) => (current === id ? null : id))
  }

  const activeFile = sections.find((s) => s.id === activeSectionId)?.file ?? ''

  return (
    <div className="editor-shell">
      <CodeBackground />

      <a className="skip-link" href="#main">
        {skipLinkLabel}
      </a>

      <header className="editor-header">
        <TitleBar />
        <FileTabs activeSectionId={activeSectionId} />
        <ProgressLine progress={progress} />
      </header>

      <ActivityBar activePanel={activePanel} onSelect={handleSelect} />

      <main id="main" className="editor-main" tabIndex={-1}>
        {children}
      </main>

      <StatusBar file={activeFile} line={line} progress={progress} />
    </div>
  )
}

export default EditorShell
