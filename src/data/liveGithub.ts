import { githubProfileLabel, githubProfileUrl } from './github'
import type { HexColor } from './types'

/*
 * Labels for the live GitHub activity: Source control → Live tab and the
 * status bar's "last push". The data itself comes from /api/github, a
 * Netlify Function (netlify/functions/github.ts) that calls the GitHub API.
 */

/** Same-origin endpoint served by the Netlify Function. */
export const liveGithubEndpoint = '/api/github'

export const liveGithubLabels = {
  profileUrl: githubProfileUrl,
  profileLabel: githubProfileLabel,
  /** Status-bar text; `{repo}` and `{ago}` are filled in. */
  lastPush: 'last push: {repo} · {ago}',
  tab: '● Live',
  tablistAriaLabel: 'Source control views',
  contributionsLabel: 'contributions · last 4 months',
  legendLess: 'less',
  legendMore: 'more',
  recentCommitsHeading: 'RECENT COMMITS',
  noCommits: 'No recent public commits.',
  loading: 'loading activity…',
  /** Shown when /api/github fails; `errorLink` links to the profile. */
  error: "Couldn't load activity ·",
  errorLink: 'View on GitHub ↗',
  viewAll: 'View all on GitHub ↗',
  /** Screen-reader note on links that open a new tab. */
  opensInNewTab: '(opens in a new tab)',
}

/** Relative times: long for commits ("2 hours ago"), short for the status bar ("2h ago"). */
export const timeAgoLabels = {
  locale: 'en',
  justNow: 'just now',
  /** Short form: number + unit + suffix, e.g. "2h ago". */
  shortSuffix: ' ago',
  shortUnits: { minute: 'm', hour: 'h', day: 'd', week: 'w', month: 'mo', year: 'y' },
}

/** Contribution-grid colors, from no activity to most. */
export const contributionLevels: HexColor[] = [
  '#161D27',
  '#0E4A45',
  '#13786D',
  '#2BB5A4',
  '#5EEAD4',
]

/** Repo-name color when it doesn't match a project id. */
export const defaultRepoColor: HexColor = '#5EEAD4'
