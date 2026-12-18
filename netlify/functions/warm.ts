/**
 * POST /api/warm: wakes Triage (Render free plan) when a visitor opens the
 * site, by calling its health endpoint. No key, no model call, no cost.
 * Always 204 for allowed requests, so the browser never logs an error.
 */
import { createWarmHandler } from '../lib/warm/handlers.ts'

const handle = createWarmHandler({ fetch })

export default async (req: Request): Promise<Response> => handle(req)

export const config = {
  path: '/api/warm',
  // Same flood guard as /api/ask.
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] },
}
