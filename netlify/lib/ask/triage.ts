/**
 * Streams a chat completion from Triage (OpenAI-compatible SSE ending with
 * `data: [DONE]`). The first chunk carries `triage: { model, tier, reason }`,
 * the last `triage: { cost, strong_cost, saved }`. Every chunk also has the
 * OpenAI-style top-level `model`, used when `triage.model` is missing.
 */
import { MAX_TOKENS, TEMPERATURE, TRIAGE_MODEL, TRIAGE_URL } from './config.ts'
import type { ChatMessage } from './prompt.ts'

export type TriageEvent =
  | { type: 'route'; model: string | null; tier: string | null }
  | { type: 'text'; text: string }
  | { type: 'usage'; cost: number | null; strongCost: number | null; saved: number | null }

/** Our own messages only (status codes), never Triage's response text. */
export class TriageError extends Error {}

type TriageChunk = {
  model?: string
  choices?: { delta?: { content?: string | null } }[]
  triage?: { model?: string; tier?: string; cost?: number; strong_cost?: number; saved?: number }
  error?: unknown
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)
const str = (v: unknown) => (typeof v === 'string' ? v : null)

export async function* streamTriage(options: {
  fetch: typeof fetch
  apiKey: string
  messages: ChatMessage[]
  signal: AbortSignal
  /** Called as soon as Triage sends response headers (it only does once it has routed and has a first token). */
  onResponse?: (status: number) => void
}): AsyncGenerator<TriageEvent> {
  const res = await options.fetch(TRIAGE_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${options.apiKey}`,
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify({
      model: TRIAGE_MODEL,
      messages: options.messages,
      stream: true,
      temperature: TEMPERATURE,
      max_tokens: MAX_TOKENS,
    }),
    signal: options.signal,
  })
  options.onResponse?.(res.status)
  if (!res.ok || !res.body) {
    await res.body?.cancel()
    throw new TriageError(`Triage responded ${res.status}`)
  }

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer = ''
  let routed = false
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      buffer += value
      let newline: number
      while ((newline = buffer.indexOf('\n')) !== -1) {
        const line = buffer.slice(0, newline).trim()
        buffer = buffer.slice(newline + 1)
        if (!line.startsWith('data:')) continue
        const payload = line.slice(5).trim()
        if (payload === '[DONE]') return
        let chunk: TriageChunk
        try {
          chunk = JSON.parse(payload) as TriageChunk
        } catch {
          throw new TriageError('Triage sent malformed data')
        }
        if (chunk.error) throw new TriageError('Triage sent an error event')
        const t = chunk.triage
        if (!routed && (t?.model !== undefined || t?.tier !== undefined || chunk.model !== undefined)) {
          routed = true
          yield { type: 'route', model: str(t?.model) ?? str(chunk.model), tier: str(t?.tier) }
        }
        const text = chunk.choices?.[0]?.delta?.content
        if (text) yield { type: 'text', text }
        if (t && (t.cost !== undefined || t.saved !== undefined)) {
          yield { type: 'usage', cost: num(t.cost), strongCost: num(t.strong_cost), saved: num(t.saved) }
        }
      }
    }
    throw new TriageError('Triage stream ended without [DONE]')
  } finally {
    await reader.cancel().catch(() => {})
  }
}
