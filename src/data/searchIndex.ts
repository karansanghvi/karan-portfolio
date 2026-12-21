import { resumeUrl } from './profile'
import type { SearchEntry } from './types'

export const searchLabels = {
  /** Short enough to fit beside the ⌘K / Ctrl K keycap in the input. */
  placeholder: 'search projects, skills…',
  inputAriaLabel: 'Search the portfolio',
  emptyHint: 'jump to anything · Enter opens the first result',
  resultSingular: ' result',
  resultPlural: ' results',
  resultsAriaLabel: 'Search results',
  /** Read after a file result's name (it opens in a new tab). */
  newTab: '(opens in a new tab)',
}

/** What the Search panel can find. Matches against `${label} ${keywords}`, lowercased. */
export const searchIndex: SearchEntry[] = [
  { label: 'Home', kind: 'section', path: 'hero.tsx', target: 'hero', keywords: 'hero intro karan sanghvi' },
  { label: 'About me', kind: 'section', path: 'about.md', target: 'about', keywords: 'about bio seattle' },
  { label: 'Skills', kind: 'section', path: 'skills.json', target: 'skills', keywords: 'skills stack languages' },
  { label: 'Education', kind: 'section', path: 'education.yml', target: 'education', keywords: 'education northeastern somaiya diploma polytechnic gpa' },
  { label: 'Experience', kind: 'section', path: 'experience.log', target: 'experience', keywords: 'experience work hitachi freelance ta teaching intern' },
  { label: 'Projects', kind: 'section', path: 'projects/', target: 'projects', keywords: 'projects work built' },
  { label: 'Ask Karan', kind: 'section', path: 'ask_karan.py', target: 'ask', keywords: 'ask chat rag ai terminal' },
  { label: 'Contact', kind: 'section', path: 'contact.sh', target: 'contact', keywords: 'contact email linkedin github hire' },

  { label: 'Triage', kind: 'project', path: 'projects/triage', target: 'proj-triage', keywords: 'llm router cost ai byok openai' },
  { label: 'LeetRadar', kind: 'project', path: 'projects/leetradar.py', target: 'proj-leetradar', keywords: 'ml leetcode lightgbm svm embeddings gemini' },
  { label: 'Sortitude', kind: 'project', path: 'projects/sortitude.ext', target: 'proj-sortitude', keywords: 'chrome extension gmail' },
  { label: 'AssetADD', kind: 'project', path: 'projects/assetadd.tsx', target: 'proj-assetadd', keywords: 'saas react node firestore client' },
  { label: 'CodeAtlas', kind: 'project', path: 'projects/codeatlas', target: 'proj-codeatlas', keywords: 'github analytics dashboard commits heatmap architecture graph postgresql' },
  { label: 'TC Detector', kind: 'project', path: 'projects/tc_detector.py', target: 'proj-tcdetector', keywords: 'technical credit cli java microservices architecture patterns tree-sitter claude anthropic research' },
  { label: 'Moodify', kind: 'project', path: 'projects/moodify.jsx', target: 'proj-moodify', keywords: 'music mood emotion spotify tensorflow face ai playlist' },
  { label: 'resume.pdf', kind: 'file', path: resumeUrl.slice(1), href: resumeUrl, keywords: 'resume cv pdf' },

  { label: 'Python', kind: 'skill', path: 'skills.json', target: 'skills', keywords: 'python ml' },
  { label: 'React', kind: 'skill', path: 'skills.json', target: 'skills', keywords: 'react frontend' },
  { label: 'Kotlin', kind: 'skill', path: 'skills.json', target: 'skills', keywords: 'kotlin android mobile' },
  { label: 'Node.js', kind: 'skill', path: 'skills.json', target: 'skills', keywords: 'node express backend' },
  { label: 'RAG & LLMs', kind: 'skill', path: 'skills.json', target: 'skills', keywords: 'rag llm ai' },
]
