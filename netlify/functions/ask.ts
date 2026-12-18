/**
 * POST /api/ask: Ask Karan, answered by Triage from the knowledge base.
 * The logic lives in netlify/lib/ask/handler.ts; this file wires in the
 * real dependencies.
 *
 * Secrets (Netlify env vars, Functions scope): TRIAGE_API_KEY (only sent to
 * api.gettriage.dev, never logged or returned) and ASK_IP_SALT (hashes
 * visitor IPs for the hourly limit; raw IPs are never stored).
 * ASK_LOG_QUESTIONS=false turns off logging of (masked) question text.
 */
import { getStore } from '@netlify/blobs'
import chunkFile from '../lib/rag/chunks.json' with { type: 'json' }
import { createAskHandler, type AskContext } from '../lib/ask/handler.ts'
import { BlobLimiter } from '../lib/ask/limits.ts'
import { createAskRetriever } from '../lib/rag/ask-retriever.ts'
import type { ChunkFile, Retriever } from '../lib/rag/types.ts'

const knowledge = chunkFile as ChunkFile
// Starts loading at cold start (hybrid if the embedding model shipped, else
// BM25 only; logs which), so it overlaps with the first request.
const ready = createAskRetriever(knowledge)
const retriever: Retriever = { retrieve: async (question, k) => (await ready).retriever.retrieve(question, k) }

export default async (req: Request, context: AskContext): Promise<Response> => {
  const handle = createAskHandler({
    fetch,
    retriever,
    pinned: knowledge.pinned,
    limiter: new BlobLimiter(getStore({ name: 'ask-limits', consistency: 'strong' })),
    env: process.env,
  })
  return handle(req, context)
}

export const config = {
  path: '/api/ask',
  // Flood guard in front of the function; the friendly hourly/daily limits are in the handler.
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] },
}
