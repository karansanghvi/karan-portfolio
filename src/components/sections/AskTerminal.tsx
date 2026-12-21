import { useState, type FormEvent } from 'react'
import { askKaran } from '../../data/askKaran'
import { useAskKaran } from '../../hooks/useAskKaran'
import { useMascotBubble } from '../mascot/mascotBubble'
import AskAnswer from './AskAnswer'
import { ASK_INPUT_ID } from './askIds'
import './AskTerminal.css'

const { terminal, presets } = askKaran

/**
 * The Ask Karan terminal: live answers from /api/ask, streamed as they
 * arrive, with offline answers when the assistant is unreachable. Preset
 * chips use the same path. While waiting for the first words, mini-Karan
 * says "Let me think…", then "Still thinking…" after about 5 s.
 */
function AskTerminal() {
  const { say } = useMascotBubble()
  const { exchanges, busy, announcement, ask, stop } = useAskKaran(say)
  const [draft, setDraft] = useState('')

  const send = (question: string) => {
    if (busy || !question.trim()) return
    setDraft('')
    void ask(question)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    send(draft)
  }

  return (
    <div className="ask__terminal">
      <div className="ask__header">
        <span className="ask__light ask__light--red" aria-hidden="true" />
        <span className="ask__light ask__light--amber" aria-hidden="true" />
        <span className="ask__light ask__light--green" aria-hidden="true" />
        <span className="ask__title">{terminal.title}</span>
      </div>

      <div className="ask__log">
        <div className="ask__banner">{terminal.banner}</div>
        {exchanges.length === 0 && <div className="ask__hint">{terminal.emptyHint}</div>}
        {exchanges.map((ex) => (
          <div key={ex.id}>
            <div className="ask__question">
              <span className="ask__you">{terminal.userPrompt}</span>
              {ex.question}
            </div>
            <AskAnswer ex={ex} />
          </div>
        ))}
      </div>
      <div className="visually-hidden" aria-live="polite">
        {announcement}
      </div>

      <div className="ask__presets" data-mascot-avoid>
        {presets.map((q) => (
          <button key={q} type="button" className="ask__chip" aria-disabled={busy || undefined} onClick={() => send(q)}>
            {q}
          </button>
        ))}
      </div>

      <form className="ask__form" onSubmit={submit} data-mascot-avoid>
        <label htmlFor={ASK_INPUT_ID} className="ask__prompt" aria-hidden="true">
          {terminal.inputPrompt}
        </label>
        {/* readOnly + aria-disabled rather than disabled while streaming, so keyboard focus stays put. */}
        <input
          id={ASK_INPUT_ID}
          className="ask__input"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={terminal.placeholder}
          aria-label={terminal.inputAriaLabel}
          aria-disabled={busy || undefined}
          readOnly={busy}
          maxLength={500}
          autoComplete="off"
        />
        {busy ? (
          <button type="button" className="btn btn--secondary ask__send" onClick={stop} aria-label={terminal.stopAriaLabel}>
            {terminal.stopLabel}
          </button>
        ) : (
          <button type="submit" className="btn btn--primary ask__send">
            {terminal.sendLabel}
          </button>
        )}
      </form>
      <p className="ask__note">{terminal.logNote}</p>
    </div>
  )
}

export default AskTerminal
