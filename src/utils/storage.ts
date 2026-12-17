/** Flags kept for this page load when localStorage isn't available (private mode, blocked). */
const memory = new Set<string>()

/** True if `key` was set by setFlag, in this or an earlier visit. Never throws. */
export function getFlag(key: string): boolean {
  if (memory.has(key)) return true
  try {
    return window.localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

/** Remembers `key` across visits if storage works, else for this page load. Never throws. */
export function setFlag(key: string): void {
  memory.add(key)
  try {
    window.localStorage.setItem(key, '1')
  } catch {
    // Storage unavailable: the in-memory flag covers this page load.
  }
}
