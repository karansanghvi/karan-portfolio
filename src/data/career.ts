import type { CareerCommit } from './types'

export const careerLabels = {
  tab: 'Career',
  /** Shown as `${summaryPrefix}${count} commits`. */
  summaryPrefix: 'career history · ',
  summarySuffix: ' commits',
}

/** Career history as git commits, newest first. Clicking one scrolls to `target`. */
export const career: CareerCommit[] = [
  {
    hash: 'b6c1e08',
    message: 'feat(tc-detector): Technical Credit detection with tree-sitter + Claude',
    target: 'proj-tcdetector',
    color: '#7AB8FF',
  },
  {
    hash: '7d2e9b0',
    message: 'chore: AWS re:Invent 2026 · Early Career Participant',
    target: 'about',
    color: '#FFB454',
  },
  {
    hash: 'a3f9c21',
    message: 'feat(triage): launch gettriage.dev · 99% of top-model quality, lower cost',
    target: 'proj-triage',
    color: '#5EEAD4',
  },
  {
    hash: 'e41b7c2',
    message: 'feat: graduate teaching assistant @ Northeastern (CS 5610, CS 4520)',
    target: 'experience',
    color: '#5EEAD4',
  },
  {
    hash: '6e1d0f3',
    message: 'feat(codeatlas): architecture graphs + commit heatmaps',
    target: 'proj-codeatlas',
    color: '#A6E3A1',
  },
  {
    hash: 'c81f4aa',
    message: 'feat(leetradar): 0.840 macro AUC-ROC · 59.6% top-10 hit rate',
    target: 'proj-leetradar',
    color: '#C3A6FF',
  },
  {
    hash: '4c9a2e7',
    message: 'feat(moodify): mood-based Spotify playlists from facial emotion',
    target: 'proj-moodify',
    color: '#FF8FB1',
  },
  {
    hash: 'f2a8d51',
    message: 'feat: start M.S. Computer Science @ Northeastern · 3.8 GPA',
    target: 'education',
    color: '#7AB8FF',
  },
  {
    hash: '5b07e3d',
    message: 'feat(assetadd): GST billing, 2FA and SSE in production',
    target: 'proj-assetadd',
    color: '#FFB454',
  },
  {
    hash: '9a03df1',
    message: 'feat: freelance engineer @ NextGen · 10+ apps, 5K+ users',
    target: 'experience',
    color: '#FFB454',
  },
  {
    hash: '3d9a51f',
    message: 'feat: Android MDM for 100+ ATMs @ nStore Retech',
    target: 'experience',
    color: '#C3A6FF',
  },
  {
    hash: '0c4e7b2',
    message: 'feat(sortitude): AI Gmail sorting + 2-line summaries',
    target: 'proj-sortitude',
    color: '#FFB454',
  },
  {
    hash: '1a2b3c4',
    message: 'merge: B.Tech Computer Engineering · KJ Somaiya · 8.5 CGPA',
    target: 'education',
    color: '#A6E3A1',
  },
  {
    hash: '0b5e8c4',
    message: 'feat: ReactJS developer @ Exampil Solutions',
    target: 'experience',
    color: '#7AB8FF',
  },
  {
    hash: '000f1a9',
    message: 'init: Diploma in Computer Engineering · SBM Polytechnic · 92%',
    target: 'education',
    color: '#A6E3A1',
  },
]
