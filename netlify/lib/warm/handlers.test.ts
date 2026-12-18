/**
 * /api/warm and the scheduled warm-up: the network is stubbed.
 * Run: npm test
 */
import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { createWarmHandler, runScheduledWarm } from './handlers.ts'
import { HEALTH_URL, pingTriage } from './ping.ts'

const ORIGIN = 'https://karansanghvi.netlify.app'
const WEEKDAY_NOON_PT = new Date('2026-12-16T20:00:00Z')
const SATURDAY_NOON_PT = new Date('2026-12-19T20:00:00Z')

type Call = { url: string; init?: RequestInit }

function stubFetch(respond: (signal?: AbortSignal | null) => Promise<Response>) {
  const calls: Call[] = []
  const fetchImpl = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init })
    return respond(init?.signal)
  }) as typeof fetch
  return { fetchImpl, calls }
}

const status = (code: number) => () => Promise.resolve(new Response('ok', { status: code }))
/** Never answers until aborted, like a cold Render service. */
const hang = (signal?: AbortSignal | null) =>
  new Promise<Response>((_, reject) => signal?.addEventListener('abort', () => reject(signal.reason)))

function collectLogs() {
  const lines: Record<string, unknown>[] = []
  return { lines, log: (line: string) => lines.push(JSON.parse(line) as Record<string, unknown>) }
}

const post = (headers: Record<string, string> = { origin: ORIGIN }) => new Request('https://x/api/warm', { method: 'POST', headers })

describe('/api/warm', () => {
  for (const code of [200, 503]) {
    test(`204 when Triage answers ${code}, and logs it`, async () => {
      const { fetchImpl, calls } = stubFetch(status(code))
      const { lines, log } = collectLogs()
      const res = await createWarmHandler({ fetch: fetchImpl, log })(post())
      assert.equal(res.status, 204)
      assert.equal(calls.length, 1)
      assert.equal(calls[0].url, HEALTH_URL)
      assert.equal(calls[0].init?.method, 'GET')
      assert.equal(lines.length, 1)
      assert.equal(lines[0].trigger, 'visit')
      assert.equal(lines[0].status, code)
      assert.equal(typeof lines[0].ms, 'number')
    })
  }

  test('204 when the network fails', async () => {
    const { fetchImpl } = stubFetch(() => Promise.reject(new TypeError('fetch failed')))
    const { lines, log } = collectLogs()
    const res = await createWarmHandler({ fetch: fetchImpl, log })(post())
    assert.equal(res.status, 204)
    assert.equal(lines[0].status, 'error')
  })

  test('sends no secret or auth header to Triage', async () => {
    const { fetchImpl, calls } = stubFetch(status(200))
    await createWarmHandler({ fetch: fetchImpl, log: () => {} })(post())
    const headers = new Headers(calls[0].init?.headers)
    assert.equal(headers.get('authorization'), null)
    assert.equal([...headers.keys()].length, 0)
  })

  test('403 without an allowed origin, and Triage is not called', async () => {
    for (const headers of [{}, { origin: 'https://evil.example' }] as Record<string, string>[]) {
      const { fetchImpl, calls } = stubFetch(status(200))
      const res = await createWarmHandler({ fetch: fetchImpl, log: () => {} })(post(headers))
      assert.equal(res.status, 403)
      assert.equal(calls.length, 0)
    }
  })

  test('405 on GET', async () => {
    const { fetchImpl, calls } = stubFetch(status(200))
    const res = await createWarmHandler({ fetch: fetchImpl, log: () => {} })(new Request('https://x/api/warm', { headers: { origin: ORIGIN } }))
    assert.equal(res.status, 405)
    assert.equal(res.headers.get('allow'), 'POST')
    assert.equal(calls.length, 0)
  })
})

describe('pingTriage', () => {
  test('a timeout is logged as "timeout" with no ms', async () => {
    const { fetchImpl } = stubFetch(hang)
    const { lines, log } = collectLogs()
    const result = await pingTriage(fetchImpl, 'schedule', 20, log)
    assert.deepEqual(result, { status: 'timeout' })
    assert.deepEqual(lines[0], { fn: 'warm', trigger: 'schedule', status: 'timeout' })
  })
})

describe('scheduled warm-up', () => {
  test('pings once inside the window', async () => {
    const { fetchImpl, calls } = stubFetch(status(200))
    const { lines, log } = collectLogs()
    const outcome = await runScheduledWarm({ fetch: fetchImpl, log, env: {}, now: () => WEEKDAY_NOON_PT })
    assert.equal(calls.length, 1)
    assert.equal(typeof outcome === 'object' && outcome.status, 200)
    assert.equal(lines[0].trigger, 'schedule')
  })

  test('skips outside the window', async () => {
    const { fetchImpl, calls } = stubFetch(status(200))
    const outcome = await runScheduledWarm({ fetch: fetchImpl, log: () => {}, env: {}, now: () => SATURDAY_NOON_PT })
    assert.equal(outcome, 'outside-window')
    assert.equal(calls.length, 0)
  })

  test('skips when WARM_SCHEDULE_ENABLED=false', async () => {
    const { fetchImpl, calls } = stubFetch(status(200))
    const outcome = await runScheduledWarm({ fetch: fetchImpl, log: () => {}, env: { WARM_SCHEDULE_ENABLED: 'false' }, now: () => WEEKDAY_NOON_PT })
    assert.equal(outcome, 'disabled')
    assert.equal(calls.length, 0)
  })
})
