import { useCallback, useEffect, useRef, useState } from 'react'
import { askKaran } from '../data/askKaran'
import { answerFor } from '../utils/answerFor'
import { afterDelay, keepsAsHistory } from '../utils/askRules'
import { streamAsk, type AskDone, type AskPair } from '../utils/askStream'

/** Only the latest exchanges stay on screen. */
const KEEP = 2
/** Real answers sent back as context for follow-ups ("tell me more"). */
const HISTORY = 2

export type ExchangeStatus = 'waiting' | 'streaming' | 'done' | 'stopped' | 'offline' | 'limited'

export interface Exchange {
  id: number
  question: string
  status: ExchangeStatus
  text: string
  done?: AskDone
}

const { meta, thinkingBubble, stillThinkingBubble, terminal } = askKaran

/** Live-region text for a finished answer. A trailing space alternates so the same text twice still counts as a change. */
function spoken(ex: Exchange): string {
  const prefix = ex.status === 'offline' ? meta.offlineSpoken : terminal.botPrompt
  return `${prefix}${ex.text}${ex.id % 2 ? ' ' : ''}`
}

/**
 * Ask Karan's state: one exchange per question, streamed from /api/ask.
 * One AbortController per question, aborted on Stop, a new question,
 * unmount or leaving the page. Errors fall back to the offline answers.
 */
export function useAskKaran(say: (text: string | null) => void) {
  const [exchanges, setExchanges] = useState<Exchange[]>([])
  const [busy, setBusy] = useState(false)
  // Full answer for screen readers, set once when it finishes.
  const [announcement, setAnnouncement] = useState('')
  const nextId = useRef(0)
  const controller = useRef<AbortController | null>(null)
  const stoppedByUser = useRef(false)
  const history = useRef<AskPair[]>([])

  const update = useCallback((id: number, change: (ex: Exchange) => Exchange) => {
    setExchanges((list) => list.map((ex) => (ex.id === id ? change(ex) : ex)))
  }, [])

  const finish = useCallback(
    (ex: Exchange) => {
      update(ex.id, () => ex)
      setAnnouncement(spoken(ex))
      setBusy(false)
      say(null)
    },
    [say, update],
  )

  const ask = useCallback(
    async (raw: string) => {
      const question = raw.trim()
      if (!question) return
      controller.current?.abort()
      const ac = new AbortController()
      controller.current = ac
      stoppedByUser.current = false

      const id = nextId.current++
      let ex: Exchange = { id, question, status: 'waiting', text: '' }
      setExchanges((list) => [...list, ex].slice(-KEEP))
      setBusy(true)
      setAnnouncement('')
      say(thinkingBubble)
      // No words after ~5 s: "Let me think…" becomes "Still thinking…". Front end only.
      const cancelStillThinking = afterDelay(() => {
        if (controller.current === ac && ex.status === 'waiting') say(stillThinkingBubble)
      })

      const result = await streamAsk({
        question,
        history: history.current,
        signal: ac.signal,
        // Sources arrive in the meta event but are not shown to visitors.
        onMeta: () => {},
        onDelta: (text) => {
          if (ex.status === 'waiting') {
            cancelStillThinking()
            say(null)
          }
          ex = { ...ex, status: 'streaming', text: ex.text + text }
          update(id, () => ex)
        },
      })
      cancelStillThinking()

      if (result.kind === 'aborted') {
        // A new question or unmount replaced this one; only Stop keeps it on screen.
        if (stoppedByUser.current) finish({ ...ex, status: 'stopped' })
        return
      }
      if (controller.current === ac) controller.current = null

      if (result.kind === 'done') {
        const final: Exchange = { ...ex, status: 'done', done: result.done }
        if (keepsAsHistory(result.done)) {
          history.current = [...history.current, { question, answer: final.text }].slice(-HISTORY)
        }
        finish(final)
      } else if (result.kind === 'limited') {
        finish({ ...ex, status: 'limited', text: result.message })
      } else {
        // Error, timeout or no backend: a partial live answer is replaced, never left half-finished.
        const offline = answerFor(question)
        finish({ ...ex, status: 'offline', text: offline.text })
      }
    },
    [finish, say, update],
  )

  const stop = useCallback(() => {
    stoppedByUser.current = true
    controller.current?.abort()
    controller.current = null
  }, [])

  // Leaving the page or unmounting mid-answer cancels the request and clears the bubble.
  useEffect(() => {
    const leave = () => controller.current?.abort()
    window.addEventListener('pagehide', leave)
    return () => {
      window.removeEventListener('pagehide', leave)
      leave()
      say(null)
    }
  }, [say])

  return { exchanges, busy, announcement, ask, stop }
}
