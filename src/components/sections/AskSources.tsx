import { askKaran } from '../../data/askKaran'
import type { AskSource } from '../../utils/askStream'

/** At most this many source tags under an answer. */
const MAX_SOURCES = 3

/** Source tags under a live answer: links when the note has a URL (repo, site or section). */
function AskSources({ sources }: { sources: AskSource[] }) {
  const shown = sources.slice(0, MAX_SOURCES)
  if (shown.length === 0) return null
  return (
    <ul className="ask__sources" aria-label={askKaran.meta.sourcesLabel}>
      {shown.map((s) => (
        <li key={s.label}>
          {s.url ? (
            <a
              className="ask__source"
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${s.label}${askKaran.meta.newTabSuffix}`}
            >
              {s.label} <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <span className="ask__source">{s.label}</span>
          )}
        </li>
      ))}
    </ul>
  )
}

export default AskSources
