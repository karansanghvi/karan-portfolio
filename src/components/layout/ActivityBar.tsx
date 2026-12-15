import { activityBar, activityBarAriaLabel } from '../../data/panels'
import type { ActivityBarItem, PanelId } from '../../data/types'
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
            aria-label={item.ariaLabel}
            aria-expanded={isPanel ? active : undefined}
            aria-controls={active ? SIDE_PANEL_ID : undefined}
            onClick={(e) => onSelect(item.id, e.currentTarget)}
          >
            <ActivityIcon id={item.id} />
          </button>
        )
      })}
    </nav>
  )
}

export default ActivityBar
