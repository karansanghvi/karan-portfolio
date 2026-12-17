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
  { id: 'search', ariaLabel: 'Search ({key})', tooltip: 'Search ({key})', shortcut: true },
  { id: 'git', ariaLabel: 'Source control' },
  { id: 'terminal', ariaLabel: 'Terminal: ask Karan' },
  { id: 'ext', ariaLabel: 'Extensions' },
]

export const activityBarAriaLabel = 'Editor panels'
export const fileTabsAriaLabel = 'Sections'
export const skipLinkLabel = 'Skip to content'

/**
 * Status-bar button that opens Search. `{key}` becomes ⌘K or Ctrl K. The
 * accessible name starts with the visible "⌘K search" (WCAG 2.5.3).
 */
export const searchShortcutButton = {
  label: 'search',
  ariaLabel: '{key} search, opens the Search panel',
}

/** Landmark name for the editor status bar. */
export const statusBarAriaLabel = 'Status bar'
