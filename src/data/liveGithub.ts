import type { HexColor, LiveCommit } from './types'

/*
 * PREVIEW DATA — not real GitHub activity.
 * These sample commits (and the generated contribution grid) fill the
 * Source control → Live tab until a Vercel serverless function fetches
 * the real feed from the GitHub API (see "Later" in CLAUDE.md).
 */

export const liveGithubLabels = {
  profileUrl: 'https://github.com/karansangvi',
  profileLabel: 'github.com/karansangvi',
  /** Status-bar text; becomes the latest real push once the GitHub API is wired up. */
  lastPush: 'last push: triage · 2h ago',
  tab: '● Live',
  tablistAriaLabel: 'Source control views',
  contributionsLabel: 'contributions · last 4 months',
  previewBadge: 'PREVIEW',
  legendLess: 'less',
  legendMore: 'more',
  recentCommitsHeading: 'RECENT COMMITS',
  viewAll: 'View all on GitHub ↗',
}

/** Contribution-grid colors, from no activity to most. */
export const contributionLevels: HexColor[] = [
  '#161D27',
  '#0E4A45',
  '#13786D',
  '#2BB5A4',
  '#5EEAD4',
]

export const liveCommits: LiveCommit[] = [
  { repo: 'triage', message: 'feat(checker): add answer verification step', ago: '2 hours ago', color: '#5EEAD4' },
  { repo: 'triage', message: 'fix(router): fall back when the cheap model fails the check', ago: '5 hours ago', color: '#5EEAD4' },
  { repo: 'portfolio', message: 'feat: 3D coder character + scroll choreography', ago: 'yesterday', color: '#FFB454' },
  { repo: 'leetradar', message: 'chore: retrain pattern classifier', ago: '3 days ago', color: '#C3A6FF' },
  { repo: 'triage', message: 'feat(api): OpenAI-compatible chat endpoint', ago: '4 days ago', color: '#5EEAD4' },
  { repo: 'portfolio', message: 'feat: working editor panels (explorer, search, git)', ago: '5 days ago', color: '#FFB454' },
  { repo: 'leetradar', message: 'docs: add eval results to README', ago: '1 week ago', color: '#C3A6FF' },
  { repo: 'triage', message: 'test: log every routing decision', ago: '1 week ago', color: '#5EEAD4' },
]
