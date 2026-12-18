/**
 * Typo tolerance: a query word the index has never seen is matched to the
 * closest index word ("leetradr" → "leetradar"). Only for words of 5+
 * letters (shorter words have too many neighbours), within 1 edit for 5–7
 * letters and 2 edits for 8+.
 */
export const MIN_TYPO_LENGTH = 5

export const maxEditsFor = (length: number) => (length >= 8 ? 2 : 1)

/** Optimal string alignment distance (insert, delete, substitute, swap neighbours), or max + 1 once it exceeds `max`. */
export function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  const rows: number[][] = []
  for (let i = 0; i <= a.length; i++) {
    rows.push(new Array<number>(b.length + 1).fill(0))
    rows[i][0] = i
  }
  for (let j = 0; j <= b.length; j++) rows[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let d = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, rows[i - 2][j - 2] + 1)
      rows[i][j] = d
      rowMin = Math.min(rowMin, d)
    }
    if (rowMin > max) return max + 1
  }
  return rows[a.length][b.length]
}

/**
 * The closest known word for an unknown one, or null. Ties go to the word
 * that appears in more chunks (`df`), then alphabetically, so the result is
 * stable.
 */
export function correctTypo(word: string, df: Map<string, number>): string | null {
  if (word.length < MIN_TYPO_LENGTH || df.has(word) || /^\d+$/.test(word)) return null
  const max = maxEditsFor(word.length)
  let best: { term: string; distance: number; df: number } | null = null
  for (const [term, count] of df) {
    if (term.length < MIN_TYPO_LENGTH - 1) continue
    const distance = editDistance(word, term, max)
    if (distance > max) continue
    if (
      !best ||
      distance < best.distance ||
      (distance === best.distance && (count > best.df || (count === best.df && term < best.term)))
    ) {
      best = { term, distance, df: count }
    }
  }
  return best?.term ?? null
}
