import type { Extension } from './types'

export const extensionLabels = {
  /** Shown as `${installedHeading} · ${count}`. */
  installedHeading: 'INSTALLED',
  installedBadge: 'installed',
}

/** "Installed extensions" = tools Karan uses, each tied to where he used it. */
export const extensions: Extension[] = [
  { short: 'Py', name: 'Python', description: 'ML pipelines for Triage, LeetRadar and Sortitude.', color: '#FFD43B' },
  { short: 'Re', name: 'React', description: 'Front ends for Triage, AssetADD, CodeAtlas and Moodify; taught MERN as a TA.', color: '#61DAFB' },
  { short: 'TS', name: 'TypeScript', description: 'Type-safe front end for Triage.', color: '#3178C6' },
  { short: 'No', name: 'Node.js + Express', description: 'APIs behind AssetADD, CodeAtlas, Moodify and Sortitude.', color: '#5FA04E' },
  { short: 'FA', name: 'FastAPI', description: 'The OpenAI-compatible routing API in Triage.', color: '#009688' },
  { short: 'sk', name: 'scikit-learn', description: 'Pattern and difficulty models in LeetRadar; the router in Triage.', color: '#F7931E' },
  { short: 'ST', name: 'Sentence-Transformers', description: 'MiniLM embeddings for semantic search in Triage and LeetRadar.', color: '#FF8FB1' },
  { short: 'OX', name: 'ONNX Runtime', description: 'Fast model inference inside Triage.', color: '#A6B2C2' },
  { short: 'TF', name: 'TensorFlow + face-api.js', description: 'Real-time facial emotion detection in Moodify.', color: '#FF6F00' },
  { short: 'HF', name: 'Hugging Face', description: 'Deep-learning email summaries in Sortitude.', color: '#FFD21E' },
  { short: 'AI', name: 'LLM APIs', description: 'OpenAI and Anthropic routing in Triage; Gemini explanations in LeetRadar.', color: '#5EEAD4' },
  { short: 'Pg', name: 'PostgreSQL', description: 'Data layer for Triage and CodeAtlas.', color: '#4169E1' },
  { short: 'Fb', name: 'Firebase', description: 'Firestore data layer for AssetADD.', color: '#FFCA28' },
  { short: 'My', name: 'MySQL + Sequelize', description: 'Storage for Sortitude.', color: '#4479A1' },
  { short: 'Dk', name: 'Docker + GitHub Actions', description: 'CI/CD and deploys for Triage; CI/CD pipelines at NextGen.', color: '#2496ED' },
  { short: 'Kt', name: 'Kotlin + Android', description: 'MDM system for 100+ ATMs at nStore Retech; taught CS 4520.', color: '#A97BFF' },
  { short: 'RN', name: 'React Native', description: 'Cross-platform apps shipped at NextGen Solutions.', color: '#61DAFB' },
  { short: 'GH', name: 'GitHub API', description: 'Repository analytics behind CodeAtlas.', color: '#E2E8F0' },
  { short: 'Sp', name: 'Spotify API + OAuth', description: 'Mood-matched playlists in Moodify.', color: '#1ED760' },
  { short: '☁', name: 'AWS · Vercel · Render', description: 'Cloud and hosting for Triage, AssetADD and LeetRadar.', color: '#FF9900' },
]
