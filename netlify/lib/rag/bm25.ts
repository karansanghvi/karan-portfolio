import { expansionsFor } from './synonyms.ts'
import { tokenize } from './tokenize.ts'
import { correctTypo } from './typos.ts'
import type { Chunk, RetrievalResult, Retriever, ScoredChunk } from './types.ts'

export type Bm25Options = {
  /** Term-frequency saturation. */
  k1?: number
  /** Length normalization. */
  b?: number
  /** Extra weight for title and heading words (on top of their count in the text). */
  fieldBoost?: number
  /** Weight of a synonym-expanded term relative to a word the visitor typed. */
  synonymWeight?: number
  /**
   * Best score below this means "nothing relevant": a low floor for obvious
   * garbage only. The retriever ranks; it does not judge relevance. Off-topic
   * questions are declined by the LLM, which answers only from the notes.
   */
  scoreFloor?: number
}

export const DEFAULT_BM25_OPTIONS: Required<Bm25Options> = {
  k1: 1.2,
  b: 0.75,
  fieldBoost: 1,
  synonymWeight: 0.5,
  // Well below the lowest on-topic top score in knowledge/eval/questions.json (2.80).
  scoreFloor: 1,
}

export const DEFAULT_K = 8

type IndexedChunk = { chunk: Chunk; tf: Map<string, number>; length: number }

/**
 * One word the visitor typed, with the synonyms it expands to. A word the
 * index has never seen is replaced by its closest index word (typo
 * tolerance); `typed` keeps what the visitor wrote.
 */
type QueryWord = { term: string; typed: string; expansions: string[] }

/** BM25 keyword retrieval with title/heading boosting and synonym expansion. */
export class Bm25Retriever implements Retriever {
  private readonly options: Required<Bm25Options>
  private readonly docs: IndexedChunk[]
  private readonly idf = new Map<string, number>()
  /** Chunks each word appears in: the vocabulary for typo tolerance. */
  private readonly df = new Map<string, number>()
  private readonly avgLength: number
  /** IDF of a word that appears in no chunk: unknown words weigh the most in coverage. */
  private readonly unseenIdf: number

  constructor(chunks: Chunk[], options: Bm25Options = {}) {
    this.options = { ...DEFAULT_BM25_OPTIONS, ...options }
    const { fieldBoost } = this.options

    this.docs = chunks.map((chunk) => {
      const tf = new Map<string, number>()
      const add = (tokens: string[], weight: number) => {
        for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + weight)
      }
      add(tokenize(chunk.text), 1)
      add(tokenize(`${chunk.title} ${chunk.heading}`), fieldBoost)
      let length = 0
      for (const n of tf.values()) length += n
      return { chunk, tf, length }
    })

    const n = this.docs.length
    this.avgLength = this.docs.reduce((sum, d) => sum + d.length, 0) / Math.max(n, 1)
    const df = this.df
    for (const d of this.docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1)
    for (const [t, count] of df) this.idf.set(t, Math.log(1 + (n - count + 0.5) / (count + 0.5)))
    this.unseenIdf = Math.log(1 + (n + 0.5) / 0.5)
  }

  private queryWords(question: string): QueryWord[] {
    const unique = [...new Set(tokenize(question))]
    return unique.map((typed) => {
      const term = correctTypo(typed, this.df) ?? typed
      return { term, typed, expansions: expansionsFor(term) }
    })
  }

  /** Scoring terms with weights: typed words 1, synonym expansions `synonymWeight`. */
  private queryTerms(words: QueryWord[]): Map<string, number> {
    const terms = new Map<string, number>()
    for (const w of words) for (const t of w.expansions) terms.set(t, this.options.synonymWeight)
    for (const w of words) terms.set(w.term, 1)
    return terms
  }

  /** IDF-weighted share of the typed words found in the chunk, directly or via a synonym (reported, never gated on). */
  private coverage(doc: IndexedChunk, words: QueryWord[]): number {
    let total = 0
    let covered = 0
    for (const w of words) {
      const weight = this.idf.get(w.term) ?? this.unseenIdf
      total += weight
      if (doc.tf.has(w.term) || w.expansions.some((t) => doc.tf.has(t))) covered += weight
    }
    return total === 0 ? 0 : covered / total
  }

  private score(doc: IndexedChunk, terms: Map<string, number>): number {
    const { k1, b } = this.options
    let score = 0
    for (const [term, weight] of terms) {
      const f = doc.tf.get(term)
      if (!f) continue
      const idf = this.idf.get(term) ?? 0
      score += weight * idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * doc.length) / this.avgLength)))
    }
    return score
  }

  async retrieve(question: string, k = DEFAULT_K): Promise<RetrievalResult> {
    const words = this.queryWords(question)
    const terms = this.queryTerms(words)
    const scored = this.docs
      .map((doc) => ({ doc, score: this.score(doc, terms) }))
      .filter((s) => s.score > 0)
      .sort((x, y) => y.score - x.score)

    const best = scored[0]
    const topScore = best?.score ?? 0
    const topCoverage = best ? this.coverage(best.doc, words) : 0
    const relevant = topScore >= this.options.scoreFloor
    const hits: ScoredChunk[] = relevant
      ? scored.slice(0, k).map((s) => ({ ...s.doc.chunk, score: s.score }))
      : []
    return { relevant, hits, topScore, topCoverage }
  }
}
