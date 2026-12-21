/**
 * Types for every content file in src/data.
 * Components only render these objects; all copy lives in the data files.
 */

/** A hex color string, e.g. '#5EEAD4'. */
export type HexColor = `#${string}`

/** One run of text with optional styling, used for inline highlights. */
export interface TextSegment {
  text: string
  color?: HexColor
  bold?: boolean
  /** Pure code syntax (e.g. a `//` marker): shown, but hidden from screen readers. */
  decorative?: boolean
}

/** A line of text built from styled segments. */
export type RichText = TextSegment[]

/** Section ids, in page order. */
export type SectionId =
  | 'hero'
  | 'about'
  | 'skills'
  | 'education'
  | 'experience'
  | 'projects'
  | 'ask'
  | 'contact'

/** Project ids (also used as `proj-<id>` anchor targets). */
export type ProjectId =
  | 'triage'
  | 'leetradar'
  | 'assetadd'
  | 'codeatlas'
  | 'moodify'
  | 'sortitude'
  | 'tcdetector'

/** Anything a panel row can scroll to: a section or a project card. */
export type ScrollTarget = SectionId | `proj-${ProjectId}`

export interface Link {
  label: string
  href: string
}

/* ---------------- profile.ts ---------------- */

export interface HeroAction extends Link {
  variant: 'primary' | 'secondary' | 'ghost'
  /** Opens in a new tab (e.g. the resume PDF). */
  external?: boolean
  /** Full accessible name, when the visible label alone doesn't say where it goes. */
  ariaLabel?: string
}

export interface CodeKeyValue {
  key: string
  value: string
}

export interface ContactLink extends Link {
  /** The label shown in the terminal, e.g. 'email'. */
  key: string
  external: boolean
  /** Full accessible name, for links that open in a new tab. */
  ariaLabel?: string
}

export interface Profile {
  name: { first: string; last: string; full: string }
  location: string
  titleBar: string
  hero: {
    prompt: { path: string; symbol: string; command: string }
    greeting: { lineNumber: string; comment: string; text: string }
    /** The rotating hero titles, in order. */
    roles: string[]
    rolePrompt: string
    intro: string
    actions: HeroAction[]
    scrollHint: string
  }
  about: {
    paragraphs: RichText[]
    code: CodeKeyValue[]
  }
  contact: {
    terminalTitle: string
    prompt: { user: string; dir: string; symbol: string; command: string }
    tagline: string
    links: ContactLink[]
    location: CodeKeyValue
  }
  footer: RichText
  statusBar: {
    branch: string
    trainLabel: string
    /** Loss readout, shown as `${lossLabel} 2.340 · ${epochLabel} 1/8`. */
    lossLabel: string
    epochLabel: string
    convergedLabel: string
    /** Cursor position, shown as `${lineLabel} 12, ${columnLabel}`. */
    lineLabel: string
    columnLabel: string
    encoding: string
    openToWork: string
  }
}

/* ---------------- sections.ts ---------------- */

/** What the 3D character acts out while resting at a section. */
export type MascotPose = 'typing' | 'waving' | 'graduate' | 'thinking' | 'juggling' | 'pointing'

export interface Section {
  id: SectionId
  /** File-tab label, e.g. 'about.md'. */
  file: string
  /** Tab dot color. */
  dot: HexColor
  /** What the character says when it reaches this section. */
  bubble: string
  /** The pose the character switches to on his way here. */
  mascotPose: MascotPose
  /** Comment line above the heading, e.g. '// 02 — about.md'. Hero has none. */
  label?: string
  /** Section heading as code-coloured segments. Hero has none. */
  heading?: RichText
  /** Closing line after the content (about's `}`). */
  closing?: string
  intro?: string
}

/* ---------------- skills.ts ---------------- */

export interface SkillGroup {
  key: string
  skills: string[]
}

export interface SkillsFile {
  fileName: string
  dot: HexColor
  groups: SkillGroup[]
}

/* ---------------- education.ts ---------------- */

/** 'text' values render green; 'highlight' values (dates, grades) render amber. */
export type YamlValueKind = 'text' | 'highlight'

export interface YamlField {
  key: string
  value: string
  kind: YamlValueKind
}

export interface EducationEntry {
  /** The yaml comment above the entry, e.g. 'current'. */
  comment: string
  /** Rendered in order; the first field gets the yaml list dash. */
  fields: YamlField[]
}

export interface EducationFile {
  fileName: string
  dot: HexColor
  entries: EducationEntry[]
}

/* ---------------- experience.ts ---------------- */

export interface Job {
  hash: string
  ref: string
  dates: string
  color: HexColor
  role: string
  org: string
  points: string[]
}

export interface ExperienceFile {
  /** Commit-type prefix shown before each role, e.g. 'feat:'. */
  rolePrefix: string
  jobs: Job[]
}

/* ---------------- projects.ts ---------------- */

export interface Project {
  id: ProjectId
  number: string
  file: string
  color: HexColor
  name: string
  /** One-line tagline under the title, in the card's accent colour. */
  subtitle: string
  description: string
  stack: string[]
  /** One link shows as the card's button; several (e.g. frontend and backend repos) sit side by side. */
  links: [ProjectLink, ...ProjectLink[]]
  /** Bento column span out of 6. */
  colSpan: number
  /** Featured cards get the larger title and description sizes. */
  featured?: boolean
}

export interface ProjectLink extends Link {
  /** Full accessible name, e.g. 'Visit Triage live site (opens in a new tab)'. */
  ariaLabel: string
}

/* ---------------- askKaran.ts ---------------- */

export type AnswerKey =
  | 'llm'
  | 'open'
  | 'skills'
  | 'leet'
  | 'work'
  | 'edu'
  | 'asset'
  | 'atlas'
  | 'mood'
  | 'sort'
  | 'tc'
  | 'contact'

export interface Answer {
  text: string
  /** Knowledge-base source label the offline answer comes from, e.g. 'skills.json'. */
  source: string
}

export interface KeywordRule {
  answer: AnswerKey
  /** Matched as lowercase substrings; first rule that matches wins. */
  keywords: string[]
}

export interface AskKaranContent {
  terminal: {
    title: string
    /** Plain-language line at the top of the terminal (no file names or counts). */
    banner: string
    emptyHint: string
    userPrompt: string
    botPrompt: string
    inputPrompt: string
    placeholder: string
    inputAriaLabel: string
    sendLabel: string
    /** The send button becomes this while an answer streams. */
    stopLabel: string
    stopAriaLabel: string
    /** Small print under the input. */
    logNote: string
  }
  /** Speech-bubble text until the first words of an answer arrive. */
  thinkingBubble: string
  /** Replaces `thinkingBubble` when no words have arrived after a few seconds. */
  stillThinkingBubble: string
  presets: string[]
  /** Offline answers: used when the live assistant is unreachable. */
  answers: Record<AnswerKey, Answer>
  rules: KeywordRule[]
  fallback: Answer
  meta: {
    /** Label under an offline answer. */
    offline: string
    /** Read before an offline answer by screen readers. */
    offlineSpoken: string
    stopped: string
    /** routedPrefix + [triageLabel link] + routedArrow + model, then savedPrefix + pct% when routing saved money. No cost: on free tiers it is only an estimate. */
    routedPrefix: string
    triageLabel: string
    triageUrl: string
    triageAriaLabel: string
    routedArrow: string
    savedPrefix: string
  }
}

/* ---------------- career.ts ---------------- */

export interface CareerCommit {
  hash: string
  message: string
  target: ScrollTarget
  color: HexColor
}

/* ---------------- extensions.ts ---------------- */

/** Technology logos the Extensions panel can show (simple-icons slugs). */
export type ExtensionLogo =
  | 'python'
  | 'react'
  | 'typescript'
  | 'nodedotjs'
  | 'fastapi'
  | 'scikitlearn'
  | 'onnx'
  | 'tensorflow'
  | 'huggingface'
  | 'postgresql'
  | 'firebase'
  | 'mysql'
  | 'docker'
  | 'kotlin'
  | 'github'
  | 'spotify'

export interface Extension {
  /** Two-character badge text, e.g. 'Py' (the tile when there is no logo). */
  short: string
  name: string
  description: string
  color: HexColor
  /** The technology's logo, shown in its brand colour; omitted where none exists. */
  logo?: ExtensionLogo
}

/* ---------------- liveGithub.ts ---------------- */

/** One commit in the Live tab, as /api/github returns it. */
export interface LiveGithubCommit {
  repo: string
  /** First line of the commit message. */
  message: string
  /** The commit's page on GitHub. */
  url: string
  /** ISO 8601. */
  committedAt: string
}

/**
 * The JSON body of /api/github (netlify/functions/github.ts). Public data
 * only: recent pushes and the contribution calendar.
 */
export interface LiveGithubData {
  /** Most recently pushed public repo, or null if there is none. */
  lastPush: { repo: string; pushedAt: string } | null
  /** Latest non-merge commits by the user, newest first, at most 8. */
  commits: LiveGithubCommit[]
  /**
   * Contribution levels 0–4, week by week (oldest first), Sunday → Saturday
   * within a week; -1 for days outside the range (the rest of this week).
   */
  contributions: number[]
}

/* ---------------- explorer.ts ---------------- */

export interface ExplorerItem {
  label: string
  target: ScrollTarget
  dot: HexColor
  /** Indent level: 1 = top level, 2 = inside projects/. */
  depth: 1 | 2
}

/* ---------------- searchIndex.ts ---------------- */

interface SearchEntryBase {
  label: string
  path: string
  /** Extra words the search matches against. */
  keywords: string
}

/** A place on the page: choosing it scrolls there. */
export interface SearchPageEntry extends SearchEntryBase {
  kind: 'section' | 'project' | 'skill'
  target: ScrollTarget
}

/** A file (e.g. the resume PDF): choosing it opens it in a new tab. */
export interface SearchFileEntry extends SearchEntryBase {
  kind: 'file'
  href: string
}

export type SearchEntry = SearchPageEntry | SearchFileEntry

/* ---------------- panels.ts ---------------- */

export type PanelId = 'explorer' | 'search' | 'git' | 'ext'

export interface ActivityBarItem {
  /** Panel to toggle, or 'terminal' to jump to Ask Karan. */
  id: PanelId | 'terminal'
  /** May contain `{key}` (the search shortcut label). */
  ariaLabel: string
  /** Styled hover/focus tooltip; may contain `{key}`. */
  tooltip?: string
  /** This button has the Ctrl/⌘+K shortcut (aria-keyshortcuts). */
  shortcut?: boolean
}

/* ---------------- backgroundCode.ts ---------------- */

/** Syntax roles: keyword, function, string, number, plain, comment, type. */
export type CodeTokenKind = 'k' | 'f' | 's' | 'n' | 'p' | 'c' | 't'

export type CodeToken = [kind: CodeTokenKind, text: string]

export interface CodeLine {
  indent: number
  tokens: CodeToken[]
}
