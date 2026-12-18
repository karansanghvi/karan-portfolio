import { tokenize } from './tokenize.ts'

/**
 * Recruiter wording → words the knowledge base actually uses. Keys and
 * values are plain words; both go through the same tokenizer as the
 * documents. Applied to the question only.
 */
const SYNONYMS: Record<string, string> = {
  // skills and stacks
  android: 'kotlin mobile',
  ios: 'mobile react native xcode',
  mobile: 'android kotlin react native',
  ml: 'machine learning',
  ai: 'machine learning llm',
  llm: 'ai',
  genai: 'llm ai',
  gpt: 'llm openai',
  frontend: 'react',
  backend: 'node express fastapi',
  fullstack: 'full stack react node',
  devops: 'docker ci cd',
  database: 'postgresql mysql firebase',
  sql: 'postgresql mysql',
  vision: 'facial expression',
  emotion: 'mood facial',
  detection: 'detect',
  recommendation: 'recommend',
  accurate: 'auc roc hit rate',
  accuracy: 'auc roc hit rate',
  metric: 'auc roc hit rate',
  capstone: 'final year degree project',
  // experience and education
  job: 'work experience',
  company: 'work experience',
  employer: 'work experience',
  teach: 'teaching assistant',
  ta: 'teaching assistant',
  study: 'education degree university',
  school: 'education university',
  college: 'education university',
  degree: 'education',
  grade: 'gpa cgpa',
  // availability, location, contact
  hire: 'roles open work',
  hiring: 'roles open work',
  available: 'start roles',
  availability: 'start roles',
  start: 'available',
  relocate: 'relocation locations',
  remote: 'hybrid site locations',
  location: 'locations based',
  reach: 'contact email',
  email: 'contact',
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
