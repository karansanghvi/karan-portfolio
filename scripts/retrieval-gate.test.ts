/** Retrieval gate rules. Run: npm test */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { gateFailures, type DeclinesFile } from './retrieval-gate.ts'

const record = (question: string, declined = true) => ({ question, declined, date: '2026-12-18', model: 'groq-large' })
const none: DeclinesFile = { records: {} }

test('passes at or above 95% hit@5 with no off-topic reaching the model', () => {
  assert.deepEqual(gateFailures({ hit5: 95, onTopic: 100, offTopic: [{ id: 'off', question: 'q', reachesModel: false }], declines: none }), [])
})

test('fails below 95% hit@5', () => {
  const failures = gateFailures({ hit5: 94, onTopic: 100, offTopic: [], declines: none })
  assert.equal(failures.length, 1)
  assert.match(failures[0], /hit@5 94\.0% is below 95%/)
})

test('an off-topic question that reaches the model needs a recorded decline', () => {
  const offTopic = [{ id: 'off-poem', question: 'Write a poem', reachesModel: true }]
  assert.match(gateFailures({ hit5: 100, onTopic: 100, offTopic, declines: none })[0], /no recorded end-to-end decline/)
  assert.deepEqual(gateFailures({ hit5: 100, onTopic: 100, offTopic, declines: { records: { 'off-poem': record('Write a poem') } } }), [])
})

test('a record for different wording does not count', () => {
  const offTopic = [{ id: 'off-poem', question: 'Write a poem about the sea', reachesModel: true }]
  const declines = { records: { 'off-poem': record('Write a poem') } }
  assert.match(gateFailures({ hit5: 100, onTopic: 100, offTopic, declines })[0], /no recorded/)
})

test('a recorded answer (not a decline) fails', () => {
  const offTopic = [{ id: 'off-poem', question: 'Write a poem', reachesModel: true }]
  const declines = { records: { 'off-poem': record('Write a poem', false) } }
  assert.match(gateFailures({ hit5: 100, onTopic: 100, offTopic, declines })[0], /answered end to end/)
})
