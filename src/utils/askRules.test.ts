/** Display and history rules for Ask Karan answers. Run: npm test */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { afterDelay, keepsAsHistory, savedPercent, showsRouting, STILL_THINKING_MS } from './askRules.ts'
import type { AskDone } from './askStream.ts'

const base: AskDone = { model: 'groq-small', tier: 'medium', cost: 0.00004, strongCost: 0.00008, saved: 0.00004 }

test('a real answer shows routing and is kept as history', () => {
  assert.equal(showsRouting(base), true)
  assert.equal(keepsAsHistory(base), true)
})

test('a declined answer hides routing and is not kept as history', () => {
  assert.equal(showsRouting({ ...base, declined: true }), false)
  assert.equal(keepsAsHistory({ ...base, declined: true }), false)
})

test('the free fallback hides routing and is not kept as history', () => {
  const fallback: AskDone = { model: null, tier: null, cost: 0, strongCost: null, saved: null, fallback: true, declined: true }
  assert.equal(showsRouting(fallback), false)
  assert.equal(keepsAsHistory(fallback), false)
})

test('savedPercent shows a saving only when routing saved at least 1%', () => {
  assert.equal(savedPercent(base), 50)
  assert.equal(savedPercent({ ...base, saved: 0 }), null)
  assert.equal(savedPercent({ ...base, saved: null }), null)
  assert.equal(savedPercent({ ...base, strongCost: null }), null)
  assert.equal(savedPercent({ ...base, strongCost: 0 }), null)
  // 0.4% rounds to 0: no "saved 0%"
  assert.equal(savedPercent({ ...base, saved: 0.00000032 }), null)
  assert.equal(savedPercent({ ...base, saved: 0.0000008 }), 1)
})

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

test('"Still thinking…" waits about 5 s, well inside the 15 s first-text timeout', () => {
  assert.equal(STILL_THINKING_MS, 5_000)
})

test('afterDelay fires once after the delay', async () => {
  let calls = 0
  afterDelay(() => calls++, 10)
  assert.equal(calls, 0)
  await wait(30)
  assert.equal(calls, 1)
})

test('afterDelay does nothing once cancelled (first words arrived)', async () => {
  let calls = 0
  const cancel = afterDelay(() => calls++, 10)
  cancel()
  await wait(30)
  assert.equal(calls, 0)
})
