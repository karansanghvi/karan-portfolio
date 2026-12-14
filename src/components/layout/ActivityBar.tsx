import { activityBar, activityBarAriaLabel } from '../../data/panels'
import type { ActivityBarItem, PanelId } from '../../data/types'
import ActivityIcon from './ActivityIcon'
import './ActivityBar.css'

interface ActivityBarProps {
  activePanel: PanelId | null
  onSelect: (id: ActivityBarItem['id']) => void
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
            aria-pressed={isPanel ? active : undefined}
            onClick={() => onSelect(item.id)}
          >
            <ActivityIcon id={item.id} />
          </button>
        )
      })}
    </nav>
  )
}

export default ActivityBar
