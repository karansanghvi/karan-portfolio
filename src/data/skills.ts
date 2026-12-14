import type { SkillsFile } from './types'

export const skills: SkillsFile = {
  fileName: 'skills.json',
  dot: '#FFB454',
  groups: [
    {
      key: 'languages',
      skills: ['Python', 'Java', 'JavaScript', 'TypeScript', 'Kotlin', 'SQL'],
    },
    {
      key: 'frontend',
      skills: ['React', 'HTML/CSS', 'Streamlit', 'Figma'],
    },
    {
      key: 'mobile',
      skills: ['React Native', 'Android', 'Android Studio', 'Xcode'],
    },
    {
      key: 'backend',
      skills: [
        'Node.js',
        'Express',
        'FastAPI',
        'Flask',
        'REST APIs',
        'WebSockets',
        'Microservices',
        'OAuth',
      ],
    },
    {
      key: 'databases',
      skills: ['PostgreSQL', 'MySQL', 'MongoDB', 'Firebase'],
    },
    {
      key: 'machine_learning',
      skills: [
        'Machine Learning',
        'scikit-learn',
        'pandas',
        'NumPy',
        'Jupyter',
        'Sentence-Transformers',
        'ONNX',
        'NLP',
        'Model Evaluation',
      ],
    },
    {
      key: 'gen_ai',
      skills: [
        'LLMs',
        'RAG',
        'Prompt Engineering',
        'LLM-as-a-Judge',
        'Embeddings',
        'Semantic Search',
        'OpenAI API',
        'Anthropic API',
      ],
    },
    {
      key: 'cloud_devops',
      skills: ['AWS', 'Docker', 'Git/GitHub', 'GitHub Actions', 'CI/CD', 'pytest'],
    },
    {
      key: 'fundamentals',
      skills: ['Data Structures & Algorithms', 'OOP'],
    },
  ],
}
