import type { Project } from './types'

/** The 7 projects, in bento order. colSpan is out of a 6-column grid. */
export const projects: Project[] = [
  {
    id: 'triage',
    number: '01',
    file: 'triage/',
    color: '#5EEAD4',
    name: 'Triage',
    subtitle: 'LLM cost autopilot',
    description:
      "An OpenAI-compatible LLM router: it sends each request to the cheapest model that can answer it well, keeping 99% of the strongest model's quality at lower cost. Switching takes two lines of code.",
    stack: [
      'Python',
      'FastAPI',
      'scikit-learn',
      'ONNX Runtime',
      'NumPy',
      'MiniLM embeddings',
      'React',
      'TypeScript',
      'Postgres',
      'Docker',
      'GitHub Actions',
      'Render',
      'Vercel',
    ],
    links: [
      {
        label: 'Visit live site',
        href: 'https://gettriage.dev',
        ariaLabel: 'Visit live site: Triage (opens in a new tab)',
      },
    ],
    colSpan: 6,
    featured: true,
  },
  {
    id: 'leetradar',
    number: '02',
    file: 'leetradar.py',
    color: '#C3A6FF',
    name: 'LeetRadar',
    subtitle: 'ML-powered LeetCode interview prep',
    description:
      'Predicts patterns, difficulty and company tags across 2,932 problems, recommends similar problems with semantic search, and uses Gemini to explain why each pattern fits (0.840 macro AUC-ROC, 59.6% top-10 hit rate).',
    stack: [
      'Python',
      'scikit-learn',
      'Sentence-Transformers',
      'Gemini API',
      'Streamlit',
      'React',
      'Vercel',
    ],
    links: [
      {
        label: 'Visit live site',
        href: 'https://leetradar.netlify.app',
        ariaLabel: 'Visit live site: LeetRadar (opens in a new tab)',
      },
    ],
    colSpan: 2,
  },
  {
    id: 'sortitude',
    number: '03',
    file: 'sortitude.ext',
    color: '#FFB454',
    name: 'Sortitude',
    subtitle: 'AI inbox organizer for Gmail',
    description:
      'A Chrome extension where one click sorts emails into 10 folders like Banking, Due/Pending and Work, and an AI model writes a two-line summary of each. Built so important emails and deadlines stop getting buried under newsletters and notifications. My final-year degree project.',
    stack: [
      'Python',
      'Hugging Face',
      'Deep Learning',
      'Machine Learning',
      'React',
      'Node.js',
      'Express',
      'MySQL',
      'Sequelize',
    ],
    links: [
      {
        label: 'View on GitHub',
        href: 'https://github.com/karansanghvi/sortitude',
        ariaLabel: 'View on GitHub: Sortitude (opens in a new tab)',
      },
    ],
    colSpan: 2,
  },
  {
    id: 'assetadd',
    number: '04',
    file: 'assetadd.tsx',
    color: '#FFB454',
    name: 'AssetADD',
    subtitle: 'B2B asset-management SaaS',
    description:
      'Built for a client serving Indian businesses: bulk Excel uploads with validation and duplicate detection, GST-compliant billing, 2FA, real-time SSE notifications and a multi-company admin dashboard. Live in production on Vercel and Render.',
    stack: ['React', 'Vite', 'CSS', 'Node.js', 'Express', 'Firebase', 'Resend', 'SSE', 'Vercel', 'Render'],
    links: [
      {
        label: 'Visit live site',
        href: 'https://assetadd.com',
        ariaLabel: 'Visit live site: AssetADD (opens in a new tab)',
      },
    ],
    colSpan: 2,
  },
  {
    id: 'codeatlas',
    number: '05',
    file: 'codeatlas/',
    color: '#A6E3A1',
    name: 'CodeAtlas',
    subtitle: 'GitHub repository analytics',
    description:
      'Maps a codebase with interactive architecture and dependency graphs, and shows how a team works through commit heatmaps, contributor stats, code churn and PR insights.',
    stack: [
      'React',
      'CSS',
      'Node.js',
      'Express',
      'PostgreSQL',
      'Firebase',
      'GitHub API',
      'Git',
    ],
    links: [
      {
        label: 'View on GitHub',
        href: 'https://github.com/karansanghvi/codeatlas',
        ariaLabel: 'View on GitHub: CodeAtlas (opens in a new tab)',
      },
    ],
    colSpan: 2,
  },
  {
    id: 'tcdetector',
    number: '06',
    file: 'tc_detector.py',
    color: '#7AB8FF',
    name: 'TC Detector',
    subtitle: 'Technical Credit detection CLI',
    // TODO(results): add headline precision/recall in brackets once final, like LeetRadar's metrics.
    description:
      'An open-source CLI that finds beneficial architecture patterns in Java microservice repos: tree-sitter rules flag candidates like circuit breakers, API gateways and feature flags, and Claude confirms each one. A team research project at Northeastern.',
    stack: ['Python', 'Claude API', 'tree-sitter', 'PyDriller', 'pytest', 'GitHub Actions'],
    links: [
      {
        label: 'View on GitHub',
        href: 'https://github.com/Vatsalya2003/Tc_Detector',
        ariaLabel: 'View on GitHub: TC Detector (opens in a new tab)',
      },
    ],
    colSpan: 2,
  },
  {
    id: 'moodify',
    number: '07',
    file: 'moodify.jsx',
    color: '#FF8FB1',
    name: 'Moodify',
    subtitle: 'Emotion-aware music playlists',
    description:
      'Reads your facial expression in real time, detects one of seven moods, and builds a matching Spotify playlist, refining its picks from your listening habits.',
    stack: [
      'React',
      'Tailwind CSS',
      'TensorFlow',
      'face-api.js',
      'Node.js',
      'Spotify API',
      'OAuth',
    ],
    links: [
      {
        label: 'frontend',
        href: 'https://github.com/karansanghvi/moodify',
        ariaLabel: 'View on GitHub: Moodify frontend (opens in a new tab)',
      },
      {
        label: 'backend',
        href: 'https://github.com/karansanghvi/moodify-backend',
        ariaLabel: 'View on GitHub: Moodify backend (opens in a new tab)',
      },
    ],
    colSpan: 2,
  },
]
