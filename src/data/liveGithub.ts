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
  /** Screen-reader note on links that open a new tab. */
  opensInNewTab: '(opens in a new tab)',
}

/** Contribution-grid colors, from no activity to most. */
export const contributionLevels: HexColor[] = [
  '#161D27',
  '#0E4A45',
  '#13786D',
  '#2BB5A4',
  '#5EEAD4',
]

/**
 * PREVIEW: a made-up contribution grid (17 weeks × 7 days, oldest week first),
 * as indices into `contributionLevels`. Seeded, so it looks the same on every
 * visit; busier toward recent weeks. The design's generator, kept as is.
 */
export function previewContributions(weeks = 17, days = 7): number[] {
  let seed = 7
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280
    return seed / 233280
  }
  const levels: number[] = []
  for (let w = 0; w < weeks; w++) {
    for (let d = 0; d < days; d++) {
      const r = rnd() * (0.55 + w / 34)
      levels.push(r < 0.28 ? 0 : r < 0.48 ? 1 : r < 0.68 ? 2 : r < 0.85 ? 3 : 4)
    }
  }
  return levels
}

/** PREVIEW: sample commits (see the note at the top of this file). */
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
