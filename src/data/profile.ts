import { githubProfileLabel, githubProfileUrl } from './github'
import type { Profile } from './types'

/** The resume PDF, served from public/. */
export const resumeUrl = '/Karan_Sanghvi_Resume.pdf'

export const profile: Profile = {
  name: { first: 'Karan', last: 'Sanghvi', full: 'Karan Sanghvi' },
  location: 'Seattle, WA',
  titleBar: 'karan.dev — ~/portfolio',

  hero: {
    prompt: { path: '~/portfolio', symbol: '$', command: 'whoami' },
    greeting: { lineNumber: '01', comment: '//', text: "Hi, I'm" },
    roles: [
      'Software Engineer',
      'AI & ML Builder',
      'Full-Stack Developer',
      'Mobile App Developer',
    ],
    rolePrompt: '>',
    intro:
      'M.S. Computer Science at Northeastern University, Seattle. I build full-stack products, ML tools and mobile apps, and I ship them to production.',
    actions: [
      { label: './view-projects', href: '#projects', variant: 'primary' },
      { label: 'contact --me', href: '#contact', variant: 'secondary' },
      {
        label: 'cat resume.pdf',
        href: resumeUrl,
        variant: 'ghost',
        external: true,
        ariaLabel: "cat resume.pdf: Karan's resume (PDF, opens in a new tab)",
      },
    ],
    scrollHint: '// scroll to compile ↓',
  },

  about: {
    paragraphs: [
      [
        { text: "Hi, I'm " },
        { text: 'Karan Sanghvi', color: '#E2E8F0', bold: true },
        {
          text: ", a software engineer pursuing my Master's in Computer Science at Northeastern University's Seattle campus. I build software products end to end, from React frontends and Node.js backends to the AI, ML and LLM features that make them smarter.",
        },
      ],
      [
        {
          text: 'I hold a B.Tech and a Diploma in Computer Engineering, and what keeps me coding is simple: I love building things that solve ',
        },
        { text: 'real-world problems', color: '#5EEAD4' },
        { text: '.' },
      ],
    ],
    code: [
      { key: 'location', value: 'Seattle, WA' },
      { key: 'status', value: 'full-time roles from May 2027 · interviewing now' },
      { key: 'recently', value: 'AWS re:Invent 2026 · Early Career Participant' },
    ],
  },

  contact: {
    terminalTitle: 'zsh — karan@seattle',
    prompt: { user: 'karan@seattle', dir: '~', symbol: '$', command: './contact.sh' },
    tagline: 'Looking for full-time roles starting May 2027, and happy to interview now.',
    links: [
      {
        key: 'email',
        label: 'karansanghvi1303@gmail.com',
        href: 'mailto:karansanghvi1303@gmail.com',
        external: false,
      },
      {
        key: 'linkedin',
        label: 'linkedin.com/in/karansanghvi03',
        href: 'https://www.linkedin.com/in/karansanghvi03/',
        external: true,
        ariaLabel: 'LinkedIn: linkedin.com/in/karansanghvi03 (opens in a new tab)',
      },
      {
        key: 'github',
        label: githubProfileLabel,
        href: githubProfileUrl,
        external: true,
        ariaLabel: `GitHub: ${githubProfileLabel} (opens in a new tab)`,
      },
    ],
    location: { key: 'location', value: 'Seattle, WA' },
  },

  footer: [
    { text: 'process', color: '#C3A6FF' },
    { text: '.exit(' },
    { text: '0', color: '#FFB454' },
    { text: ') ' },
    { text: '//', color: '#4B5A6E', decorative: true },
    { text: ' © 2026 Karan · designed & built in Seattle' },
  ],

  statusBar: {
    branch: 'main',
    trainLabel: 'train',
    lossLabel: 'loss',
    epochLabel: 'epoch',
    convergedLabel: 'converged ✓',
    lineLabel: 'Ln',
    columnLabel: 'Col 1',
    encoding: 'UTF-8',
    openToWork: 'open to work',
  },
}
