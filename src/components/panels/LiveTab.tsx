import type { ReactNode } from 'react'
import { contributionLevels, defaultRepoColor, liveGithubLabels } from '../../data/liveGithub'
import { projects } from '../../data/projects'
import type { LiveGithubData } from '../../data/types'
import { useLiveGithub } from '../../hooks/useLiveGithub'
import { timeAgoLong } from '../../utils/timeAgo'

/** Repo tags reuse a project's color when the repo name matches its id. */
function repoColor(repo: string) {
  return projects.find((p) => p.id === repo.toLowerCase())?.color ?? defaultRepoColor
}

/** External link opening in a new tab. */
function ExternalLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="visually-hidden"> {liveGithubLabels.opensInNewTab}</span>
    </a>
  )
}

function Activity({ data }: { data: LiveGithubData }) {
  return (
    <>
      <div className="git__live">
        <div className="git__contrib-head">{liveGithubLabels.contributionsLabel}</div>
        <div className="git__grid" aria-hidden="true">
          {data.contributions.map((level, k) => (
            <span
              key={k}
              className="git__cell"
              style={{ background: level < 0 ? 'transparent' : contributionLevels[level] }}
            />
          ))}
        </div>
        <div className="git__legend" aria-hidden="true">
          {liveGithubLabels.legendLess}
          {contributionLevels.map((c) => (
            <span key={c} className="git__legend-cell" style={{ background: c }} />
          ))}
          {liveGithubLabels.legendMore}
        </div>
        <h3 className="git__heading">{liveGithubLabels.recentCommitsHeading}</h3>
      </div>
      {data.commits.length === 0 ? (
        <p className="git__state">{liveGithubLabels.noCommits}</p>
      ) : (
        <ul className="git__list">
          {data.commits.map((c) => {
            const color = repoColor(c.repo)
            return (
              <li key={c.url}>
                <ExternalLink href={c.url} className="panel-row git__commit">
                  <span className="git__repo" style={{ color, borderColor: color }}>
                    {c.repo}
                  </span>
                  <span className="git__text">
                    <span className="git__message">{c.message}</span>
                    <span className="git__ago">{timeAgoLong(c.committedAt)}</span>
                  </span>
                </ExternalLink>
              </li>
            )
          })}
        </ul>
      )}
      <div className="git__view-all">
        <ExternalLink href={liveGithubLabels.profileUrl} className="git__view-all-link">
          {liveGithubLabels.viewAll}
        </ExternalLink>
      </div>
    </>
  )
}

/** Live GitHub activity from /api/github: contribution grid and recent commits. */
function LiveTab() {
  const live = useLiveGithub()

  if (live.status === 'ready') return <Activity data={live.data} />

  return (
    <p className="git__state" role="status">
      {live.status === 'error' ? (
        <>
          {liveGithubLabels.error}{' '}
          <ExternalLink href={liveGithubLabels.profileUrl} className="git__state-link">
            {liveGithubLabels.errorLink}
          </ExternalLink>
        </>
      ) : (
        liveGithubLabels.loading
      )}
    </p>
  )
}

export default LiveTab
