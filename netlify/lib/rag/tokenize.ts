/** Words too common to help ranking: English function words and question filler. */
const STOP_WORDS = new Set(
  (
    'a an and are as at be been but by can could did do does for from had has have he her his him how i ' +
    'if in into is it its me my of on or our she so than that the their them then there these they this ' +
    'to was we were what when where which whom why will with would you your yours ' +
    'tell about some also just like get got any all more most very much many ' +
    'please know want give show s t ' +
    // question filler: words a visitor adds that never identify a topic
    'kind type sort anything something ever really using use used done doing go'
  ).split(' '),
)

/**
 * Word forms the plural rule can't reach, mapped to one base form. Kept
 * small on purpose: only forms that appear in the knowledge base or in
 * common recruiter questions.
 */
const WORD_FORMS: Record<string, string> = {
  built: 'build',
  building: 'build',
  builds: 'build',
  worked: 'work',
  working: 'work',
  taught: 'teach',
  teaching: 'teach',
  studied: 'study',
  studying: 'study',
  proudest: 'proud',
  internship: 'intern',
  internships: 'intern',
  graduating: 'graduate',
  graduated: 'graduate',
}

/** Light normalization, applied the same way to documents and questions. */
export function stem(token: string): string {
  const form = WORD_FORMS[token]
  if (form) return form
  if (token.length > 4 && token.endsWith('ies')) return `${token.slice(0, -3)}y`
  if (token.length > 3 && token.endsWith('s') && !/(ss|us|is)$/.test(token)) return token.slice(0, -1)
  return token
}

/** Lowercase, split on anything that isn't a letter or digit, drop stop words, stem. */
export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 0 && !STOP_WORDS.has(t))
    .map(stem)
}
