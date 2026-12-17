import { liveGithubLabels } from '../../data/liveGithub'
import { useIdle } from '../../hooks/useIdle'
import { useLiveGithub } from '../../hooks/useLiveGithub'
import { searchShortcutButton, statusBarAriaLabel } from '../../data/panels'
import { shortcutAriaKeys, shortcutKeyLabel, withShortcut } from '../../utils/platform'
import { timeAgoShort } from '../../utils/timeAgo'
import { profile } from '../../data/profile'
import LossCurve from './LossCurve'
import './StatusBar.css'

interface StatusBarProps {
  /** File name of the current section, e.g. 'hero.tsx'. */
  file: string
  /** "Cursor" line number. */
  line: number
  /** Scroll progress through the page, 0–1. */
  progress: number
  /** Opens Search; `button` gets focus back when it closes. */
  onOpenSearch: (button: HTMLElement) => void
}

function StatusBar({ file, line, progress, onOpenSearch }: StatusBarProps) {
  const s = profile.statusBar
  const pct = Math.round(Math.min(1, Math.max(0, progress)) * 100)
  // The live feed loads after first paint; until it does (or if it fails) "last push" is hidden.
  const live = useLiveGithub(useIdle())
  const lastPush = live.status === 'ready' ? live.data.lastPush : null

  return (
    <aside className="status-bar" aria-label={statusBarAriaLabel}>
      <span className="status-bar__item">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="6" cy="5" r="2" />
          <circle cx="6" cy="19" r="2" />
          <circle cx="18" cy="8" r="2" />
          <path d="M6 7v10M18 10c0 4-6 3-12 7" />
        </svg>
        {s.branch}
      </span>
      {lastPush && (
        <span className="status-bar__item status-bar__extra">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
          {liveGithubLabels.lastPush.replace('{repo}', lastPush.repo).replace('{ago}', timeAgoShort(lastPush.pushedAt))}
        </span>
      )}
      <button
        type="button"
        className="status-bar__item status-bar__extra status-bar__search"
        aria-label={withShortcut(searchShortcutButton.ariaLabel)}
        aria-keyshortcuts={shortcutAriaKeys}
        onClick={(e) => onOpenSearch(e.currentTarget)}
      >
        <kbd className="status-bar__key">{shortcutKeyLabel}</kbd> {searchShortcutButton.label}
      </button>
      <span className="status-bar__extra">
        <LossCurve progress={progress} />
      </span>
      <span>{file}</span>
      <span className="status-bar__extra status-bar__push-right">
        {s.lineLabel} {line}, {s.columnLabel}
      </span>
      <span className="status-bar__extra">{s.encoding}</span>
      <span>{pct}%</span>
      <span className="status-bar__item">
        <span className="status-bar__pulse" aria-hidden="true" />
        {s.openToWork}
      </span>
    </aside>
  )
}

export default StatusBar
