/**
 * Tests for the Ask Karan stream client (no network: fetch is stubbed).
 * Run: npm test
 */
import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { streamAsk, takeEvents, type AskSource } from './askStream.ts'

const SSE_HEADERS = { 'Content-Type': 'text/event-stream; charset=utf-8' }

/** A body that arrives in small pieces, as a slow network might deliver it. */
function pieces(text: string, size = 5): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder()
  return new ReadableStream({
    start(controller) {
      for (let i = 0; i < text.length; i += size) controller.enqueue(encoder.encode(text.slice(i, i + size)))
      controller.close()
    },
  })
}

const event = (name: string, data: unknown) => `event: ${name}\ndata: ${JSON.stringify(data)}\n\n`

function run(respond: (init?: RequestInit) => Promise<Response> | Response, signal = new AbortController().signal) {
  const sources: AskSource[][] = []
  const deltas: string[] = []
  const calls: RequestInit[] = []
  const fetchFn = (async (_url: string | URL | Request, init?: RequestInit) => {
    calls.push(init ?? {})
    return respond(init)
  }) as typeof fetch
  const result = streamAsk({
    question: 'What is Triage?',
    history: [{ question: 'Hi', answer: 'Hello' }],
    signal,
    onMeta: (s) => sources.push(s),
    onDelta: (t) => deltas.push(t),
    fetchFn,
  })
  return { result, sources, deltas, calls }
}

describe('streamAsk', () => {
  test('streams meta, deltas (including multi-byte text) and done', async () => {
    const body =
      event('meta', { requestId: 'r1', sources: [{ label: 'projects/triage.md', url: 'https://gettriage.dev' }, { label: 'faq.md' }] }) +
      event('delta', { text: 'Triage — ' }) +
      event('delta', { text: 'an LLM router ✓' }) +
      event('done', { model: 'groq-small', tier: 'medium', cost: 0.000044, strongCost: 0.000088, saved: 0.000044 })
    const { result, sources, deltas, calls } = run(() => new Response(pieces(body, 3), { headers: SSE_HEADERS }))
    assert.deepEqual(await result, {
      kind: 'done',
      done: { model: 'groq-small', tier: 'medium', cost: 0.000044, strongCost: 0.000088, saved: 0.000044 },
    })
    assert.deepEqual(sources, [[{ label: 'projects/triage.md', url: 'https://gettriage.dev' }, { label: 'faq.md' }]])
    assert.equal(deltas.join(''), 'Triage — an LLM router ✓')
    assert.deepEqual(JSON.parse(String(calls[0].body)), { question: 'What is Triage?', history: [{ question: 'Hi', answer: 'Hello' }] })
  })

  test('the free fallback is done with fallback: true', async () => {
    const body = event('meta', { sources: [] }) + event('delta', { text: 'Not in my notes.' }) + event('done', { model: null, tier: null, cost: 0, strongCost: null, saved: null, fallback: true })
    const { result } = run(() => new Response(pieces(body), { headers: SSE_HEADERS }))
    assert.deepEqual(await result, { kind: 'done', done: { model: null, tier: null, cost: 0, strongCost: null, saved: null, fallback: true } })
  })

  test('a declined answer carries declined: true', async () => {
    const body = event('meta', { sources: [{ label: 'faq.md' }] }) + event('delta', { text: 'I can only answer questions about Karan.' }) + event('done', { model: 'groq-small', tier: 'medium', cost: 0.00004, strongCost: 0.00008, saved: 0.00004, declined: true })
    const { result } = run(() => new Response(pieces(body), { headers: SSE_HEADERS }))
    const outcome = await result
    assert.equal(outcome.kind, 'done')
    assert.equal(outcome.kind === 'done' && outcome.done.declined, true)
  })

  test('429 returns the server message', async () => {
    const { result } = run(() => Response.json({ error: 'Too many questions. Email karan@example.com.' }, { status: 429 }))
    assert.deepEqual(await result, { kind: 'limited', message: 'Too many questions. Email karan@example.com.' })
  })

  test('an error event, a 404, a non-SSE response, a network error or a cut-off stream are offline', async () => {
    const cases: (() => Response | Promise<Response>)[] = [
      () => new Response(pieces(event('meta', { sources: [] }) + event('error', { code: 'timeout' })), { headers: SSE_HEADERS }),
      () => new Response('Not found', { status: 404 }),
      () => new Response('<!doctype html>', { status: 200, headers: { 'Content-Type': 'text/html' } }),
      () => Promise.reject(new TypeError('Failed to fetch')),
      () => new Response(pieces(event('delta', { text: 'half an ans' })), { headers: SSE_HEADERS }),
    ]
    for (const respond of cases) assert.deepEqual(await run(respond).result, { kind: 'offline' })
  })

  test('aborting mid-stream returns aborted', async () => {
    const controller = new AbortController()
    const { result, deltas } = run(
      (init) =>
        new Response(
          new ReadableStream<Uint8Array>({
            start(c) {
              c.enqueue(new TextEncoder().encode(event('delta', { text: 'Partial' })))
              init?.signal?.addEventListener('abort', () => c.error(new DOMException('aborted', 'AbortError')))
            },
          }),
          { headers: SSE_HEADERS },
        ),
      controller.signal,
    )
    await new Promise((r) => setTimeout(r, 10))
    controller.abort()
    assert.deepEqual(await result, { kind: 'aborted' })
    assert.deepEqual(deltas, ['Partial'])
  })
})

describe('takeEvents', () => {
  test('keeps an incomplete block for the next read and handles CRLF', () => {
    const { events, rest } = takeEvents('event: delta\r\ndata: {"text":"a"}\r\n\r\nevent: delta\ndata: {"te')
    assert.deepEqual(events, [{ event: 'delta', data: { text: 'a' } }])
    assert.equal(rest, 'event: delta\ndata: {"te')
  })
})
