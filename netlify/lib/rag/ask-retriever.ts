/**
 * The retriever /api/ask uses: hybrid (BM25 + embeddings) when the model
 * and up-to-date chunk vectors are present, otherwise BM25 only. Never
 * throws: a missing or broken model means BM25 only, logged once.
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { chunksHash, decodeVector, loadEmbedder } from './embedder.ts'
import { HybridRetriever, type HybridOptions } from './hybrid.ts'
import { EMBEDDINGS_FILE, MODEL_DIR, MODEL_REVISION, type EmbeddingsFile } from './model-files.ts'
import type { Bm25Options } from './bm25.ts'
import { createRetriever } from './retriever.ts'
import type { ChunkFile, Retriever } from './types.ts'

export type RetrievalMode = 'hybrid' | 'bm25-only'

export type AskRetrieverOptions = {
  /** Defaults to MODEL_DIR under the function root (LAMBDA_TASK_ROOT) or the working directory. */
  modelDir?: string
  hybrid?: HybridOptions
  bm25?: Bm25Options
  /** Skip embeddings (for comparisons in the eval scripts). */
  bm25Only?: boolean
  log?: (line: string) => void
}

export const defaultModelDir = () => join(process.env.LAMBDA_TASK_ROOT ?? process.cwd(), MODEL_DIR)

export async function createAskRetriever(
  chunkFile: ChunkFile,
  options: AskRetrieverOptions = {},
): Promise<{ retriever: Retriever; mode: RetrievalMode; reason?: string }> {
  const log = options.log ?? ((line: string) => console.log(line))
  const bm25 = createRetriever(chunkFile.chunks, options.bm25)
  const dir = options.modelDir ?? defaultModelDir()
  const started = Date.now()
  const fallback = (reason: string) => {
    log(JSON.stringify({ fn: 'ask', retrieval: 'bm25-only', reason }))
    return { retriever: bm25, mode: 'bm25-only' as const, reason }
  }

  if (options.bm25Only) return fallback('bm25 only requested')
  const embeddingsPath = join(dir, EMBEDDINGS_FILE)
  if (!existsSync(embeddingsPath)) return fallback('no embeddings file')
  try {
    const file = JSON.parse(readFileSync(embeddingsPath, 'utf8')) as EmbeddingsFile
    if (file.revision !== MODEL_REVISION) return fallback('embeddings made with another model revision')
    if (file.chunksHash !== chunksHash(chunkFile.chunks)) return fallback('embeddings are stale (chunks changed)')
    const vectors = new Map(Object.entries(file.vectors).map(([id, v]) => [id, decodeVector(v)]))
    const embedder = await loadEmbedder(dir)
    log(JSON.stringify({ fn: 'ask', retrieval: 'hybrid', loadMs: Date.now() - started, vectors: vectors.size }))
    return { retriever: new HybridRetriever(bm25, embedder, chunkFile.chunks, vectors, options.hybrid), mode: 'hybrid' }
  } catch (error) {
    return fallback(`model failed to load (${error instanceof Error ? error.message.slice(0, 120) : 'unknown'})`)
  }
}
