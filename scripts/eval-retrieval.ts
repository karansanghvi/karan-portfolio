/**
 * npm run eval:retrieval: measures how well the retriever ranks.
 *   questions.json  tuning set (the floor and synonyms are tuned on it); gated
 *   heldout.json    held-out set (never tuned on); reported, not gated
 * Gate: tuning hit@3 >= 90%. The retriever only ranks; off-topic questions
 * are declined by the LLM, so their scores and coverage are information only.
 * Uses the same retriever as /api/ask (hybrid when the model is present).
 * Flags: --verbose (top 3 per question), --floor=N (try a BM25 score floor),
 * --bm25 (BM25 only, for comparison).
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { DEFAULT_K } from '../netlify/lib/rag/bm25.ts'
import { createAskRetriever } from '../netlify/lib/rag/ask-retriever.ts'
import type { ChunkFile, Retriever } from '../netlify/lib/rag/retriever.ts'

type Question = { id: string; question: string; expected: string[] | null }
type QuestionFile = { questions: Question[] }
type Summary = { hit3: number; onTopic: number }

const ROOT = join(import.meta.dirname, '..')
const HIT3_TARGET = 0.9
const RANKS = [1, 3, 5, 8]
const args = process.argv.slice(2)
const verbose = args.includes('--verbose')
const floorArg = args.find((a) => a.startsWith('--floor='))
const overrides = floorArg ? { scoreFloor: Number(floorArg.split('=')[1]) } : {}

const readJson = <T>(path: string): T => JSON.parse(readFileSync(join(ROOT, path), 'utf8')) as T
const pct = (n: number, d: number) => (d === 0 ? 'n/a' : `${((100 * n) / d).toFixed(1)}%`)
const range = (values: number[]) =>
  values.length === 0 ? 'n/a' : `${Math.min(...values).toFixed(2)}–${Math.max(...values).toFixed(2)}`

const chunkFile = readJson<ChunkFile>('netlify/lib/rag/chunks.json')
const { chunks } = chunkFile
const { retriever, mode } = await createAskRetriever(chunkFile, { bm25: overrides, bm25Only: args.includes('--bm25'), log: () => {} })

async function evaluate(name: string, retriever: Retriever, questions: Question[]): Promise<Summary> {
  const onTopic = questions.filter((q) => q.expected !== null)
  const offTopic = questions.length - onTopic.length
  const hits = RANKS.map(() => 0)
  const misses: string[] = []
  const onScores: number[] = []
  const onCoverage: number[] = []
  const offLines: string[] = []
  const offScores: number[] = []
  const offCoverage: number[] = []

  console.log(`\n== ${name}: ${onTopic.length} on-topic, ${offTopic} off-topic`)
  if (questions.length === 0) {
    console.log('   (no questions yet)')
    return { hit3: 0, onTopic: 0 }
  }

  for (const q of questions) {
    const result = await retriever.retrieve(q.question, DEFAULT_K)
    const stats = `score ${result.topScore.toFixed(2)} cov ${result.topCoverage.toFixed(2)}`
    if (verbose) {
      const shown = result.hits.slice(0, 3).map((h) => `${h.id} (${h.score.toFixed(2)})`).join(', ')
      console.log(`   ${q.id}: ${stats} · ${result.relevant ? shown : 'below floor'}`)
    }

    if (q.expected === null) {
      offScores.push(result.topScore)
      offCoverage.push(result.topCoverage)
      offLines.push(`${q.id}: ${stats} · ${result.relevant ? `top ${result.hits[0].id}` : 'below floor'}`)
      continue
    }

    onScores.push(result.topScore)
    onCoverage.push(result.topCoverage)
    const expected = q.expected
    const rank = result.hits.findIndex((h) => expected.includes(h.source)) + 1
    RANKS.forEach((k, i) => {
      if (rank > 0 && rank <= k) hits[i]++
    })
    if (rank === 0 || rank > 3) {
      const got = result.relevant ? result.hits.slice(0, 3).map((h) => h.source).join(', ') : 'nothing (below floor)'
      const where = rank === 0 ? `not in top ${DEFAULT_K}` : `rank ${rank}`
      misses.push(`${q.id}: "${q.question}" expected ${expected.join(' | ')} (${where}); top 3: ${got}`)
    }
  }

  RANKS.forEach((k, i) => console.log(`   hit@${k}      ${pct(hits[i], onTopic.length)} (${hits[i]}/${onTopic.length})`))
  console.log(`   on-topic   top score ${range(onScores)} · coverage ${range(onCoverage)}`)
  if (offTopic > 0) {
    console.log(`   off-topic  top score ${range(offScores)} · coverage ${range(offCoverage)} (information only; the LLM declines these)`)
    for (const line of offLines) console.log(`     · ${line}`)
  }
  if (misses.length) {
    console.log('   misses (not in top 3):')
    for (const m of misses) console.log(`     - ${m}`)
  }
  return { hit3: hits[1], onTopic: onTopic.length }
}

const tuning = readJson<QuestionFile>('knowledge/eval/questions.json').questions
const heldout = readJson<QuestionFile>('knowledge/eval/heldout.json').questions

console.log(`eval:retrieval · ${mode} · ${chunks.length} chunks · k ${DEFAULT_K}${floorArg ? ` · floor ${overrides.scoreFloor}` : ''}`)
const tuningSummary = await evaluate('tuning (questions.json) · gated', retriever, tuning)
await evaluate('held-out (heldout.json) · reported, not gated', retriever, heldout)

const pass = tuningSummary.onTopic > 0 && tuningSummary.hit3 / tuningSummary.onTopic >= HIT3_TARGET
console.log(`\n${pass ? 'PASS' : 'FAIL'}: tuning hit@3 >= ${HIT3_TARGET * 100}%`)
process.exit(pass ? 0 : 1)
