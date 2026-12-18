/** Display and history rules for Ask Karan answers. Run: npm test */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { keepsAsHistory, savedPercent, showsRouting } from './askRules.ts'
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
