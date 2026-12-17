import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { careerLabels } from '../../data/career'
import { liveGithubLabels } from '../../data/liveGithub'
import CareerTab from './CareerTab'
import LiveTab from './LiveTab'
import './SourceControl.css'

type GitTab = 'live' | 'career'
const TABS: { id: GitTab; label: string }[] = [
  { id: 'live', label: liveGithubLabels.tab },
  { id: 'career', label: careerLabels.tab },
]

/** Branch icon from the design (decorative). */
function BranchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="6" cy="5" r="2" />
      <circle cx="6" cy="19" r="2" />
      <circle cx="18" cy="8" r="2" />
      <path d="M6 7v10M18 10c0 4-6 3-12 7" />
    </svg>
  )
}

/**
 * GitHub profile header and two tabs: Live (activity from /api/github) and Career
 * (history as commits). Tabs follow the ARIA pattern: roving tabindex,
 * Left/Right/Home/End to switch.
 */
function SourceControl() {
  const [tab, setTab] = useState<GitTab>('live')
  const refs = useRef<Record<GitTab, HTMLButtonElement | null>>({ live: null, career: null })
  const id = useId()

  const select = (next: GitTab) => {
    setTab(next)
    refs.current[next]?.focus()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const k = TABS.findIndex((t) => t.id === tab)
    const to =
      e.key === 'ArrowRight' ? (k + 1) % TABS.length
      : e.key === 'ArrowLeft' ? (k - 1 + TABS.length) % TABS.length
      : e.key === 'Home' ? 0
      : e.key === 'End' ? TABS.length - 1
      : -1
    if (to < 0) return
    e.preventDefault()
    select(TABS[to].id)
  }

  return (
    <>
      <div className="git__profile">
        <BranchIcon />
        {liveGithubLabels.profileLabel}
      </div>
      <div className="git__tabs" role="tablist" aria-label={liveGithubLabels.tablistAriaLabel} onKeyDown={onKeyDown}>
        {TABS.map((t) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el
            }}
            type="button"
            role="tab"
            id={`${id}-${t.id}-tab`}
            aria-selected={tab === t.id}
            aria-controls={`${id}-${t.id}-panel`}
            tabIndex={tab === t.id ? 0 : -1}
            className={tab === t.id ? 'git__tab git__tab--selected' : 'git__tab'}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-${tab}-panel`} aria-labelledby={`${id}-${tab}-tab`}>
        {tab === 'live' ? <LiveTab /> : <CareerTab />}
      </div>
    </>
  )
}

export default SourceControl
