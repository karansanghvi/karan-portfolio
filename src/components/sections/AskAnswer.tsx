import { askKaran } from '../../data/askKaran'
import type { Exchange } from '../../hooks/useAskKaran'
import { showsRouting } from '../../utils/askRules'
import AskRouting from './AskRouting'

const { terminal, meta } = askKaran

/**
 * One answer: text as it streams (with a caret), then what's under it:
 * the routing line for a live answer, a label for offline or stopped.
 * Sources are not shown to visitors (the server still logs them).
 * Hidden from screen readers while it streams; the terminal's live region
 * reads the finished answer once.
 */
function AskAnswer({ ex }: { ex: Exchange }) {
  const live = ex.status === 'waiting' || ex.status === 'streaming'
  return (
    <>
      <div className="ask__answer" aria-hidden={live || undefined}>
        <span className="ask__bot">{terminal.botPrompt}</span>
        {ex.text}
        {live && <span className="ask__cursor" />}
      </div>
      {/* Declined answers (refusals, "not in my notes") get no routing line. */}
      {ex.status === 'done' && ex.done && showsRouting(ex.done) && <AskRouting done={ex.done} />}
      {ex.status === 'offline' && <div className="ask__meta">{meta.offline}</div>}
      {ex.status === 'stopped' && <div className="ask__meta">{meta.stopped}</div>}
    </>
  )
}

export default AskAnswer
