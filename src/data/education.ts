import type { EducationFile } from './types'

export const education: EducationFile = {
  fileName: 'education.yml',
  dot: '#FF8FB1',
  entries: [
    {
      comment: 'current',
      school: 'Northeastern University',
      degree: 'M.S. Computer Science',
      place: { key: 'campus', value: 'Seattle, WA' },
      period: { key: 'graduating', value: 'May 2027' },
      score: { key: 'gpa', value: '3.8 / 4.0' },
    },
    {
      comment: 'undergrad',
      school: 'KJ Somaiya School of Engineering, Somaiya University',
      degree: 'B.Tech, Computer Engineering',
      place: { key: 'city', value: 'Mumbai, India' },
      period: { key: 'years', value: '2022 – 2025' },
      score: { key: 'cgpa', value: '8.5 / 10' },
    },
    {
      comment: 'diploma',
      school: 'Shri Bhagubhai Mafatlal Polytechnic',
      degree: 'Diploma, Computer Engineering',
      place: { key: 'city', value: 'Mumbai, India' },
      period: { key: 'years', value: '2019 – 2022' },
      score: { key: 'score', value: '92%' },
    },
  ],
}
