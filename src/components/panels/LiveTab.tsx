import { contributionLevels, liveCommits, liveGithubLabels, previewContributions } from '../../data/liveGithub'

/*
 * PREVIEW: the grid and commits are sample data from liveGithub.ts, not real
 * GitHub activity. A later phase replaces them with the GitHub API (through a
 * Vercel serverless function); the PREVIEW badge stays until then.
 */
const CONTRIBUTIONS = previewContributions()

/** External link to the GitHub profile, opening in a new tab. */
function ProfileLink({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <a className={className} href={liveGithubLabels.profileUrl} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="visually-hidden"> {liveGithubLabels.opensInNewTab}</span>
    </a>
  )
}

/** Contribution grid (with legend) and recent commits. */
function LiveTab() {
  return (
    <>
      <div className="git__live">
        <div className="git__contrib-head">
          {liveGithubLabels.contributionsLabel}
          <span className="git__badge">{liveGithubLabels.previewBadge}</span>
        </div>
        <div className="git__grid" aria-hidden="true">
          {CONTRIBUTIONS.map((level, k) => (
            <span key={k} className="git__cell" style={{ background: contributionLevels[level] }} />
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
      <ul className="git__list">
        {liveCommits.map((c) => (
          <li key={`${c.repo}-${c.message}`}>
            <ProfileLink className="panel-row git__commit">
              <span className="git__repo" style={{ color: c.color, borderColor: c.color }}>
                {c.repo}
              </span>
              <span className="git__text">
                <span className="git__message">{c.message}</span>
                <span className="git__ago">{c.ago}</span>
              </span>
            </ProfileLink>
          </li>
        ))}
      </ul>
      <div className="git__view-all">
        <ProfileLink className="git__view-all-link">{liveGithubLabels.viewAll}</ProfileLink>
      </div>
    </>
  )
}

export default LiveTab
