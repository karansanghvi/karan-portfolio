import { askKaran } from '../../data/askKaran'
import type { AskDone } from '../../utils/askStream'
import { savedPercent } from '../../utils/askRules'

const { routedPrefix, triageLabel, triageUrl, triageAriaLabel, routedArrow, savedPrefix } = askKaran.meta

/**
 * "routed via Triage → groq-small · saved 50%", with "Triage" linking to
 * gettriage.dev. No cost: on free tiers it is only an estimate (the server
 * still logs it). "saved" only appears when routing actually saved money.
 * Nothing for the free fallback.
 */
function AskRouting({ done }: { done: AskDone }) {
  if (done.fallback || !done.model) return null
  const saved = savedPercent(done)
  return (
    // The link is interactive: on phones the parked character keeps clear of it.
    <div className="ask__meta" data-mascot-avoid>
      {routedPrefix}
      <a className="ask__routing-link" href={triageUrl} target="_blank" rel="noopener noreferrer" aria-label={triageAriaLabel}>
        {triageLabel}
      </a>
      {routedArrow}
      {done.model}
      {saved !== null && `${savedPrefix}${saved}%`}
    </div>
  )
}

export default AskRouting
