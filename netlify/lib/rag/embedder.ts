/**
 * Sentence embeddings with all-MiniLM-L6-v2 run locally in WASM
 * (onnxruntime-web): tokenize, run the model, mean-pool over tokens,
 * normalize. Used at build time (chunk vectors) and in the ask function
 * (question vectors). No network, no key.
 */
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { Tokenizer } from '@huggingface/tokenizers'
import * as ort from 'onnxruntime-web'
import type { Chunk } from './types.ts'

/** MiniLM was trained on short texts; chunks are well under this. */
const MAX_TOKENS = 256

export type Embedder = {
  dim: number
  embed(text: string): Promise<Float32Array>
}

const int64 = (values: number[]) => BigInt64Array.from(values, (v) => BigInt(v))

export async function loadEmbedder(modelDir: string): Promise<Embedder> {
  // Absolute: onnxruntime-web imports its WASM loader from this path, and a
  // relative one would be read as a package name.
  const dir = resolve(modelDir)
  ort.env.wasm.numThreads = 1
  ort.env.wasm.wasmPaths = `${dir}/`
  const tokenizer = new Tokenizer(
    JSON.parse(readFileSync(join(dir, 'tokenizer.json'), 'utf8')),
    JSON.parse(readFileSync(join(dir, 'tokenizer_config.json'), 'utf8')),
  )
  const session = await ort.InferenceSession.create(readFileSync(join(dir, 'model_quantized.onnx')), {
    executionProviders: ['wasm'],
    graphOptimizationLevel: 'all',
  })
  const output = session.outputNames[0]

  async function embed(text: string): Promise<Float32Array> {
    const ids = tokenizer.encode(text).ids.slice(0, MAX_TOKENS)
    const n = ids.length
    const feeds: Record<string, ort.Tensor> = {
      input_ids: new ort.Tensor('int64', int64(ids), [1, n]),
      attention_mask: new ort.Tensor('int64', int64(ids.map(() => 1)), [1, n]),
    }
    if (session.inputNames.includes('token_type_ids')) {
      feeds.token_type_ids = new ort.Tensor('int64', int64(ids.map(() => 0)), [1, n])
    }
    const result = await session.run(feeds)
    const hidden = result[output]
    const data = hidden.data as Float32Array
    const size = hidden.dims[2]
    const vector = new Float32Array(size)
    for (let t = 0; t < n; t++) for (let d = 0; d < size; d++) vector[d] += data[t * size + d] / n
    return normalize(vector)
  }

  const dim = (await embed('warm up')).length
  return { dim, embed }
}

export function normalize(vector: Float32Array): Float32Array {
  let sum = 0
  for (const x of vector) sum += x * x
  const norm = Math.sqrt(sum) || 1
  return vector.map((x) => x / norm)
}

/** Dot product; vectors are normalized, so this is cosine similarity. */
export function cosine(a: Float32Array, b: Float32Array): number {
  let sum = 0
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i]
  return sum
}

export const encodeVector = (v: Float32Array) => Buffer.from(v.buffer, v.byteOffset, v.byteLength).toString('base64')

export function decodeVector(base64: string): Float32Array {
  const bytes = Buffer.from(base64, 'base64')
  return new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength))
}

/** Which chunks the vectors belong to: changes whenever a chunk id or text changes. */
export function chunksHash(chunks: Chunk[]): string {
  const hash = createHash('sha256')
  for (const c of chunks) hash.update(`${c.id}\n${c.text}\n\0`)
  return hash.digest('hex')
}
