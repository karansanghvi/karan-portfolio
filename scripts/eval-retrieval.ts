/**
 * npm run eval:retrieval: scores the retriever on knowledge/eval.
 *   questions.json  tuning set (thresholds and synonyms are tuned on it)
 *   heldout.json    held-out set (never tuned on; gated once it has questions)
 * Gate: hit@3 >= 90% and every off-topic question rejected.
 * Flags: --verbose (top 3 per question), --threshold=N and --coverage=N (try values).
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createRetriever } from '../netlify/lib/rag/retriever.ts'
import type { ChunkFile, Retriever } from '../netlify/lib/rag/retriever.ts'

type Question = { id: string; question: string; expected: string[] | null }
type QuestionFile = { questions: Question[] }

const ROOT = join(import.meta.dirname, '..')
const HIT3_TARGET = 0.9
const args = process.argv.slice(2)
const verbose = args.includes('--verbose')
const thresholdArg = args.find((a) => a.startsWith('--threshold='))
const coverageArg = args.find((a) => a.startsWith('--coverage='))
const overrides = {
  ...(thresholdArg ? { threshold: Number(thresholdArg.split('=')[1]) } : {}),
  ...(coverageArg ? { minCoverage: Number(coverageArg.split('=')[1]) } : {}),
}

const readJson = <T>(path: string): T => JSON.parse(readFileSync(join(ROOT, path), 'utf8')) as T

const { chunks } = readJson<ChunkFile>('netlify/lib/rag/chunks.json')
const retriever = createRetriever(chunks, overrides)

const pct = (n: number, d: number) => (d === 0 ? 'n/a' : `${((100 * n) / d).toFixed(1)}%`)

async function evaluate(name: string, retriever: Retriever, questions: Question[]): Promise<boolean> {
  const onTopic = questions.filter((q) => q.expected !== null)
  const offTopic = questions.filter((q) => q.expected === null)
  let hit1 = 0
  let hit3 = 0
  let rejected = 0
  const misses: string[] = []
  let lowestOnTopic = Infinity
  let highestOffTopic = 0
  let lowestOnTopicCov = Infinity
  let highestOffTopicCov = 0

  console.log(`\n== ${name}: ${onTopic.length} on-topic, ${offTopic.length} off-topic`)
  if (questions.length === 0) {
    console.log('   (no questions yet)')
    return true
  }

  for (const q of questions) {
    const result = await retriever.retrieve(q.question, 4)
    const top3 = result.hits.slice(0, 3)
    if (verbose) {
      const shown = top3.map((h) => `${h.id} (${h.score.toFixed(2)})`).join(', ') || '—'
      const stats = `score ${result.topScore.toFixed(2)} cov ${result.topCoverage.toFixed(2)}`
      console.log(`   ${q.id}: ${stats} · ${result.relevant ? shown : 'nothing relevant'}`)
    }

    if (q.expected === null) {
      highestOffTopic = Math.max(highestOffTopic, result.topScore)
      highestOffTopicCov = Math.max(highestOffTopicCov, result.topCoverage)
      if (!result.relevant) rejected++
      else misses.push(`${q.id}: off-topic but returned ${result.hits[0].id} (score ${result.topScore.toFixed(2)})`)
      continue
    }

    lowestOnTopic = Math.min(lowestOnTopic, result.topScore)
    lowestOnTopicCov = Math.min(lowestOnTopicCov, result.topCoverage)
    const expected = q.expected
    const isHit = (source: string) => expected.includes(source)
    if (result.relevant && isHit(result.hits[0].source)) hit1++
    if (result.relevant && top3.some((h) => isHit(h.source))) {
      hit3++
    } else {
      const got = result.relevant ? top3.map((h) => h.source).join(', ') : `nothing relevant (score ${result.topScore.toFixed(2)})`
      misses.push(`${q.id}: "${q.question}" expected ${expected.join(' | ')}, got ${got}`)
    }
  }

  console.log(`   hit@1      ${pct(hit1, onTopic.length)} (${hit1}/${onTopic.length})`)
  console.log(`   hit@3      ${pct(hit3, onTopic.length)} (${hit3}/${onTopic.length})`)
  console.log(`   off-topic  ${rejected}/${offTopic.length} rejected`)
  if (onTopic.length && offTopic.length) {
    console.log(`   score      lowest on-topic ${lowestOnTopic.toFixed(2)} · highest off-topic ${highestOffTopic.toFixed(2)}`)
    console.log(`   coverage   lowest on-topic ${lowestOnTopicCov.toFixed(2)} · highest off-topic ${highestOffTopicCov.toFixed(2)}`)
  }
  if (misses.length) {
    console.log('   misses:')
    for (const m of misses) console.log(`     - ${m}`)
  }
  return hit3 / Math.max(onTopic.length, 1) >= HIT3_TARGET && rejected === offTopic.length
}

const tuning = readJson<QuestionFile>('knowledge/eval/questions.json').questions
const heldout = readJson<QuestionFile>('knowledge/eval/heldout.json').questions

const shownOverrides = Object.entries(overrides).map(([key, value]) => ` · ${key} ${value}`).join('')
console.log(`eval:retrieval · ${chunks.length} chunks${shownOverrides}`)
const tuningPass = await evaluate('tuning (questions.json)', retriever, tuning)
const heldoutPass = await evaluate('held-out (heldout.json)', retriever, heldout)

const gated = heldout.length > 0 ? tuningPass && heldoutPass : tuningPass
console.log(
  `\n${gated ? 'PASS' : 'FAIL'}: target hit@3 >= ${HIT3_TARGET * 100}% and all off-topic rejected` +
    (heldout.length > 0 ? ' (tuning and held-out)' : ' (tuning only; held-out set is empty)'),
)
process.exit(gated ? 0 : 1)
