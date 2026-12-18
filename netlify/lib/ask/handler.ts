/**
 * POST /api/ask: answers a question about Karan from the knowledge base,
 * streamed as our own SSE events (meta → delta… → done, or error).
 *
 * Order: method → origin → body → visitor limit → retrieval → (below the
 * score floor: free fallback, no Triage call) → daily limit → Triage.
 * Rejections before the stream starts are small JSON responses.
 * Dependencies are injected so tests run without network or Blobs.
 */
import { createHmac, randomUUID } from 'node:crypto'
import type { Chunk, Retriever, ScoredChunk } from '../rag/types.ts'
import {
  BODY_MAX_BYTES,
  DAILY_LIMIT,
  FIRST_TEXT_TIMEOUT_MS,
  HISTORY_ANSWER_MAX_CHARS,
  HISTORY_MAX_PAIRS,
  LOG_QUESTION_MAX_CHARS,
  MESSAGES,
  QUESTION_MAX_CHARS,
  RETRIEVE_K,
  SITE_HOST,
  TOTAL_TIMEOUT_MS,
  VISITOR_LIMIT_PER_HOUR,
} from './config.ts'
import { DeclineFilter } from './decline.ts'
import type { Limiter } from './limits.ts'
import { buildMessages, type HistoryPair } from './prompt.ts'
import { encodeEvent, SSE_HEADERS, type AskEvent, type Source } from './sse.ts'
import { streamTriage, TriageError } from './triage.ts'

export type AskEnv = {
  TRIAGE_API_KEY?: string
  ASK_IP_SALT?: string
  ASK_LOG_QUESTIONS?: string
  /** Kill switch: "true" makes every question fall back to the offline answers, without calling Triage. */
  ASK_DISABLED?: string
  /** Set by `netlify dev` only; the dev limits below are ignored anywhere else. */
  NETLIFY_DEV?: string
  /** Dev only (needs NETLIFY_DEV=true): a higher hourly limit for npm run eval:answers. */
  ASK_DEV_VISITOR_LIMIT?: string
  /** Dev only (needs NETLIFY_DEV=true): a higher daily limit for npm run eval:answers. */
  ASK_DEV_DAILY_LIMIT?: string
}

/** A dev override (a positive integer) under `netlify dev`; otherwise the production limit. */
function devLimit(env: AskEnv, value: string | undefined, production: number): number {
  const dev = Number(value)
  return env.NETLIFY_DEV === 'true' && Number.isInteger(dev) && dev > 0 ? dev : production
}

/** The hourly limit: 10, unless running under `netlify dev` with ASK_DEV_VISITOR_LIMIT set. */
export function visitorLimit(env: AskEnv): number {
  return devLimit(env, env.ASK_DEV_VISITOR_LIMIT, VISITOR_LIMIT_PER_HOUR)
}

/** The daily limit: 200, unless running under `netlify dev` with ASK_DEV_DAILY_LIMIT set. */
export function dailyLimit(env: AskEnv): number {
  return devLimit(env, env.ASK_DEV_DAILY_LIMIT, DAILY_LIMIT)
}

/** Seconds until the next UTC midnight, when the daily limit resets. */
export function secondsUntilUtcMidnight(now: Date): number {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
  return Math.max(1, Math.ceil((next - now.getTime()) / 1000))
}

export type AskDeps = {
  fetch: typeof fetch
  limiter: Limiter
  retriever: Retriever
  /** The profile summary, sent with every question (not counted toward k). */
  pinned?: Chunk
  env: AskEnv
  now?: () => Date
  timeouts?: { firstTextMs: number; totalMs: number }
  log?: (line: string) => void
}

/** What we use from Netlify's context. */
export type AskContext = { ip?: string }

type Outcome =
  | 'answered'
  | 'disabled'
  | 'client_gone'
  | 'fallback'
  | 'timeout'
  | 'upstream_error'
  | 'config_error'
  | 'limit_error'
  | 'rate_limited_visitor'
  | 'rate_limited_daily'
  | 'bad_request'
  | 'forbidden'
  | 'method_not_allowed'

type LogEntry = {
  fn: 'ask'
  requestId: string
  outcome: Outcome
  ms: number
  /** Time until Triage sent response headers; missing on a timeout means Triage never answered (e.g. a cold start). */
  triageMs?: number
  triageStatus?: number
  firstTextMs?: number
  model?: string | null
  tier?: string | null
  cost?: number | null
  saved?: number | null
  /** The model declined (marker) or the question was below the floor. */
  declined?: boolean
  topScore?: number
  topCosine?: number
  sources?: string[]
  question?: string
}

const ORIGIN_PATTERNS = [
  new RegExp(`^https://${SITE_HOST.replace(/\./g, '\\.')}$`),
  new RegExp(`^https://[a-z0-9-]+--${SITE_HOST.replace(/\./g, '\\.')}$`),
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/,
]

export const isAllowedOrigin = (origin: string | null) => origin !== null && ORIGIN_PATTERNS.some((p) => p.test(origin))

/** Masks emails, URLs and phone-like digit runs, then truncates: what we log of a question. */
export function maskQuestion(question: string): string {
  const masked = question
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email]')
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, '[url]')
    .replace(/\+?\d[\d\s().-]{5,}\d/g, '[number]')
  return masked.length > LOG_QUESTION_MAX_CHARS ? `${masked.slice(0, LOG_QUESTION_MAX_CHARS)}…` : masked
}

type ParsedBody = { question: string; history: HistoryPair[] }

/** Validates `{ question, history? }`; null means 400. */
export function parseBody(body: unknown): ParsedBody | null {
  if (typeof body !== 'object' || body === null) return null
  const { question, history } = body as { question?: unknown; history?: unknown }
  if (typeof question !== 'string') return null
  const trimmed = question.trim()
  if (trimmed.length < 1 || trimmed.length > QUESTION_MAX_CHARS) return null

  const pairs: HistoryPair[] = []
  if (history !== undefined) {
    if (!Array.isArray(history)) return null
    for (const item of history.slice(-HISTORY_MAX_PAIRS)) {
      if (typeof item !== 'object' || item === null) return null
      const { question: q, answer: a } = item as { question?: unknown; answer?: unknown }
      if (typeof q !== 'string' || typeof a !== 'string') return null
      pairs.push({ question: q.trim().slice(0, QUESTION_MAX_CHARS), answer: a.trim().slice(0, HISTORY_ANSWER_MAX_CHARS) })
    }
  }
  return { question: trimmed, history: pairs }
}

/** Sources in rank order, one per label. */
export function toSources(hits: ScoredChunk[]): Source[] {
  const seen = new Map<string, Source>()
  for (const h of hits) if (!seen.has(h.source)) seen.set(h.source, h.url ? { label: h.source, url: h.url } : { label: h.source })
  return [...seen.values()]
}

const json = (body: unknown, status: number, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra },
  })

/** Reads the body as text with a size cap; null if too big or unreadable. */
async function readBody(req: Request): Promise<unknown> {
  const length = Number(req.headers.get('content-length') ?? 0)
  if (length > BODY_MAX_BYTES) return null
  try {
    const text = await req.text()
    if (text.length > BODY_MAX_BYTES) return null
    return JSON.parse(text)
  } catch {
    return null
  }
}

export function createAskHandler(deps: AskDeps) {
  const now = deps.now ?? (() => new Date())
  const timeouts = deps.timeouts ?? { firstTextMs: FIRST_TEXT_TIMEOUT_MS, totalMs: TOTAL_TIMEOUT_MS }
  const log = deps.log ?? ((line: string) => console.log(line))
  const logQuestions = deps.env.ASK_LOG_QUESTIONS !== 'false'

  return async function handleAsk(req: Request, context: AskContext): Promise<Response> {
    const started = Date.now()
    const requestId = randomUUID()
    const entry: LogEntry = { fn: 'ask', requestId, outcome: 'answered', ms: 0 }
    const finish = (outcome: Outcome) => {
      entry.outcome = outcome
      entry.ms = Date.now() - started
      log(JSON.stringify(entry))
    }

    if (req.method !== 'POST') {
      finish('method_not_allowed')
      return new Response(null, { status: 405, headers: { Allow: 'POST' } })
    }
    if (!isAllowedOrigin(req.headers.get('origin'))) {
      finish('forbidden')
      return json({ error: MESSAGES.forbidden }, 403)
    }
    const parsed = parseBody(await readBody(req))
    if (!parsed) {
      finish('bad_request')
      return json({ error: MESSAGES.badRequest }, 400)
    }
    if (logQuestions) entry.question = maskQuestion(parsed.question)

    // From here on the answer is an SSE stream, so the front end handles every outcome the same way.
    // `clientGone` fires if the visitor disconnects, so we stop paying for an answer nobody reads.
    const stream = (run: (send: (e: AskEvent) => void, clientGone: AbortSignal) => Promise<Outcome>) => {
      const gone = new AbortController()
      return new Response(
        new ReadableStream<Uint8Array>({
          async start(controller) {
            const send = (e: AskEvent) => {
              if (gone.signal.aborted) return
              try {
                controller.enqueue(encodeEvent(e))
              } catch {
                gone.abort()
              }
            }
            let outcome: Outcome
            try {
              outcome = await run(send, gone.signal)
            } catch {
              send({ event: 'error', data: { code: 'unavailable' } })
              outcome = 'upstream_error'
            }
            if (!gone.signal.aborted) {
              try {
                controller.close()
              } catch {
                // already closed by the client
              }
            }
            finish(outcome)
          },
          cancel() {
            gone.abort()
          },
        }),
        { status: 200, headers: SSE_HEADERS },
      )
    }

    if (deps.env.ASK_DISABLED === 'true') {
      return stream(async (send) => {
        send({ event: 'error', data: { code: 'unavailable' } })
        return 'disabled'
      })
    }

    const { TRIAGE_API_KEY: apiKey, ASK_IP_SALT: salt } = deps.env
    if (!apiKey || !salt) {
      console.error(`ask function: ${!apiKey ? 'TRIAGE_API_KEY' : 'ASK_IP_SALT'} is not set`)
      return stream(async (send) => {
        send({ event: 'error', data: { code: 'unavailable' } })
        return 'config_error'
      })
    }

    const date = now().toISOString()
    const visitor = createHmac('sha256', salt).update(context.ip ?? 'unknown').digest('hex').slice(0, 32)
    let allowed: boolean
    try {
      allowed = await deps.limiter.take(`visitor/${visitor}/${date.slice(0, 13)}`, visitorLimit(deps.env))
    } catch (error) {
      console.error(`ask function: limiter failed (${error instanceof Error ? error.name : 'unknown'})`)
      return stream(async (send) => {
        send({ event: 'error', data: { code: 'unavailable' } })
        return 'limit_error'
      })
    }
    if (!allowed) {
      finish('rate_limited_visitor')
      return json({ error: MESSAGES.visitorLimit }, 429, { 'Retry-After': '3600' })
    }

    // Follow-ups ("tell me more") retrieve with the previous question too.
    const previous = parsed.history.at(-1)?.question
    const result = await deps.retriever.retrieve(previous ? `${previous} ${parsed.question}` : parsed.question, RETRIEVE_K)
    entry.topScore = Number(result.topScore.toFixed(2))
    if (result.topCosine !== undefined) entry.topCosine = Number(result.topCosine.toFixed(2))
    entry.sources = result.hits.slice(0, 3).map((h) => `${h.id}:${h.score.toFixed(2)}`)

    if (!result.relevant) {
      entry.declined = true
      return stream(async (send) => {
        send({ event: 'meta', data: { requestId, sources: [] } })
        send({ event: 'delta', data: { text: MESSAGES.notInNotes } })
        send({
          event: 'done',
          data: { model: null, tier: null, cost: 0, strongCost: null, saved: null, fallback: true, declined: true },
        })
        return 'fallback'
      })
    }

    try {
      allowed = await deps.limiter.take(`daily/${date.slice(0, 10)}`, dailyLimit(deps.env))
    } catch (error) {
      console.error(`ask function: limiter failed (${error instanceof Error ? error.name : 'unknown'})`)
      return stream(async (send) => {
        send({ event: 'error', data: { code: 'unavailable' } })
        return 'limit_error'
      })
    }
    if (!allowed) {
      finish('rate_limited_daily')
      return json({ error: MESSAGES.dailyLimit }, 429, { 'Retry-After': String(secondsUntilUtcMidnight(now())) })
    }

    return stream(async (send, clientGone) => {
      send({ event: 'meta', data: { requestId, sources: toSources(result.hits) } })

      const controller = new AbortController()
      clientGone.addEventListener('abort', () => controller.abort(), { once: true })
      let timedOut = false
      const abort = () => {
        timedOut = true
        controller.abort()
      }
      const firstTextTimer = setTimeout(abort, timeouts.firstTextMs)
      const totalTimer = setTimeout(abort, timeouts.totalMs)
      let model: string | null = null
      let tier: string | null = null
      let cost: number | null = null
      let strongCost: number | null = null
      let saved: number | null = null
      const filter = new DeclineFilter()
      let shownText = false
      const show = (text: string) => {
        if (!text) return
        shownText = true
        send({ event: 'delta', data: { text } })
      }

      try {
        const messages = buildMessages(parsed.question, result.hits, parsed.history, deps.pinned)
        const onResponse = (status: number) => {
          entry.triageMs = Date.now() - started
          entry.triageStatus = status
        }
        for await (const e of streamTriage({ fetch: deps.fetch, apiKey, messages, signal: controller.signal, onResponse })) {
          if (e.type === 'route') {
            model = e.model
            tier = e.tier
          } else if (e.type === 'text') {
            if (entry.firstTextMs === undefined) {
              entry.firstTextMs = Date.now() - started
              clearTimeout(firstTextTimer)
            }
            show(filter.push(e.text))
          } else {
            cost = e.cost
            strongCost = e.strongCost
            saved = e.saved
          }
        }
        show(filter.flush())
        // A bare marker with nothing after it still needs words on screen.
        if (filter.declined && !shownText) show(MESSAGES.notInNotes)
        Object.assign(entry, { model, tier, cost, saved }, filter.declined ? { declined: true } : {})
        send({ event: 'done', data: { model, tier, cost, strongCost, saved, ...(filter.declined ? { declined: true as const } : {}) } })
        return 'answered'
      } catch (error) {
        Object.assign(entry, { model, tier })
        if (timedOut) {
          send({ event: 'error', data: { code: 'timeout' } })
          return 'timeout'
        }
        if (clientGone.aborted) return 'client_gone'
        // Our own TriageError text (status code) or the error type; never Triage's body or the key.
        console.error(`ask function: ${error instanceof TriageError ? error.message : error instanceof Error ? error.name : 'unknown error'}`)
        send({ event: 'error', data: { code: 'unavailable' } })
        return 'upstream_error'
      } finally {
        clearTimeout(firstTextTimer)
        clearTimeout(totalTimer)
      }
    })
  }
}
