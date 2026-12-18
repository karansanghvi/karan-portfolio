/**
 * The embedding model for hybrid retrieval: all-MiniLM-L6-v2, quantized
 * ONNX, pinned to one Hugging Face revision and checked by SHA-256.
 * scripts/fetch-model.ts downloads it at build (cached in
 * node_modules/.cache, which Netlify keeps between builds) and copies it,
 * with the onnxruntime-web WASM runtime, into MODEL_DIR. The ask function
 * ships MODEL_DIR via netlify.toml's included_files.
 */
export const MODEL_ID = 'Xenova/all-MiniLM-L6-v2'
export const MODEL_REVISION = '751bff37182d3f1213fa05d7196b954e230abad9'

export type ModelFile = { path: string; name: string; sha256: string }

export const MODEL_FILES: ModelFile[] = [
  { path: 'onnx/model_quantized.onnx', name: 'model_quantized.onnx', sha256: 'afdb6f1a0e45b715d0bb9b11772f032c399babd23bfc31fed1c170afc848bdb1' },
  { path: 'tokenizer.json', name: 'tokenizer.json', sha256: 'da0e79933b9ed51798a3ae27893d3c5fa4a201126cef75586296df9b4d2c62a0' },
  { path: 'tokenizer_config.json', name: 'tokenizer_config.json', sha256: '9261e7d79b44c8195c1cada2b453e55b00aeb81e907a6664974b4d7776172ab3' },
]

/** The only onnxruntime-web files needed at run time (single-threaded SIMD WASM). */
export const WASM_FILES = ['ort-wasm-simd-threaded.wasm', 'ort-wasm-simd-threaded.mjs']

/** Relative to the project root (and to the function's root at run time). */
export const MODEL_DIR = 'netlify/lib/rag/model'
export const EMBEDDINGS_FILE = 'embeddings.json'

/** Precomputed chunk vectors, written by scripts/embed-chunks.ts. */
export type EmbeddingsFile = {
  model: string
  revision: string
  dim: number
  /** SHA-256 of the chunk ids and texts the vectors were made from. */
  chunksHash: string
  /** Chunk id → base64 of a normalized Float32Array. */
  vectors: Record<string, string>
}
