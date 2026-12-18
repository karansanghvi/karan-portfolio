import { askKaran } from '../data/askKaran'

export interface OfflineAnswer {
  text: string
  /** Knowledge-base source label, or null for the no-match fallback. */
  source: string | null
}

/**
 * Offline Ask Karan answer, used when /api/ask is unreachable: lowercase the
 * question, walk the rules in order, first rule with any keyword as a
 * substring wins; otherwise the fallback.
 */
export function answerFor(question: string): OfflineAnswer {
  const q = question.toLowerCase()
  const { rules, answers, fallback } = askKaran
  const rule = rules.find((r) => r.keywords.some((k) => q.includes(k)))
  if (!rule) return { text: fallback.text, source: null }
  const answer = answers[rule.answer]
  return { text: answer.text, source: answer.source }
}
