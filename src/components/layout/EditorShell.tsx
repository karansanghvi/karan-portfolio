import { lazy, Suspense, useCallback, useRef, useState, type ReactNode } from 'react'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { ScrollSectionContext, useScrollTracker } from '../../hooks/useScrollSection'
import { skipLinkLabel } from '../../data/panels'
import { sections } from '../../data/sections'
import CodeBackground from '../background/CodeBackground'
import MascotBubbleProvider from '../mascot/MascotBubbleProvider'
import MascotStage from '../mascot/MascotStage'
import type { ActivityBarItem, PanelId } from '../../data/types'
import { focusAfterScroll } from '../../utils/focusAfterScroll'
import { scrollToTarget } from '../../utils/scrollToTarget'
import { ASK_INPUT_ID } from '../sections/askIds'
import ActivityBar from './ActivityBar'
import FileTabs from './FileTabs'
import ProgressLine from './ProgressLine'
import StatusBar from './StatusBar'
import TitleBar from './TitleBar'
import './EditorShell.css'

// The side panel and its contents load on first open.
const SidePanel = lazy(() => import('../panels/SidePanel'))

interface EditorShellProps {
  children: ReactNode
}

/** The code-editor frame: fixed header, activity bar, status bar, and the scrolling main area. */
function EditorShell({ children }: EditorShellProps) {
  // The tracker returns the same object when nothing changed, so it is a stable context value.
  const scroll = useScrollTracker()
  const { index, sectionId: activeSectionId, overall, displayProgress, line } = scroll

  const [activePanel, setActivePanel] = useState<PanelId | null>(null)
  // Panels are desktop-only: below the breakpoint the activity bar is hidden.
  const mobile = useMediaQuery('(max-width: 1000px)')
  const panel = mobile ? null : activePanel
  // The activity button that opened the panel gets focus back on close.
  const opener = useRef<HTMLElement | null>(null)

  const closePanel = useCallback(() => {
    setActivePanel(null)
    opener.current?.focus()
  }, [])

  const handleSelect = (id: ActivityBarItem['id'], button: HTMLElement) => {
    if (id === 'terminal') {
      setActivePanel(null)
      scrollToTarget('ask')
      const input = document.getElementById(ASK_INPUT_ID)
      if (input) focusAfterScroll(input)
      return
    }
    opener.current = button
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

          <ActivityBar activePanel={panel} onSelect={handleSelect} />
          {panel && (
            <Suspense fallback={null}>
              <SidePanel panel={panel} onClose={closePanel} />
            </Suspense>
          )}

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
