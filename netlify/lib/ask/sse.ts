/** The events /api/ask streams to the browser (our own format, not Triage's). */
export type Source = { label: string; url?: string }

export type AskEvent =
  | { event: 'meta'; data: { requestId: string; sources: Source[] } }
  | { event: 'delta'; data: { text: string } }
  | {
      event: 'done'
      data: {
        model: string | null
        tier: string | null
        cost: number | null
        strongCost: number | null
        saved: number | null
        /** The free "not in my notes" answer (no Triage call). */
        fallback?: true
        /** The answer is a refusal or "not in my notes": the front end hides sources and routing. */
        declined?: true
      }
    }
  | { event: 'error'; data: { code: 'unavailable' | 'timeout' } }

const encoder = new TextEncoder()

export function encodeEvent(e: AskEvent): Uint8Array {
  return encoder.encode(`event: ${e.event}\ndata: ${JSON.stringify(e.data)}\n\n`)
}

export const SSE_HEADERS = {
  'Content-Type': 'text/event-stream; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
}
