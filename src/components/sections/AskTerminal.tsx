import { useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { askKaran } from '../../data/askKaran'
import { answerFor } from '../../utils/answerFor'
import { useMascotBubble } from '../mascot/mascotBubble'
import { ASK_INPUT_ID } from './askIds'
import ComingSoonBadge from './ComingSoonBadge'
import TypedAnswer from './TypedAnswer'
import './AskTerminal.css'

const { terminal, presets, thinkingBubble } = askKaran

/** Only the latest exchanges stay on screen. */
const KEEP = 2

interface Exchange {
  id: number
  question: string
  answer: string
  meta: string
}

/** Live-region text for a finished answer. A trailing space alternates so the same answer twice still counts as a change. */
function spoken(ex: Exchange): string {
  return `${terminal.botPrompt}${ex.answer}${ex.id % 2 ? '\u00a0' : ''}`
}

/**
 * The Ask Karan terminal: scripted answers (no backend yet) that type out,
 * preset chips and a free-text input. While an answer types, mini-Karan says
 * "Let me think…".
 */
function AskTerminal() {
  const [exchanges, setExchanges] = useState<Exchange[]>([])
  const [typingId, setTypingId] = useState<number | null>(null)
  const [draft, setDraft] = useState('')
  // Full answer for screen readers, set once when it finishes.
  const [announcement, setAnnouncement] = useState('')
  const nextId = useRef(0)
  const reduced = useReducedMotion()
  const { say } = useMascotBubble()

  // Leaving the page mid-answer must not leave the bubble stuck.
  useEffect(() => () => say(null), [say])

  const ask = (raw: string) => {
    const question = raw.trim()
    if (!question) return
    const { text, meta } = answerFor(question)
    const ex: Exchange = { id: nextId.current++, question, answer: text, meta }
    setExchanges((list) => [...list, ex].slice(-KEEP))
    setDraft('')
    if (reduced) {
      setTypingId(null)
      say(null)
      setAnnouncement(spoken(ex))
    } else {
      setTypingId(ex.id)
      setAnnouncement('')
      say(thinkingBubble)
    }
  }

  const finish = useCallback(
    (ex: Exchange) => {
      setTypingId(null)
      say(null)
      setAnnouncement(spoken(ex))
    },
    [say],
  )

  const submit = (e: FormEvent) => {
    e.preventDefault()
    ask(draft)
  }

  return (
    <div className="ask__terminal">
      <div className="ask__header">
        <span className="ask__light ask__light--red" aria-hidden="true" />
        <span className="ask__light ask__light--amber" aria-hidden="true" />
        <span className="ask__light ask__light--green" aria-hidden="true" />
        <span className="ask__title">{terminal.title}</span>
        <ComingSoonBadge />
      </div>

      <div className="ask__log">
        <div className="ask__banner">{terminal.banner}</div>
        {exchanges.length === 0 && <div className="ask__hint">{terminal.emptyHint}</div>}
        {exchanges.map((ex) => {
          const typing = ex.id === typingId
          return (
            <div key={ex.id}>
              <div className="ask__question">
                <span className="ask__you">{terminal.userPrompt}</span>
                {ex.question}
              </div>
              {/* Hidden from screen readers while it types; the live region reads it once at the end. */}
              <div className="ask__answer" aria-hidden={typing || undefined}>
                <span className="ask__bot">{terminal.botPrompt}</span>
                {typing ? <TypedAnswer text={ex.answer} onDone={() => finish(ex)} /> : ex.answer}
              </div>
              {!typing && <div className="ask__meta">{ex.meta}</div>}
            </div>
          )
        })}
      </div>
      <div className="visually-hidden" aria-live="polite">
        {announcement}
      </div>

      <div className="ask__presets" data-mascot-avoid>
        {presets.map((q) => (
          <button key={q} type="button" className="ask__chip" onClick={() => ask(q)}>
            {q}
          </button>
        ))}
      </div>

      <form className="ask__form" onSubmit={submit} data-mascot-avoid>
        <label htmlFor={ASK_INPUT_ID} className="ask__prompt" aria-hidden="true">
          {terminal.inputPrompt}
        </label>
        <input
          id={ASK_INPUT_ID}
          className="ask__input"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={terminal.placeholder}
          aria-label={terminal.inputAriaLabel}
          autoComplete="off"
        />
        <button type="submit" className="btn btn--primary ask__send">
          {terminal.sendLabel}
        </button>
      </form>
    </div>
  )
}

export default AskTerminal
