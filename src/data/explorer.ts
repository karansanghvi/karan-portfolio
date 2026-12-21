import type { ExplorerItem } from './types'

export const explorerRootLabel = '⌄ PORTFOLIO'

/** The Explorer file tree. Clicking an item scrolls to `target`. */
export const explorer: ExplorerItem[] = [
  { label: 'hero.tsx', target: 'hero', dot: '#7AB8FF', depth: 1 },
  { label: 'about.md', target: 'about', dot: '#5EEAD4', depth: 1 },
  { label: 'skills.json', target: 'skills', dot: '#FFB454', depth: 1 },
  { label: 'education.yml', target: 'education', dot: '#FF8FB1', depth: 1 },
  { label: 'experience.log', target: 'experience', dot: '#C3A6FF', depth: 1 },
  { label: '⌄ projects/', target: 'projects', dot: '#A6E3A1', depth: 1 },
  { label: 'triage/', target: 'proj-triage', dot: '#5EEAD4', depth: 2 },
  { label: 'leetradar.py', target: 'proj-leetradar', dot: '#C3A6FF', depth: 2 },
  { label: 'sortitude.ext', target: 'proj-sortitude', dot: '#FFB454', depth: 2 },
  { label: 'assetadd.tsx', target: 'proj-assetadd', dot: '#FFB454', depth: 2 },
  { label: 'codeatlas/', target: 'proj-codeatlas', dot: '#A6E3A1', depth: 2 },
  { label: 'tc_detector.py', target: 'proj-tcdetector', dot: '#7AB8FF', depth: 2 },
  { label: 'moodify.jsx', target: 'proj-moodify', dot: '#FF8FB1', depth: 2 },
  { label: 'ask_karan.py', target: 'ask', dot: '#FFB454', depth: 1 },
  { label: 'contact.sh', target: 'contact', dot: '#E2E8F0', depth: 1 },
]
