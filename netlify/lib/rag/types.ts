/** One self-contained piece of the knowledge base (one ## section, or part of a long one). */
export type Chunk = {
  /** Stable id: `<file path without .md>#<heading slug>`, e.g. `projects/triage#what-triage-is`. */
  id: string
  /** Source label shown in the answer's source tag, from front matter (e.g. `projects/triage.md`). */
  source: string
  /** Optional link: the project's repo/site or the section on the portfolio. */
  url?: string
  /** File title from front matter. */
  title: string
  /** The ## heading the chunk came from. */
  heading: string
  /** `${title} — ${heading}` followed by the section text, so the chunk stands on its own. */
  text: string
}

/** The generated chunks.json file. */
export type ChunkFile = {
  /** Searchable chunks only (the pinned summary is not counted). */
  count: number
  chunks: Chunk[]
  /** The profile summary: never searched, sent to the model with every question. */
  pinned?: Chunk
}

export type ScoredChunk = Chunk & { score: number }

export type RetrievalResult = {
  /** False only when the best match is below the score floor ("nothing relevant"). */
  relevant: boolean
  /** Best matches first; empty when `relevant` is false. */
  hits: ScoredChunk[]
  /** The best raw score, kept for logging and tuning. */
  topScore: number
  /** Share of the question the best chunk covers (0–1). Information only; never used to reject. */
  topCoverage: number
  /** Best embedding similarity (hybrid retrieval only), for logging and tuning. */
  topCosine?: number
}

/**
 * What callers depend on: BM25 (bm25.ts) or hybrid BM25 + embeddings
 * (hybrid.ts), chosen by createAskRetriever (ask-retriever.ts).
 */
export interface Retriever {
  retrieve(question: string, k?: number): Promise<RetrievalResult>
}
