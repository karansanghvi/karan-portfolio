import { tokenize } from './tokenize.ts'

/**
 * Recruiter wording → words the knowledge base actually uses. Keys and
 * values are plain words; both go through the same tokenizer as the
 * documents. Applied to the question only. Mostly words the knowledge base
 * lacks or barely uses (plus the android/ml/llm/frontend basics); a word it
 * already uses needs no synonym.
 */
const SYNONYMS: Record<string, string> = {
  // skills and stacks
  android: 'kotlin mobile',
  ios: 'mobile react native xcode',
  ml: 'machine learning',
  llm: 'ai',
  genai: 'llm ai',
  gpt: 'llm openai',
  frontend: 'react',
  fullstack: 'full stack react node',
  devops: 'docker ci cd',
  vision: 'facial expression',
  emotion: 'mood facial',
  capstone: 'final year degree project',
  // experience and education: job wording → the words the notes use
  work: 'experience intern role',
  job: 'experience intern role',
  employer: 'experience intern role',
  company: 'experience intern role',
  study: 'education degree university',
  college: 'education university',
  grade: 'gpa cgpa',
  // availability
  hire: 'roles open work',
  hiring: 'roles open work',
  availability: 'start roles',
  // "who is Karan?"
  who: 'profile',
}

const EXPANSIONS = new Map<string, string[]>(
  Object.entries(SYNONYMS).map(([key, value]) => [tokenize(key)[0], tokenize(value)]),
)

/** Extra query terms for one question token (not including the token itself). */
export function expansionsFor(token: string): string[] {
  return EXPANSIONS.get(token) ?? []
}
