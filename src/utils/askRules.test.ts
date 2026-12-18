/** Display and history rules for Ask Karan answers. Run: npm test */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { keepsAsHistory, showsSourcesAndRouting } from './askRules.ts'
import type { AskDone } from './askStream.ts'

const base: AskDone = { model: 'groq-small', tier: 'medium', cost: 0.00004, strongCost: 0.00008, saved: 0.00004 }

test('a real answer shows sources and routing and is kept as history', () => {
  assert.equal(showsSourcesAndRouting(base), true)
  assert.equal(keepsAsHistory(base), true)
})

test('a declined answer hides sources and routing and is not kept as history', () => {
  assert.equal(showsSourcesAndRouting({ ...base, declined: true }), false)
  assert.equal(keepsAsHistory({ ...base, declined: true }), false)
})

test('the free fallback hides sources and routing and is not kept as history', () => {
  const fallback: AskDone = { model: null, tier: null, cost: 0, strongCost: null, saved: null, fallback: true, declined: true }
  assert.equal(showsSourcesAndRouting(fallback), false)
  assert.equal(keepsAsHistory(fallback), false)
})
