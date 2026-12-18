/**
 * Hybrid retrieval: BM25 (exact words, names, numbers) and embeddings
 * (meaning, other wording), combined by reciprocal rank fusion. Each list
 * contributes 1 / (RRF_K + rank) per chunk; scores are not mixed directly,
 * so the two scales never need calibrating against each other.
 */
import { cosine, type Embedder } from './embedder.ts'
import { DEFAULT_K } from './bm25.ts'
import type { Chunk, RetrievalResult, Retriever, ScoredChunk } from './types.ts'

export type HybridOptions = {
  /** RRF damping: higher flattens the difference between ranks. */
  rrfK?: number
  /** How many of each list's best chunks take part in the fusion. */
  candidates?: number
  /** Weight of the embedding list relative to BM25's. */
  embeddingWeight?: number
  /**
   * Below this best cosine (and below the BM25 floor), the question matches
   * nothing: the same "obvious garbage" role as the BM25 floor. Off-topic
   * questions are still declined by the LLM.
   */
  cosineFloor?: number
}

export const DEFAULT_HYBRID_OPTIONS: Required<HybridOptions> = {
  rrfK: 60,
  candidates: 20,
  embeddingWeight: 1,
  cosineFloor: 0.2,
}

export class HybridRetriever implements Retriever {
  private readonly bm25: Retriever
  private readonly embedder: Pick<Embedder, 'embed'>
  private readonly entries: { chunk: Chunk; vector: Float32Array }[]
  private readonly options: Required<HybridOptions>

  constructor(bm25: Retriever, embedder: Pick<Embedder, 'embed'>, chunks: Chunk[], vectors: Map<string, Float32Array>, options: HybridOptions = {}) {
    this.bm25 = bm25
    this.embedder = embedder
    this.options = { ...DEFAULT_HYBRID_OPTIONS, ...options }
    this.entries = chunks.flatMap((chunk) => {
      const vector = vectors.get(chunk.id)
      return vector ? [{ chunk, vector }] : []
    })
  }

  async retrieve(question: string, k = DEFAULT_K): Promise<RetrievalResult> {
    const { rrfK, candidates, embeddingWeight, cosineFloor } = this.options
    const [keyword, queryVector] = await Promise.all([this.bm25.retrieve(question, candidates), this.embedder.embed(question)])

    const byMeaning = this.entries
      .map((e) => ({ chunk: e.chunk, similarity: cosine(queryVector, e.vector) }))
      .sort((a, b) => b.similarity - a.similarity)
    const topCosine = byMeaning[0]?.similarity ?? 0

    const fused = new Map<string, { chunk: Chunk; score: number }>()
    const add = (chunk: Chunk, rank: number, weight: number) => {
      const entry = fused.get(chunk.id) ?? { chunk, score: 0 }
      entry.score += weight / (rrfK + rank)
      fused.set(chunk.id, entry)
    }
    keyword.hits.forEach((h, i) => add(h, i + 1, 1))
    byMeaning.slice(0, candidates).forEach((m, i) => add(m.chunk, i + 1, embeddingWeight))

    const relevant = keyword.relevant || topCosine >= cosineFloor
    const hits: ScoredChunk[] = relevant
      ? [...fused.values()]
          .sort((a, b) => b.score - a.score)
          .slice(0, k)
          .map((f) => ({ ...f.chunk, score: f.score }))
      : []
    return { relevant, hits, topScore: keyword.topScore, topCoverage: keyword.topCoverage, topCosine }
  }
}
