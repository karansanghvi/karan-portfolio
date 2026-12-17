import { activityBar, activityBarAriaLabel } from '../../data/panels'
import type { ActivityBarItem, PanelId } from '../../data/types'
import { shortcutAriaKeys, withShortcut } from '../../utils/platform'
import { SIDE_PANEL_ID } from '../panels/panelIds'
import ActivityIcon from './ActivityIcon'
import './ActivityBar.css'

interface ActivityBarProps {
  activePanel: PanelId | null
  /** `button` is the pressed element, so the panel can return focus to it. */
  onSelect: (id: ActivityBarItem['id'], button: HTMLElement) => void
}

function ActivityBar({ activePanel, onSelect }: ActivityBarProps) {
  return (
    <nav className="activity-bar" aria-label={activityBarAriaLabel}>
      {activityBar.map((item) => {
        const isPanel = item.id !== 'terminal'
        const active = isPanel && item.id === activePanel
        return (
          <button
            key={item.id}
            type="button"
            className={active ? 'activity-bar__btn activity-bar__btn--active' : 'activity-bar__btn'}
            aria-label={withShortcut(item.ariaLabel)}
            aria-keyshortcuts={item.shortcut ? shortcutAriaKeys : undefined}
            aria-expanded={isPanel ? active : undefined}
            aria-controls={active ? SIDE_PANEL_ID : undefined}
            data-panel-button={item.id}
            onClick={(e) => onSelect(item.id, e.currentTarget)}
          >
            <ActivityIcon id={item.id} />
            {/* Visual only: the aria-label already includes the same text. */}
            {item.tooltip && (
              <span className="activity-bar__tooltip" aria-hidden="true">
                {withShortcut(item.tooltip)}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}

export default ActivityBar
