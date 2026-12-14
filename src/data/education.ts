import type { EducationFile } from './types'

export const education: EducationFile = {
  fileName: 'education.yml',
  dot: '#FF8FB1',
  entries: [
    {
      comment: 'current',
      fields: [
        { key: 'school', value: 'Northeastern University', kind: 'text' },
        { key: 'degree', value: 'M.S. Computer Science', kind: 'text' },
        { key: 'campus', value: 'Seattle, WA', kind: 'text' },
        { key: 'graduating', value: 'May 2027', kind: 'highlight' },
        { key: 'gpa', value: '3.8 / 4.0', kind: 'highlight' },
      ],
    },
    {
      comment: 'undergrad',
      fields: [
        { key: 'school', value: 'KJ Somaiya School of Engineering, Somaiya University', kind: 'text' },
        { key: 'degree', value: 'B.Tech, Computer Engineering', kind: 'text' },
        { key: 'city', value: 'Mumbai, India', kind: 'text' },
        { key: 'years', value: '2022 – 2025', kind: 'highlight' },
        { key: 'cgpa', value: '8.5 / 10', kind: 'highlight' },
      ],
    },
    {
      comment: 'diploma',
      fields: [
        { key: 'school', value: 'Shri Bhagubhai Mafatlal Polytechnic', kind: 'text' },
        { key: 'degree', value: 'Diploma, Computer Engineering', kind: 'text' },
        { key: 'city', value: 'Mumbai, India', kind: 'text' },
        { key: 'years', value: '2019 – 2022', kind: 'highlight' },
        { key: 'score', value: '92%', kind: 'highlight' },
      ],
    },
  ],
}
