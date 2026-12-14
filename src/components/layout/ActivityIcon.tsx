import type { ActivityBarItem } from '../../data/types'

interface ActivityIconProps {
  id: ActivityBarItem['id']
}

/** Stroke icons for the activity bar, drawn in currentColor. */
function ActivityIcon({ id }: ActivityIconProps) {
  const common = {
    width: 22,
    height: 22,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    'aria-hidden': true,
  } as const

  switch (id) {
    case 'explorer':
      return (
        <svg {...common} strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
          <path d="M14 3v6h6" />
        </svg>
      )
    case 'search':
      return (
        <svg {...common} strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>
      )
    case 'git':
      return (
        <svg {...common} strokeLinecap="round">
          <circle cx="6" cy="5" r="2" />
          <circle cx="6" cy="19" r="2" />
          <circle cx="18" cy="8" r="2" />
          <path d="M6 7v10M18 10c0 4-6 3-12 7" />
        </svg>
      )
    case 'terminal':
      return (
        <svg {...common} strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 17l6-5-6-5M12 19h8" />
        </svg>
      )
    case 'ext':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      )
  }
}

export default ActivityIcon
