import { askKaran } from '../../data/askKaran'
import type { AskDone } from '../../utils/askStream'
import { formatCost } from '../../utils/formatCost'

/**
 * "routed via Triage → groq-small · $0.000044 · saved 50%", with missing parts
 * left out. "saved" only appears when routing actually saved money (it rounds
 * to at least 1%). Nothing for the free fallback.
 */
function AskRouting({ done }: { done: AskDone }) {
  if (done.fallback || !done.model) return null
  const { routedPrefix, savedPrefix } = askKaran.meta
  const parts = [`${routedPrefix}${done.model}`]
  if (done.cost !== null) parts.push(`$${formatCost(done.cost)}`)
  const savedPct = done.saved && done.strongCost ? Math.round((100 * done.saved) / done.strongCost) : 0
  if (savedPct > 0) parts.push(`${savedPrefix}${savedPct}%`)
  return <div className="ask__meta">{parts.join(' · ')}</div>
}

export default AskRouting
