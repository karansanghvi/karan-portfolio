import type { CodeLine, CodeToken, CodeTokenKind, HexColor } from './types'

/** Syntax colors for the faint background code. */
export const codeTokenColors: Record<CodeTokenKind, HexColor> = {
  k: '#C3A6FF', // keyword
  f: '#7AB8FF', // function / property
  s: '#A6E3A1', // string
  n: '#FFB454', // number / boolean
  p: '#E2E8F0', // plain / punctuation
  c: '#7D8CA3', // comment
  t: '#5EEAD4', // type / component
}

const line = (indent: number, ...tokens: CodeToken[]): CodeLine => ({ indent, tokens })
const blank: CodeLine = { indent: 0, tokens: [] }

/** Lines of faint code scrolling behind the page. They repeat to fill any height. */
export const backgroundCode: CodeLine[] = [
  line(0, ['c', '// karan.dev — portfolio.tsx']),
  line(0, ['k', 'import '], ['p', '{ useState, useEffect } '], ['k', 'from '], ['s', "'react'"], ['p', ';']),
  line(0, ['k', 'import '], ['p', '{ motion } '], ['k', 'from '], ['s', "'framer-motion'"], ['p', ';']),
  blank,
  line(0, ['k', 'type '], ['t', 'Engineer '], ['p', '= {']),
  line(1, ['f', 'name'], ['p', ': '], ['t', 'string'], ['p', ';']),
  line(1, ['f', 'stack'], ['p', ': '], ['t', 'string'], ['p', '[];']),
  line(1, ['f', 'shipping'], ['p', ': '], ['t', 'boolean'], ['p', ';']),
  line(0, ['p', '};']),
  blank,
  line(0, ['k', 'const '], ['f', 'karan'], ['p', ': '], ['t', 'Engineer '], ['p', '= {']),
  line(1, ['f', 'name'], ['p', ': '], ['s', "'Karan'"], ['p', ',']),
  line(1, ['f', 'stack'], ['p', ': ['], ['s', "'React'"], ['p', ', '], ['s', "'Node'"], ['p', ', '], ['s', "'Python'"], ['p', ', '], ['s', "'Kotlin'"], ['p', '],']),
  line(1, ['f', 'shipping'], ['p', ': '], ['n', 'true'], ['p', ',']),
  line(0, ['p', '};']),
  blank,
  line(0, ['k', 'export default function '], ['f', 'Portfolio'], ['p', '() {']),
  line(1, ['k', 'const '], ['p', '[section, setSection] = '], ['f', 'useState'], ['p', '('], ['s', "'hero'"], ['p', ');']),
  blank,
  line(1, ['f', 'useEffect'], ['p', '(() => {']),
  line(2, ['k', 'const '], ['p', 'io = '], ['k', 'new '], ['f', 'IntersectionObserver'], ['p', '(onEnter);']),
  line(2, ['p', 'sections.'], ['f', 'forEach'], ['p', '((s) => io.'], ['f', 'observe'], ['p', '(s));']),
  line(2, ['k', 'return '], ['p', '() => io.'], ['f', 'disconnect'], ['p', '();']),
  line(1, ['p', '}, []);']),
  blank,
  line(1, ['k', 'return '], ['p', '(']),
  line(2, ['p', '<'], ['t', 'Editor '], ['f', 'theme'], ['p', '='], ['s', '"dark"'], ['p', '>']),
  line(3, ['p', '<'], ['t', 'Hero '], ['f', 'title'], ['p', '='], ['s', '"Hi, I\'m Karan"'], ['p', ' />']),
  line(3, ['p', '<'], ['t', 'About '], ['p', '/>']),
  line(3, ['p', '<'], ['t', 'Skills '], ['f', 'data'], ['p', '={karan.stack} />']),
  line(3, ['p', '<'], ['t', 'Experience '], ['p', '/>']),
  line(3, ['p', '<'], ['t', 'Projects '], ['f', 'featured'], ['p', '={'], ['n', '5'], ['p', '} />']),
  line(3, ['p', '<'], ['t', 'Education '], ['p', '/>']),
  line(3, ['p', '<'], ['t', 'Contact '], ['f', 'open'], ['p', '={'], ['n', 'true'], ['p', '} />']),
  line(2, ['p', '</'], ['t', 'Editor'], ['p', '>']),
  line(1, ['p', ');']),
  line(0, ['p', '}']),
  blank,
  // Decorative code, not a real TODO. (The design strips a trailing rocket emoji.)
  line(0, ['c', '// TODO: ship it']),
  line(0, ['k', 'async function '], ['f', 'deploy'], ['p', '() {']),
  line(1, ['k', 'await '], ['f', 'build'], ['p', '({ '], ['f', 'minify'], ['p', ': '], ['n', 'true'], ['p', ' });']),
  line(1, ['k', 'await '], ['f', 'test'], ['p', '();']),
  line(1, ['k', 'return '], ['s', "'shipped to prod'"], ['p', ';']),
  line(0, ['p', '}']),
  blank,
]
