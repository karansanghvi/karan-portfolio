import { useEffect, useSyncExternalStore } from 'react'
import { liveGithubEndpoint } from '../data/liveGithub'
import type { LiveGithubData } from '../data/types'

export type LiveGithubState =
  | { status: 'idle' | 'loading' | 'error' }
  | { status: 'ready'; data: LiveGithubData }

/*
 * One request per page load, shared by the status bar and the Live tab.
 * Errors (including `npm run dev`, which has no /api/github) leave it in
 * 'error'; nothing retries until the next page load.
 */
let state: LiveGithubState = { status: 'idle' }
const listeners = new Set<() => void>()

function setState(next: LiveGithubState) {
  state = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Light shape check, so an unexpected body (an HTML fallback page, say) counts as an error. */
function isLiveGithubData(value: unknown): value is LiveGithubData {
  const v = value as LiveGithubData | null
  return !!v && Array.isArray(v.commits) && Array.isArray(v.contributions) && (v.lastPush === null || typeof v.lastPush?.repo === 'string')
}

function load() {
  if (state.status !== 'idle') return
  setState({ status: 'loading' })
  fetch(liveGithubEndpoint, { headers: { Accept: 'application/json' } })
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
    .then((body: unknown) => {
      if (!isLiveGithubData(body)) throw new Error('unexpected response')
      setState({ status: 'ready', data: body })
    })
    .catch(() => setState({ status: 'error' }))
}

/** The live GitHub feed. Starts the (single) request once `start` is true. */
export function useLiveGithub(start = true): LiveGithubState {
  const current = useSyncExternalStore(subscribe, () => state)
  useEffect(() => {
    if (start) load()
  }, [start])
  return current
}
