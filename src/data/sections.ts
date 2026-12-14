import type { Section } from './types'

/** The 8 page sections, in order. Drives the file tabs, scroll tracking and speech bubbles. */
export const sections: Section[] = [
  {
    id: 'hero',
    file: 'hero.tsx',
    dot: '#7AB8FF',
    bubble: "Hello coders! I'm Karan",
  },
  {
    id: 'about',
    file: 'about.md',
    dot: '#5EEAD4',
    bubble: 'Get to know me',
    label: '// 02 — about.md',
    heading: [
      { text: 'const', color: '#C3A6FF' },
      { text: ' ' },
      { text: 'aboutMe', color: '#7AB8FF' },
      { text: ' = {' },
    ],
    closing: '}',
  },
  {
    id: 'skills',
    file: 'skills.json',
    dot: '#FFB454',
    bubble: 'My toolkit',
    label: '// 03 — skills.json',
    heading: [
      { text: 'import', color: '#C3A6FF' },
      { text: ' ' },
      { text: '{ skills }', color: '#FFB454' },
    ],
  },
  {
    id: 'education',
    file: 'education.yml',
    dot: '#FF8FB1',
    bubble: 'Where I studied',
    label: '// 04 — education.yml',
    heading: [{ text: 'cat', color: '#C3A6FF' }, { text: ' education.yml' }],
  },
  {
    id: 'experience',
    file: 'experience.log',
    dot: '#C3A6FF',
    bubble: "Where I've worked",
    label: '// 05 — experience.log',
    heading: [
      { text: 'git', color: '#C3A6FF' },
      { text: ' log ' },
      { text: 'experience.log', color: '#FFB454' },
    ],
  },
  {
    id: 'projects',
    file: 'projects/',
    dot: '#A6E3A1',
    bubble: "Things I've built",
    label: '// 06 — projects/',
    heading: [
      { text: 'ls', color: '#C3A6FF' },
      { text: ' ' },
      { text: '-la', color: '#FFB454' },
      { text: ' ./projects' },
    ],
    intro: "Things I've built and shipped, from LLM tooling to production SaaS.",
  },
  {
    id: 'ask',
    file: 'ask_karan.py',
    dot: '#FFB454',
    bubble: 'Ask me anything!',
    label: '// 07 — ask_karan.py',
    heading: [
      { text: 'await', color: '#C3A6FF' },
      { text: ' karan.' },
      { text: 'ask', color: '#7AB8FF' },
      { text: '(' },
      { text: '"…"', color: '#A6E3A1' },
      { text: ')' },
    ],
    intro:
      "A small RAG assistant over my resume and project notes, routed through Triage. Ask it what you'd ask me in a first screen.",
  },
  {
    id: 'contact',
    file: 'contact.sh',
    dot: '#E2E8F0',
    bubble: "Let's build together!",
    label: '// 08 — contact.sh',
    heading: [
      { text: "Let's build " },
      { text: 'something', color: '#5EEAD4' },
      { text: '.' },
    ],
  },
]
