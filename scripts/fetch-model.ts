/**
 * Puts the embedding model and the WASM runtime into netlify/lib/rag/model.
 * Downloads each model file once (pinned revision, SHA-256 checked) into
 * node_modules/.cache/ask-model/<revision>, which Netlify keeps between
 * builds with the rest of node_modules.
 *
 * If anything fails, it warns loudly and exits 0: the build goes on and
 * /api/ask uses BM25 only (it logs which mode is active at start).
 */
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { EMBEDDINGS_FILE, MODEL_DIR, MODEL_FILES, MODEL_ID, MODEL_REVISION, WASM_FILES } from '../netlify/lib/rag/model-files.ts'

const ROOT = join(import.meta.dirname, '..')
const CACHE_DIR = join(ROOT, 'node_modules/.cache/ask-model', MODEL_REVISION)
const OUT_DIR = join(ROOT, MODEL_DIR)
const DOWNLOAD_TIMEOUT_MS = 120_000

const sha256 = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex')

function warn(reason: string) {
  const line = '!'.repeat(78)
  console.warn(`\n${line}\nfetch-model: WARNING: ${reason}\nfetch-model: continuing WITHOUT embeddings; /api/ask will use BM25 only.\n${line}\n`)
  // Remove model files so nothing half-copied ships; chunk vectors go too.
  for (const f of [...MODEL_FILES.map((m) => m.name), ...WASM_FILES, EMBEDDINGS_FILE]) rmSync(join(OUT_DIR, f), { force: true })
}

async function cached(file: (typeof MODEL_FILES)[number]): Promise<string> {
  const target = join(CACHE_DIR, file.name)
  if (existsSync(target) && sha256(readFileSync(target)) === file.sha256) return 'cached'
  const url = `https://huggingface.co/${MODEL_ID}/resolve/${MODEL_REVISION}/${file.path}`
  const res = await fetch(url, { signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) })
  if (!res.ok) throw new Error(`${file.name}: HTTP ${res.status}`)
  const bytes = new Uint8Array(await res.arrayBuffer())
  const actual = sha256(bytes)
  if (actual !== file.sha256) throw new Error(`${file.name}: SHA-256 mismatch (got ${actual.slice(0, 12)}…)`)
  mkdirSync(CACHE_DIR, { recursive: true })
  writeFileSync(target, bytes)
  return `downloaded ${(bytes.length / 1e6).toFixed(1)} MB`
}

try {
  const results: string[] = []
  for (const file of MODEL_FILES) results.push(`${file.name} ${await cached(file)}`)
  mkdirSync(OUT_DIR, { recursive: true })
  for (const file of MODEL_FILES) copyFileSync(join(CACHE_DIR, file.name), join(OUT_DIR, file.name))
  const ortDist = dirname(createRequire(import.meta.url).resolve('onnxruntime-web'))
  for (const name of WASM_FILES) copyFileSync(join(ortDist, name), join(OUT_DIR, name))
  console.log(`fetch-model: ${MODEL_ID}@${MODEL_REVISION.slice(0, 7)} ready (${results.join(', ')})`)
} catch (error) {
  warn(error instanceof Error ? error.message : String(error))
}
