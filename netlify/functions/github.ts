/**
 * GET /api/github: the site's live GitHub activity, as LiveGithubData.
 *
 * One GraphQL request for the contribution calendar plus the user's most
 * recently pushed public repos (forks excluded) and their latest commits.
 * The Events API isn't used: its PushEvent payload no longer lists commits.
 *
 * GITHUB_TOKEN comes from Netlify's environment variables (Functions scope).
 * It is only sent to api.github.com, never logged or returned. The function
 * takes no input, so it can't be used to query anything else.
 *
 * Cached at Netlify's CDN for 10 minutes, then served stale for up to a day
 * while it refreshes in the background; errors for 1 minute.
 */
import { githubUser } from '../../src/data/github'
import type { LiveGithubCommit, LiveGithubData } from '../../src/data/types'

const WEEKS = 17
const MAX_COMMITS = 8
const REPOS = 10
const COMMITS_PER_REPO = 10
const TIMEOUT_MS = 8000

const CACHE_OK = 'public, durable, s-maxage=600, stale-while-revalidate=86400'
const CACHE_ERROR = 'public, durable, s-maxage=60'

const LEVELS: Record<string, number> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
}

const QUERY = `
query ($login: String!, $from: DateTime!, $to: DateTime!, $repos: Int!, $perRepo: Int!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        weeks { contributionDays { contributionLevel weekday } }
      }
    }
    repositories(
      first: $repos
      privacy: PUBLIC
      isFork: false
      ownerAffiliations: OWNER
      orderBy: { field: PUSHED_AT, direction: DESC }
    ) {
      nodes {
        name
        pushedAt
        defaultBranchRef {
          target {
            ... on Commit {
              history(first: $perRepo) {
                nodes {
                  messageHeadline
                  url
                  committedDate
                  parents { totalCount }
                  author { user { login } }
                }
              }
            }
          }
        }
      }
    }
  }
}`

interface GqlCommit {
  messageHeadline: string
  url: string
  committedDate: string
  parents: { totalCount: number }
  author: { user: { login: string } | null } | null
}

interface GqlRepo {
  name: string
  pushedAt: string | null
  defaultBranchRef: { target: { history?: { nodes: GqlCommit[] } } | null } | null
}

interface GqlResponse {
  data?: {
    user: {
      contributionsCollection: {
        contributionCalendar: { weeks: { contributionDays: { contributionLevel: string; weekday: number }[] }[] }
      }
      repositories: { nodes: GqlRepo[] }
    } | null
  }
  errors?: unknown[]
}

class GitHubError extends Error {}

function json(body: unknown, status: number, cdnCache: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      // Browsers always revalidate; Netlify's CDN does the caching.
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'Netlify-CDN-Cache-Control': cdnCache,
    },
  })
}

/** Last WEEKS weeks, Sunday → Saturday each; -1 where a day is missing (future). */
function toLevels(weeks: { contributionDays: { contributionLevel: string; weekday: number }[] }[]): number[] {
  const levels: number[] = []
  for (const week of weeks.slice(-WEEKS)) {
    const days = new Array<number>(7).fill(-1)
    for (const d of week.contributionDays) days[d.weekday] = LEVELS[d.contributionLevel] ?? 0
    levels.push(...days)
  }
  return levels
}

/** The user's own non-merge commits across repos, newest first. */
function toCommits(repos: GqlRepo[]): LiveGithubCommit[] {
  const login = githubUser.toLowerCase()
  const commits: LiveGithubCommit[] = []
  for (const repo of repos) {
    for (const c of repo.defaultBranchRef?.target?.history?.nodes ?? []) {
      if (c.parents.totalCount > 1) continue // merge commit
      if (c.author?.user?.login.toLowerCase() !== login) continue
      commits.push({ repo: repo.name, message: c.messageHeadline, url: c.url, committedAt: c.committedDate })
    }
  }
  return commits.sort((a, b) => b.committedAt.localeCompare(a.committedAt)).slice(0, MAX_COMMITS)
}

export async function fetchLiveGithub(token: string, now = new Date()): Promise<LiveGithubData> {
  // A week of margin, so the oldest of the WEEKS calendar weeks is complete.
  const from = new Date(now.getTime() - (WEEKS + 1) * 7 * 86_400_000)
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'portfolio-live-github',
    },
    body: JSON.stringify({
      query: QUERY,
      variables: { login: githubUser, from: from.toISOString(), to: now.toISOString(), repos: REPOS, perRepo: COMMITS_PER_REPO },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!res.ok) throw new GitHubError(`GitHub API responded ${res.status}`)
  const body = (await res.json()) as GqlResponse
  const user = body.data?.user
  if (body.errors?.length || !user) throw new GitHubError('GitHub API returned errors')

  const repos = user.repositories.nodes
  const pushed = repos.find((r) => r.pushedAt)
  return {
    lastPush: pushed?.pushedAt ? { repo: pushed.name, pushedAt: pushed.pushedAt } : null,
    commits: toCommits(repos),
    contributions: toLevels(user.contributionsCollection.contributionCalendar.weeks),
  }
}

export default async (req: Request): Promise<Response> => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } })
  }
  const token = process.env.GITHUB_TOKEN
  if (!token) {
    console.error('github function: GITHUB_TOKEN is not set')
    return json({ error: 'GITHUB_TOKEN not set' }, 500, CACHE_ERROR)
  }
  try {
    return json(await fetchLiveGithub(token), 200, CACHE_OK)
  } catch (error) {
    // Only our own message (status code) or the error type; never the token.
    const reason = error instanceof GitHubError ? error.message : error instanceof Error ? error.name : 'unknown error'
    console.error(`github function: ${reason}`)
    return json({ error: 'Could not load GitHub activity' }, 502, CACHE_ERROR)
  }
}

export const config = { path: '/api/github' }
