/**
 * Client for POST /api/ask: sends the question, reads our SSE stream
 * (meta → delta… → done, or error) with fetch and a stream reader
 * (EventSource can't POST), and reports one outcome.
 *
 * Never throws: every failure becomes `offline`, so the terminal can show an
 * offline answer. Plain TypeScript with no runtime imports, so Node can run
 * its tests directly.
 */

export interface AskSource {
  label: string
  url?: string
}

export interface AskDone {
  model: string | null
  tier: string | null
  cost: number | null
  strongCost: number | null
  saved: number | null
  /** True for the free "not in my notes" answer (no Triage call). */
  fallback?: boolean
  /** True when the answer is a refusal or "not in my notes": no sources or routing line. */
  declined?: boolean
}

export interface AskPair {
  question: string
  answer: string
}

export type AskResult =
  | { kind: 'done'; done: AskDone }
  /** A limit was hit; `message` is the server's friendly text. */
  | { kind: 'limited'; message: string }
  /** Error event, network failure, timeout, no function (npm run dev), bad response. */
  | { kind: 'offline' }
  /** Our own AbortController fired (Stop, new question, leaving the page). */
  | { kind: 'aborted' }

export interface StreamAskOptions {
  question: string
  history: AskPair[]
  signal: AbortSignal
  onMeta: (sources: AskSource[]) => void
  onDelta: (text: string) => void
  endpoint?: string
  fetchFn?: typeof fetch
}

type ParsedEvent = { event: string; data: unknown }

/** Splits complete SSE blocks off `buffer`; returns the events and what's left over. */
export function takeEvents(buffer: string): { events: ParsedEvent[]; rest: string } {
  const events: ParsedEvent[] = []
  const normalized = buffer.replace(/\r\n/g, '\n')
  const blocks = normalized.split('\n\n')
  const rest = blocks.pop() ?? ''
  for (const block of blocks) {
    let event = 'message'
    const data: string[] = []
    for (const line of block.split('\n')) {
      if (line.startsWith('event:')) event = line.slice(6).trim()
      else if (line.startsWith('data:')) data.push(line.slice(5).trimStart())
    }
    if (data.length === 0) continue
    try {
      events.push({ event, data: JSON.parse(data.join('\n')) })
    } catch {
      // A malformed block is skipped; a missing `done` makes the answer offline.
    }
  }
  return { events, rest }
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)
const str = (v: unknown) => (typeof v === 'string' ? v : null)

function toSources(data: unknown): AskSource[] {
  if (!isRecord(data) || !Array.isArray(data.sources)) return []
  return data.sources.flatMap((s): AskSource[] => {
    if (!isRecord(s) || typeof s.label !== 'string') return []
    return typeof s.url === 'string' ? [{ label: s.label, url: s.url }] : [{ label: s.label }]
  })
}

function toDone(data: unknown): AskDone {
  const d = isRecord(data) ? data : {}
  return {
    model: str(d.model),
    tier: str(d.tier),
    cost: num(d.cost),
    strongCost: num(d.strongCost),
    saved: num(d.saved),
    ...(d.fallback === true ? { fallback: true } : {}),
    ...(d.declined === true ? { declined: true } : {}),
  }
}

export async function streamAsk(options: StreamAskOptions): Promise<AskResult> {
  const { signal, onMeta, onDelta } = options
  const fetchFn = options.fetchFn ?? fetch
  try {
    const res = await fetchFn(options.endpoint ?? '/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      body: JSON.stringify({ question: options.question, history: options.history }),
      signal,
    })

    if (res.status === 429) {
      const body = (await res.json().catch(() => null)) as unknown
      const message = isRecord(body) ? str(body.error) : null
      return message ? { kind: 'limited', message } : { kind: 'offline' }
    }
    if (!res.ok || !res.body || !res.headers.get('content-type')?.includes('text/event-stream')) {
      await res.body?.cancel().catch(() => {})
      return { kind: 'offline' }
    }

    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    try {
      while (true) {
        const { value, done } = await reader.read()
        buffer += done ? decoder.decode() : decoder.decode(value, { stream: true })
        const { events, rest } = takeEvents(done ? `${buffer}\n\n` : buffer)
        buffer = rest
        for (const e of events) {
          if (e.event === 'meta') onMeta(toSources(e.data))
          else if (e.event === 'delta' && isRecord(e.data) && typeof e.data.text === 'string') onDelta(e.data.text)
          else if (e.event === 'done') return { kind: 'done', done: toDone(e.data) }
          else if (e.event === 'error') return { kind: 'offline' }
        }
        if (done) return { kind: 'offline' } // stream ended without done
      }
    } finally {
      reader.cancel().catch(() => {})
    }
  } catch {
    return signal.aborted ? { kind: 'aborted' } : { kind: 'offline' }
  }
}
