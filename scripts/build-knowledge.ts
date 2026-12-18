/**
 * Builds netlify/lib/rag/chunks.json from knowledge/**\/*.md.
 * Runs on every `npm run build` (and before `npm run eval:retrieval`).
 *
 * Each file: front matter (title, source, optional url, optional
 * `pinned: true`), then ## sections. One chunk per section; sections over
 * MAX_WORDS are split at paragraph boundaries into parts of roughly
 * MIN_WORDS–MAX_WORDS.
 *
 * A pinned file (the profile summary) is not searchable: it becomes
 * `pinned` in chunks.json and is sent to the model with every question.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import type { Chunk, ChunkFile } from '../netlify/lib/rag/types.ts'

const ROOT = join(import.meta.dirname, '..')
const KNOWLEDGE_DIR = join(ROOT, 'knowledge')
const OUT_FILE = join(ROOT, 'netlify/lib/rag/chunks.json')
const SKIP_DIRS = ['eval']
const MIN_WORDS = 120
const MAX_WORDS = 300

type FrontMatter = { title: string; source: string; url?: string; pinned: boolean }

function fail(message: string): never {
  console.error(`build-knowledge: ${message}`)
  process.exit(1)
}

function parseFile(path: string, raw: string): { meta: FrontMatter; body: string } {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw.replace(/\r\n/g, '\n'))
  if (!match) fail(`${path}: missing front matter`)
  const fields: Record<string, string> = {}
  for (const line of match[1].split('\n')) {
    const colon = line.indexOf(':')
    if (colon === -1) continue
    fields[line.slice(0, colon).trim()] = line.slice(colon + 1).trim()
  }
  if (!fields.title) fail(`${path}: front matter needs a title`)
  if (!fields.source) fail(`${path}: front matter needs a source`)
  return {
    meta: { title: fields.title, source: fields.source, url: fields.url || undefined, pinned: fields.pinned === 'true' },
    body: match[2],
  }
}

const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Greedily packs paragraphs into parts of at most MAX_WORDS (a single longer paragraph stays whole). */
function splitSection(text: string): string[] {
  if (wordCount(text) <= MAX_WORDS) return [text]
  const parts: string[] = []
  let current: string[] = []
  let words = 0
  for (const paragraph of text.split(/\n\s*\n/)) {
    const n = wordCount(paragraph)
    if (current.length > 0 && words + n > MAX_WORDS && words >= MIN_WORDS) {
      parts.push(current.join('\n\n'))
      current = []
      words = 0
    }
    current.push(paragraph)
    words += n
  }
  if (current.length > 0) parts.push(current.join('\n\n'))
  return parts
}

function chunkFile(path: string): { pinned: boolean; chunks: Chunk[] } {
  const rel = relative(KNOWLEDGE_DIR, path).split(sep).join('/')
  const { meta, body } = parseFile(rel, readFileSync(path, 'utf8'))
  const base = rel.replace(/\.md$/, '')
  const sections = body.split(/^## /m)
  const intro = sections.shift()?.trim()
  const named = sections.map((s) => {
    const newline = s.indexOf('\n')
    return newline === -1
      ? { heading: s.trim(), text: '' }
      : { heading: s.slice(0, newline).trim(), text: s.slice(newline + 1).trim() }
  })
  if (intro) named.unshift({ heading: meta.title, text: intro })
  if (named.length === 0) fail(`${rel}: no ## sections`)

  const chunks = named.flatMap(({ heading, text }) => {
    if (!text) fail(`${rel}: section "${heading}" is empty`)
    const parts = splitSection(text)
    return parts.map((part, i) => {
      const partHeading = parts.length > 1 ? `${heading} (part ${i + 1})` : heading
      const chunk: Chunk = {
        id: `${base}#${slugify(heading)}${parts.length > 1 ? `-${i + 1}` : ''}`,
        source: meta.source,
        title: meta.title,
        heading: partHeading,
        text: `${meta.title} — ${partHeading}\n\n${part}`,
      }
      if (meta.url) chunk.url = meta.url
      return chunk
    })
  })
  return { pinned: meta.pinned, chunks }
}

const files = readdirSync(KNOWLEDGE_DIR, { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.md') && !SKIP_DIRS.includes(f.split(sep)[0]))
  .sort()
  .map((f) => join(KNOWLEDGE_DIR, f))

const parsed = files.map(chunkFile)
const chunks = parsed.filter((f) => !f.pinned).flatMap((f) => f.chunks)
const pinnedFiles = parsed.filter((f) => f.pinned)
if (pinnedFiles.length > 1) fail('only one file may be pinned')
if (pinnedFiles[0] && pinnedFiles[0].chunks.length !== 1) fail('the pinned file must have exactly one ## section')
const pinned = pinnedFiles[0]?.chunks[0]
const seen = new Set<string>()
for (const c of chunks) {
  if (seen.has(c.id)) fail(`duplicate chunk id ${c.id}`)
  seen.add(c.id)
}

const out: ChunkFile = pinned ? { count: chunks.length, chunks, pinned } : { count: chunks.length, chunks }
writeFileSync(OUT_FILE, `${JSON.stringify(out, null, 2)}\n`)
console.log(
  `build-knowledge: ${chunks.length} chunks from ${files.length - pinnedFiles.length} files${pinned ? ` + pinned ${pinned.source}` : ''} → ${relative(ROOT, OUT_FILE)}`,
)
