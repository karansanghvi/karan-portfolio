import { Bm25Retriever, type Bm25Options } from './bm25.ts'
import type { Chunk, Retriever } from './types.ts'

export type { Chunk, ChunkFile, RetrievalResult, Retriever, ScoredChunk } from './types.ts'

/**
 * The one place callers get a retriever from. Today it is BM25; later this
 * can return a hybrid (BM25 + embeddings) behind the same interface.
 */
export function createRetriever(chunks: Chunk[], options?: Bm25Options): Retriever {
  return new Bm25Retriever(chunks, options)
}
