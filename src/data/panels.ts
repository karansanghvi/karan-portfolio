import type { ActivityBarItem, PanelId } from './types'

/** Side-panel headings. */
export const panelTitles: Record<PanelId, string> = {
  explorer: 'EXPLORER',
  search: 'SEARCH',
  git: 'SOURCE CONTROL',
  ext: 'EXTENSIONS',
}

export const closePanelLabel = 'Close panel'

/** Activity bar buttons, top to bottom. */
export const activityBar: ActivityBarItem[] = [
  { id: 'explorer', ariaLabel: 'Explorer' },
  { id: 'search', ariaLabel: 'Search' },
  { id: 'git', ariaLabel: 'Source control' },
  { id: 'terminal', ariaLabel: 'Terminal: ask Karan' },
  { id: 'ext', ariaLabel: 'Extensions' },
]

export const activityBarAriaLabel = 'Editor panels'
export const fileTabsAriaLabel = 'Sections'
export const skipLinkLabel = 'Skip to content'

/** Landmark name for the editor status bar. */
export const statusBarAriaLabel = 'Status bar'
