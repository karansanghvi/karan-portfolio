import type { Extension } from './types'

export const extensionLabels = {
  /** Shown as `${installedHeading} · ${count}`. */
  installedHeading: 'INSTALLED',
  installedBadge: 'installed',
}

/**
 * "Installed extensions" = tools Karan uses, each tied to where he used it.
 * `logo` is a simple-icons slug; entries without one (no logo exists, e.g.
 * LLM APIs) keep the monogram tile.
 */
export const extensions: Extension[] = [
  { short: 'Py', name: 'Python', description: 'ML pipelines for Triage, LeetRadar and Sortitude.', color: '#FFD43B', logo: 'python' },
  { short: 'Re', name: 'React', description: 'Front ends for Triage, AssetADD, CodeAtlas and Moodify; taught MERN as a TA.', color: '#61DAFB', logo: 'react' },
  { short: 'TS', name: 'TypeScript', description: 'Type-safe front end for Triage.', color: '#3178C6', logo: 'typescript' },
  { short: 'No', name: 'Node.js + Express', description: 'APIs behind AssetADD, CodeAtlas, Moodify and Sortitude.', color: '#5FA04E', logo: 'nodedotjs' },
  { short: 'FA', name: 'FastAPI', description: 'The OpenAI-compatible routing API in Triage.', color: '#009688', logo: 'fastapi' },
  { short: 'sk', name: 'scikit-learn', description: 'Pattern and difficulty models in LeetRadar; the router in Triage.', color: '#F7931E', logo: 'scikitlearn' },
  { short: 'ST', name: 'Sentence-Transformers', description: 'MiniLM embeddings for semantic search in Triage and LeetRadar.', color: '#FF8FB1' },
  { short: 'OX', name: 'ONNX Runtime', description: 'Fast model inference inside Triage.', color: '#A6B2C2', logo: 'onnx' },
  { short: 'TF', name: 'TensorFlow + face-api.js', description: 'Real-time facial emotion detection in Moodify.', color: '#FF6F00', logo: 'tensorflow' },
  { short: 'HF', name: 'Hugging Face', description: 'Deep-learning email summaries in Sortitude.', color: '#FFD21E', logo: 'huggingface' },
  { short: 'AI', name: 'LLM APIs', description: 'OpenAI and Anthropic routing in Triage; Gemini explanations in LeetRadar.', color: '#5EEAD4' },
  { short: 'Pg', name: 'PostgreSQL', description: 'Data layer for Triage and CodeAtlas.', color: '#4169E1', logo: 'postgresql' },
  { short: 'Fb', name: 'Firebase', description: 'Firestore data layer for AssetADD.', color: '#FFCA28', logo: 'firebase' },
  { short: 'My', name: 'MySQL + Sequelize', description: 'Storage for Sortitude.', color: '#4479A1', logo: 'mysql' },
  { short: 'Dk', name: 'Docker + GitHub Actions', description: 'CI/CD and deploys for Triage; CI/CD pipelines at NextGen.', color: '#2496ED', logo: 'docker' },
  { short: 'Kt', name: 'Kotlin + Android', description: 'MDM system for 100+ ATMs at nStore Retech; taught CS 4520.', color: '#A97BFF', logo: 'kotlin' },
  { short: 'RN', name: 'React Native', description: 'Cross-platform apps shipped at NextGen Solutions.', color: '#61DAFB', logo: 'react' },
  { short: 'GH', name: 'GitHub API', description: 'Repository analytics behind CodeAtlas.', color: '#E2E8F0', logo: 'github' },
  { short: 'Sp', name: 'Spotify API + OAuth', description: 'Mood-matched playlists in Moodify.', color: '#1ED760', logo: 'spotify' },
  { short: '☁', name: 'AWS · Vercel · Render', description: 'Cloud and hosting for Triage, AssetADD and LeetRadar.', color: '#FF9900' },
]
