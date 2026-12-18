/**
 * Retrieval building blocks: typo tolerance, job-wording synonyms, hybrid
 * fusion (with a fake embedder) and the BM25-only fallback. The real model
 * is tested only when the build fetched it.
 * Run: npm test
 */
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, test } from 'node:test'
import { createAskRetriever } from './ask-retriever.ts'
import { Bm25Retriever } from './bm25.ts'
import { chunksHash, cosine, decodeVector, encodeVector, loadEmbedder, normalize } from './embedder.ts'
import { HybridRetriever } from './hybrid.ts'
import { EMBEDDINGS_FILE, MODEL_DIR, MODEL_REVISION, type EmbeddingsFile } from './model-files.ts'
import { expansionsFor } from './synonyms.ts'
import { tokenize } from './tokenize.ts'
import type { Chunk, ChunkFile, RetrievalResult, Retriever } from './types.ts'
import { correctTypo, editDistance } from './typos.ts'

const ROOT = join(import.meta.dirname, '../../..')
const chunkFile = JSON.parse(readFileSync(join(ROOT, 'netlify/lib/rag/chunks.json'), 'utf8')) as ChunkFile

const chunk = (id: string, text: string): Chunk => ({ id, source: `${id}.md`, title: id, heading: id, text })

describe('typo tolerance', () => {
  test('edit distance counts inserts, deletes, substitutions and swaps', () => {
    assert.equal(editDistance('leetradr', 'leetradar', 2), 1)
    assert.equal(editDistance('hybird', 'hybrid', 1), 1)
    assert.equal(editDistance('kitten', 'sitting', 5), 3)
    assert.equal(editDistance('abc', 'abcdef', 1), 2) // stops early: max + 1
  })

  test('unknown words of 5+ letters map to the closest known word', () => {
    const df = new Map([['leetradar', 6], ['hybrid', 2], ['triage', 9], ['trial', 1]])
    assert.equal(correctTypo('leetradr', df), 'leetradar')
    assert.equal(correctTypo('hybird', df), 'hybrid')
    assert.equal(correctTypo('triag', df), 'triage')
  })

  test('known, short, numeric and far-off words are left alone', () => {
    const df = new Map([['triage', 9], ['react', 4]])
    assert.equal(correctTypo('triage', df), null)
    assert.equal(correctTypo('reac', df), null)
    assert.equal(correctTypo('12345', df), null)
    assert.equal(correctTypo('banana', df), null)
  })

  test('BM25 finds a misspelled project name', async () => {
    const result = await new Bm25Retriever(chunkFile.chunks).retrieve('what is leetradr', 3)
    assert.equal(result.hits[0].source, 'projects/leetradar.md')
  })
})

describe('job-wording synonyms', () => {
  for (const word of ['work', 'worked', 'job', 'jobs', 'employer', 'company', 'companies']) {
    test(`"${word}" expands to the experience words`, () => {
      const expansions = expansionsFor(tokenize(word)[0])
      for (const t of tokenize('experience intern role')) assert.ok(expansions.includes(t), `${word} → ${t}`)
    })
  }
})

/** Embeds by keyword presence: each axis is one word, so "meaning" is predictable. */
const AXES = ['alpha', 'beta', 'gamma', 'delta']
const fakeEmbedder = {
  embed: async (text: string) => normalize(Float32Array.from(AXES, (w) => (text.toLowerCase().includes(w) ? 1 : 0.01))),
}

const stubBm25 = (result: Partial<RetrievalResult>): Retriever => ({
  retrieve: async () => ({ relevant: true, hits: [], topScore: 0, topCoverage: 0, ...result }),
})

describe('hybrid retrieval (reciprocal rank fusion)', () => {
  const chunks = [chunk('a', 'alpha'), chunk('b', 'beta'), chunk('c', 'gamma'), chunk('d', 'delta')]
  const vectorsFor = async () => new Map(await Promise.all(chunks.map(async (c) => [c.id, await fakeEmbedder.embed(c.text)] as const)))

  test('a chunk ranked well by both lists beats one ranked first by only one', async () => {
    const bm25 = stubBm25({ hits: [{ ...chunks[0], score: 9 }, { ...chunks[1], score: 8 }] })
    // One embedding candidate, so the fake embedder's ties don't matter.
    const hybrid = new HybridRetriever(bm25, fakeEmbedder, chunks, await vectorsFor(), { candidates: 1 })
    const { hits } = await hybrid.retrieve('beta', 4)
    assert.equal(hits[0].id, 'b') // BM25 #2 + embeddings #1
    assert.equal(hits[1].id, 'a') // BM25 #1 only
  })

  test('embeddings alone can rank a chunk BM25 missed', async () => {
    const bm25 = stubBm25({ hits: [] })
    const hybrid = new HybridRetriever(bm25, fakeEmbedder, chunks, await vectorsFor())
    const result = await hybrid.retrieve('delta', 2)
    assert.equal(result.hits[0].id, 'd')
    assert.ok((result.topCosine ?? 0) > 0.9)
  })

  test('nothing relevant when both BM25 and the best cosine are below their floors', async () => {
    const bm25 = stubBm25({ relevant: false, hits: [] })
    const hybrid = new HybridRetriever(bm25, fakeEmbedder, chunks, await vectorsFor(), { cosineFloor: 0.99 })
    const result = await hybrid.retrieve('epsilon', 4)
    assert.equal(result.relevant, false)
    assert.deepEqual(result.hits, [])
  })

  test('returns at most k chunks', async () => {
    const bm25 = stubBm25({ hits: chunks.map((c, i) => ({ ...c, score: 10 - i })) })
    const hybrid = new HybridRetriever(bm25, fakeEmbedder, chunks, await vectorsFor())
    assert.equal((await hybrid.retrieve('alpha', 2)).hits.length, 2)
  })

  test('vectors survive base64 encoding', () => {
    const v = normalize(Float32Array.from([1, 2, 3]))
    assert.deepEqual(decodeVector(encodeVector(v)), v)
  })
})

describe('createAskRetriever', () => {
  test('without an embeddings file it uses BM25 only and logs why', async () => {
    const logs: string[] = []
    const { mode, reason } = await createAskRetriever(chunkFile, { modelDir: mkdtempSync(join(tmpdir(), 'no-model-')), log: (l) => logs.push(l) })
    assert.equal(mode, 'bm25-only')
    assert.equal(reason, 'no embeddings file')
    assert.deepEqual(JSON.parse(logs[0]), { fn: 'ask', retrieval: 'bm25-only', reason: 'no embeddings file' })
  })

  test('stale vectors (chunks changed) fall back to BM25 only', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'stale-model-'))
    const stale: EmbeddingsFile = { model: 'x', revision: MODEL_REVISION, dim: 3, chunksHash: 'old', vectors: {} }
    writeFileSync(join(dir, EMBEDDINGS_FILE), JSON.stringify(stale))
    const { mode, reason } = await createAskRetriever(chunkFile, { modelDir: dir, log: () => {} })
    assert.equal(mode, 'bm25-only')
    assert.match(reason ?? '', /stale/)
  })

  test('chunksHash changes when a chunk text changes', () => {
    const a = [chunk('x', 'one')]
    assert.notEqual(chunksHash(a), chunksHash([chunk('x', 'two')]))
    assert.equal(chunksHash(a), chunksHash([chunk('x', 'one')]))
  })
})

const modelDir = join(ROOT, MODEL_DIR)
const haveModel = existsSync(join(modelDir, EMBEDDINGS_FILE))

describe('real embedding model (skipped when the build could not fetch it)', { skip: !haveModel }, () => {
  test('vectors are 384-d, normalized, and similar texts score higher', async () => {
    const embedder = await loadEmbedder(modelDir)
    const [food, bread, movie] = await Promise.all(['A man is eating food.', 'A man is eating bread.', 'The movie was awful.'].map((t) => embedder.embed(t)))
    assert.equal(food.length, 384)
    assert.ok(Math.abs(cosine(food, food) - 1) < 1e-4)
    assert.ok(cosine(food, bread) > cosine(food, movie) + 0.3)
  })

  test('the production retriever loads in hybrid mode with up-to-date vectors', async () => {
    const { mode } = await createAskRetriever(chunkFile, { modelDir, log: () => {} })
    assert.equal(mode, 'hybrid')
  })
})
