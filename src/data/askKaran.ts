import { githubProfileLabel } from './github'
import type { AskKaranContent } from './types'

/**
 * Ask Karan. Live answers come from /api/ask (RAG over knowledge/, routed
 * through Triage). The answers and rules below are the offline fallback,
 * used when the live assistant is unreachable: lowercase the question, walk
 * `rules` in order, first rule with any keyword as a substring wins;
 * otherwise `fallback`.
 */
export const askKaran: AskKaranContent = {
  terminal: {
    title: 'ask_karan.py — rag · triage',
    banner: "ask_karan v1.0 · answers from Karan's resume, projects and experience",
    emptyHint: '// pick a question below, or type your own',
    userPrompt: 'you › ',
    botPrompt: 'karan.ai › ',
    inputPrompt: '›',
    placeholder: 'ask anything about Karan…',
    inputAriaLabel: 'Ask a question about Karan',
    sendLabel: 'ask ↵',
    stopLabel: 'stop ■',
    stopAriaLabel: 'Stop the answer',
    logNote: 'Questions are logged anonymously to improve answers.',
  },

  thinkingBubble: 'Let me think…',
  stillThinkingBubble: 'Still thinking…',

  presets: [
    'What has he built with LLMs?',
    'Is he open to work?',
    'What are his strongest skills?',
    'Tell me about LeetRadar',
    'Where has he worked?',
  ],

  answers: {
    llm: {
      text: "Karan's main LLM project is Triage (gettriage.dev), an OpenAI-compatible LLM router. It sends each request to the cheapest model that can answer it well, keeping 99% of the strongest model's quality at lower cost, and apps switch to it with two lines of code. It's built with Python, FastAPI, scikit-learn, ONNX Runtime and MiniLM embeddings, with a React and TypeScript front end.",
      source: 'projects/triage.md, skills.json',
    },
    open: {
      text: "Yes. Karan finishes his M.S. in Computer Science at Northeastern (Seattle) in May 2027. He's looking for full-time roles starting May 2027, and happy to interview now.",
      source: 'resume.pdf',
    },
    skills: {
      text: 'His strongest languages are Python and Kotlin, and he also works in Java, JavaScript/TypeScript and SQL. He builds with React, Node.js, FastAPI and React Native, and on the AI side with scikit-learn, Sentence-Transformers, RAG, embeddings and the OpenAI and Anthropic APIs.',
      source: 'skills.json',
    },
    leet: {
      text: 'LeetRadar is an ML-powered LeetCode interview-prep tool. It predicts patterns (0.840 macro AUC-ROC), difficulty and company tags across 2,932 problems and 217 companies, recommends similar problems with MiniLM embeddings and cosine similarity (59.6% top-10 hit rate, 37x random), and uses the Gemini 2.5 API to explain why each pattern fits. It also surfaced 171 mislabeled problems. Live at leetradar.netlify.app.',
      source: 'projects/leetradar.md',
    },
    work: {
      text: 'He was a Graduate Teaching Assistant at Northeastern (CS 5610 Web Development and CS 4520 Mobile App Development). Before that he interned at nStore Retech, building a Kotlin and WebSockets device-management system that remotely controls 100+ ATMs for Hitachi Payment Services, ran NextGen Solutions, his own small freelance business, shipping 10+ web and Android apps for clients, and worked as a ReactJS developer at Exampil Solutions.',
      source: 'experience.log',
    },
    edu: {
      text: "He's doing an M.S. in Computer Science at Northeastern University in Seattle (3.8 GPA, graduating May 2027). Before that he earned a B.Tech in Computer Engineering from KJ Somaiya School of Engineering in Mumbai (8.5/10 CGPA), and a Diploma in Computer Engineering from Shri Bhagubhai Mafatlal Polytechnic (92%).",
      source: 'education.yml',
    },
    asset: {
      text: 'AssetADD is a production B2B SaaS asset-management platform Karan built for a client serving Indian businesses. It handles bulk Excel uploads with multi-phase validation and duplicate detection, GST-compliant invoicing (CGST/SGST/IGST), renewals, two-factor authentication and trusted-device sessions, plus real-time SSE notifications and a multi-company superadmin dashboard. Stack: React/Vite on Vercel, Node.js/Express on Render, Firebase/Firestore and Resend. Live at assetadd.com.',
      source: 'projects/assetadd.md',
    },
    atlas: {
      text: 'CodeAtlas is a GitHub analytics dashboard Karan built. It maps a project with interactive architecture graphs, file structures and dependency maps, and analyzes repository activity with commit heatmaps, contributor stats, lines added/removed, code churn, commit streaks and pull-request insights. Stack: React, Node.js/Express, PostgreSQL, Firebase and the GitHub API.',
      source: 'projects/codeatlas.md',
    },
    mood: {
      text: 'Moodify is an AI music companion Karan built. With one click it reads your facial expression in real time using TensorFlow and face-api.js, classifies it into one of seven moods (angry, disgusted, fearful, happy, neutral, sad, surprised), and generates a matching Spotify playlist. It also learns from your listening habits to refine recommendations over time. Stack: React, Tailwind CSS, Node.js, the Spotify API and OAuth.',
      source: 'projects/moodify.md',
    },
    sort: {
      text: 'Sortitude is a Chrome extension Karan built as his final-year degree project to tame overflowing Gmail inboxes. With one click it sorts emails into 10 folders (Advertisements, Banking, Due/Pending, Education, Networking, Newsletters, Notifications, Subscriptions, Work and Unimportant), and it writes a clear two-line summary of each email using Hugging Face deep-learning models. Stack: Python, React, Node.js/Express, MySQL and Sequelize.',
      source: 'projects/sortitude.md',
    },
    tc: {
      text: 'TC Detector is an open-source CLI that detects Technical Credit, beneficial architecture patterns, in Java microservice repos. It scans Java, YAML, OpenAPI, .proto and .avsc files for 12 patterns across 6 categories, such as distributed tracing, circuit breakers, API gateways and feature flags: tree-sitter rules flag candidates and Claude confirms or rejects each one. A team research project at Northeastern (Nov–Dec 2026); Karan owned abstraction and configuration detection. Stack: Python, Claude API, tree-sitter, PyDriller, pytest and GitHub Actions.',
      source: 'projects/tc-detector.md',
    },
    contact: {
      text: `You can reach Karan at karansanghvi1303@gmail.com, on LinkedIn at linkedin.com/in/karansanghvi03, or see his code at ${githubProfileLabel}. He's based in Seattle, looking for full-time roles starting May 2027, and happy to interview now.`,
      source: 'contact.sh',
    },
  },

  /** Order matters: the first matching rule wins. */
  rules: [
    {
      answer: 'contact',
      keywords: ['contact', 'email', 'reach', 'linkedin', 'get in touch', 'resume'],
    },
    { answer: 'leet', keywords: ['leetradar', 'leetcode', 'auc'] },
    { answer: 'asset', keywords: ['assetadd', 'asset', 'saas', 'client project'] },
    { answer: 'atlas', keywords: ['codeatlas', 'atlas', 'github analytics', 'heatmap'] },
    { answer: 'mood', keywords: ['moodify', 'mood', 'music', 'spotify', 'emotion'] },
    { answer: 'sort', keywords: ['sortitude', 'gmail', 'inbox', 'chrome extension'] },
    { answer: 'tc', keywords: ['tc detector', 'technical credit', 'tree-sitter', 'microservice'] },
    {
      answer: 'llm',
      keywords: ['llm', 'gpt', 'triage', 'rag', 'agent', ' ai', 'ai ', 'genai'],
    },
    {
      answer: 'open',
      keywords: ['open', 'hire', 'hiring', 'available', 'job', 'role', 'graduat'],
    },
    {
      answer: 'skills',
      keywords: ['skill', 'language', 'stack', 'tech', 'strong', 'python', 'react'],
    },
    {
      answer: 'work',
      keywords: ['intern', 'work', 'experience', 'hitachi', 'freelanc', 'company'],
    },
    {
      answer: 'edu',
      keywords: ['school', 'degree', 'educat', 'gpa', 'university', 'study', 'northeastern'],
    },
  ],

  fallback: {
    text: "I couldn't find that in Karan's notes. Try asking about his projects, skills or experience, or email him at karansanghvi1303@gmail.com.",
    source: 'no match',
  },

  meta: {
    offline: '↳ offline answer · live assistant unavailable',
    offlineSpoken: 'Offline answer: ',
    stopped: '↳ stopped',
    routedPrefix: 'routed via ',
    triageLabel: 'Triage',
    triageUrl: 'https://gettriage.dev',
    triageAriaLabel: "Triage, Karan's LLM router (opens in a new tab)",
    routedArrow: ' → ',
    savedPrefix: ' · saved ',
  },
}
