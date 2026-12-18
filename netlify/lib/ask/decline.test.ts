/** DeclineFilter: the marker is never shown, however the stream is chunked. Run: npm test */
import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { DECLINE_MARKER } from './config.ts'
import { DeclineFilter } from './decline.ts'

/** Feeds `chunks` through a fresh filter; returns what the visitor sees and the flag. */
function run(chunks: string[]) {
  const filter = new DeclineFilter()
  const shown = chunks.map((c) => filter.push(c)).join('') + filter.flush()
  return { shown, declined: filter.declined }
}

/** Every way to cut `text` into pieces of `size` characters. */
const pieces = (text: string, size: number) => Array.from({ length: Math.ceil(text.length / size) }, (_, i) => text.slice(i * size, i * size + size))

const REFUSAL = `${DECLINE_MARKER} I can only answer questions about Karan. Email karansanghvi1303@gmail.com.`
const VISIBLE = 'I can only answer questions about Karan. Email karansanghvi1303@gmail.com.'

describe('DeclineFilter', () => {
  test('a marker in one chunk is stripped and sets declined', () => {
    assert.deepEqual(run([REFUSAL]), { shown: VISIBLE, declined: true })
  })

  test('the marker split across chunks, for every chunk size from 1 to 20', () => {
    for (let size = 1; size <= 20; size++) {
      assert.deepEqual(run(pieces(REFUSAL, size)), { shown: VISIBLE, declined: true }, `size ${size}`)
    }
  })

  test('leading whitespace and a newline after the marker are dropped', () => {
    assert.deepEqual(run(['  ', '\n[NOT_', 'IN_NOTES]', '\n\n', 'Not in my notes.']), { shown: 'Not in my notes.', declined: true })
  })

  test('a normal answer passes through unchanged, whatever the chunking', () => {
    const answer = 'Triage is an OpenAI-compatible LLM router [built in 2026].'
    for (let size = 1; size <= 12; size++) assert.deepEqual(run(pieces(answer, size)), { shown: answer, declined: false })
  })

  test('a near miss at the start is released as text', () => {
    assert.deepEqual(run(['[NOT_IN', ' a marker, just brackets']), { shown: '[NOT_IN a marker, just brackets', declined: false })
    assert.deepEqual(run(['[1] Triage']), { shown: '[1] Triage', declined: false })
  })

  test('an answer that is only a partial marker is kept as text', () => {
    assert.deepEqual(run(['[NOT_IN']), { shown: '[NOT_IN', declined: false })
  })

  test('a marker in the middle is removed without setting declined, even when split', () => {
    assert.deepEqual(run(['He built Triage. ', '[NOT_IN', '_NOTES]', 'More text.']), { shown: 'He built Triage. More text.', declined: false })
  })

  test('a bare marker shows nothing (the handler adds the fallback text)', () => {
    assert.deepEqual(run(['[NOT_IN_NOTES]']), { shown: '', declined: true })
  })
})
