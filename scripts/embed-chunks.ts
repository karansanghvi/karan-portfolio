/**
 * Precomputes one embedding per chunk into netlify/lib/rag/model/embeddings.json.
 * Skips the work when the vectors already match the current chunks and
 * model revision. Without the model it warns and exits 0 (BM25 only).
 */
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { chunksHash, encodeVector, loadEmbedder } from '../netlify/lib/rag/embedder.ts'
import { EMBEDDINGS_FILE, MODEL_DIR, MODEL_FILES, MODEL_ID, MODEL_REVISION, type EmbeddingsFile } from '../netlify/lib/rag/model-files.ts'
import type { ChunkFile } from '../netlify/lib/rag/types.ts'

const ROOT = join(import.meta.dirname, '..')
const DIR = join(ROOT, MODEL_DIR)
const OUT = join(DIR, EMBEDDINGS_FILE)

const { chunks } = JSON.parse(readFileSync(join(ROOT, 'netlify/lib/rag/chunks.json'), 'utf8')) as ChunkFile
const hash = chunksHash(chunks)

if (!MODEL_FILES.every((f) => existsSync(join(DIR, f.name)))) {
  rmSync(OUT, { force: true })
  console.warn('embed-chunks: WARNING: no model; skipping chunk vectors (/api/ask will use BM25 only)')
  process.exit(0)
}

if (existsSync(OUT)) {
  const current = JSON.parse(readFileSync(OUT, 'utf8')) as EmbeddingsFile
  if (current.chunksHash === hash && current.revision === MODEL_REVISION) {
    console.log(`embed-chunks: ${chunks.length} vectors up to date`)
    process.exit(0)
  }
}

const started = Date.now()
try {
  const embedder = await loadEmbedder(DIR)
  const vectors: Record<string, string> = {}
  for (const chunk of chunks) vectors[chunk.id] = encodeVector(await embedder.embed(chunk.text))
  const file: EmbeddingsFile = { model: MODEL_ID, revision: MODEL_REVISION, dim: embedder.dim, chunksHash: hash, vectors }
  writeFileSync(OUT, `${JSON.stringify(file)}\n`)
  console.log(`embed-chunks: ${chunks.length} vectors (${embedder.dim}-d) in ${Date.now() - started} ms → ${relative(ROOT, OUT)}`)
} catch (error) {
  rmSync(OUT, { force: true })
  console.warn(`embed-chunks: WARNING: embedding failed (${error instanceof Error ? error.message : String(error)}); /api/ask will use BM25 only`)
}
