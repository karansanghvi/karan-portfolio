import type { ExperienceFile } from './types'

export const experience: ExperienceFile = {
  rolePrefix: 'feat:',
  jobs: [
    {
      hash: 'e41b7c2',
      ref: '(HEAD -> main)',
      dates: 'Jan 2026 – Jun 2026',
      color: '#5EEAD4',
      role: 'Graduate Teaching Assistant',
      org: 'Northeastern University · Seattle, Washington',
      points: [
        'Debugged MERN, Kotlin/Android and REST API code for 50–100 students; graded 50+ projects per semester.',
        'Taught MERN and REST API design (CS 5610) and Android with Kotlin and Jetpack (CS 4520).',
      ],
    },
    {
      hash: '9a03df1',
      ref: '(freelance)',
      dates: 'Jan 2025 – Aug 2025',
      color: '#FFB454',
      role: 'Freelance Software Engineer',
      org: 'NextGen Solutions · Mumbai, India',
      points: [
        'Shipped 10+ web and Android apps for startups with 5K+ users; Dialogflow chatbots lifted engagement 40%.',
        'Built React Native apps and CI/CD pipelines, cutting crash rates 35% and load times 25%.',
      ],
    },
    {
      hash: '3d9a51f',
      ref: '(internship)',
      dates: 'Jan 2025 – Jul 2025',
      color: '#C3A6FF',
      role: 'Software Engineer Intern',
      org: 'nStore Retech Pvt Ltd (Hitachi Payment Services) · Thane, India',
      points: [
        'Built a Kotlin and WebSockets MDM system controlling 100+ ATMs for Hitachi Payment Services, cutting manual work 60%.',
        'Created a modular Kotlin SDK and 100+ Android screens (biometrics, NFC, printing), saving 2 weeks per feature.',
      ],
    },
    {
      hash: '0b5e8c4',
      ref: '(tag: first-role)',
      dates: 'Sep 2023 – Nov 2023',
      color: '#7AB8FF',
      role: 'ReactJS Developer',
      org: 'Exampil Solutions Pvt Ltd',
      points: [
        'Built responsive React UIs with Formik validation and reusable components, reducing client-reported UI issues.',
        'Optimized backend APIs and queries in an Agile team using code reviews and Git PR workflows.',
      ],
    },
  ],
}
