import { askKaran } from '../data/askKaran'

export interface ScriptedAnswer {
  text: string
  /** Line under the answer; always ends with "demo response". */
  meta: string
}

/**
 * Scripted Ask Karan matching: lowercase the question, walk the rules in
 * order, first rule with any keyword as a substring wins; otherwise the
 * fallback. A real RAG backend replaces this after launch.
 */
export function answerFor(question: string): ScriptedAnswer {
  const q = question.toLowerCase()
  const { rules, answers, fallback, meta } = askKaran
  const rule = rules.find((r) => r.keywords.some((k) => q.includes(k)))
  if (!rule) return { text: fallback.text, meta: meta.fallback }
  const answer = answers[rule.answer]
  return { text: answer.text, meta: `${meta.retrievedPrefix}${answer.source}${meta.retrievedSuffix}` }
}
