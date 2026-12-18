/**
 * Fixed-window counters for the question limits. Keys are built by the
 * handler (`visitor/<hmac>/<hour>`, `daily/<day>`); no raw IPs anywhere.
 */
import type { Store } from '@netlify/blobs'

export interface Limiter {
  /** Counts one use of `key`; false (and not counted) if it is already at `limit`. */
  take(key: string, limit: number): Promise<boolean>
}

const MAX_ATTEMPTS = 5

/** Netlify Blobs counters with compare-and-set (ETag) writes, so concurrent requests can't both slip through. */
export class BlobLimiter implements Limiter {
  private readonly store: Store

  constructor(store: Store) {
    this.store = store
  }

  async take(key: string, limit: number): Promise<boolean> {
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const current = await this.store.getWithMetadata(key, { type: 'json', consistency: 'strong' })
      const count = typeof current?.data?.count === 'number' ? current.data.count : 0
      if (count >= limit) return false
      const result = current
        ? current.etag
          ? await this.store.setJSON(key, { count: count + 1 }, { onlyIfMatch: current.etag })
          : { modified: false }
        : await this.store.setJSON(key, { count: 1 }, { onlyIfNew: true })
      if (result.modified) return true
    }
    throw new Error('rate limit counter kept conflicting')
  }
}

/** For tests and local experiments. */
export class MemoryLimiter implements Limiter {
  readonly counts = new Map<string, number>()

  async take(key: string, limit: number): Promise<boolean> {
    const count = this.counts.get(key) ?? 0
    if (count >= limit) return false
    this.counts.set(key, count + 1)
    return true
  }
}
