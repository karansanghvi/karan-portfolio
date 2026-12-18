import { askKaran } from '../../data/askKaran'
import type { Exchange } from '../../hooks/useAskKaran'
import { showsSourcesAndRouting } from '../../utils/askRules'
import AskRouting from './AskRouting'
import AskSources from './AskSources'

const { terminal, meta } = askKaran

/**
 * One answer: text as it streams (with a caret), then what's under it:
 * sources and routing for a live answer, a label for offline or stopped.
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
      {/* Declined answers (refusals, "not in my notes") get no sources or routing line. */}
      {ex.status === 'done' && ex.done && showsSourcesAndRouting(ex.done) && (
        // Source links are interactive: on phones the parked character keeps clear of them.
        <div data-mascot-avoid>
          <AskSources sources={ex.sources} />
          <AskRouting done={ex.done} />
        </div>
      )}
      {ex.status === 'offline' && (
        <div className="ask__meta">
          {meta.offline}
          {ex.offlineSource ? `${meta.offlineFromPrefix}${ex.offlineSource}` : ''}
        </div>
      )}
      {ex.status === 'stopped' && <div className="ask__meta">{meta.stopped}</div>}
    </>
  )
}

export default AskAnswer
