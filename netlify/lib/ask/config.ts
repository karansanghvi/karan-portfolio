/** Settings for /api/ask, in one place. */

/** Karan's public email: the fallback in prompts, 429s and "not in my notes". Must match src/data/profile.ts (a test checks). */
export const CONTACT_EMAIL = 'karansanghvi1303@gmail.com'

/** The production site; deploy previews and branch deploys are `<prefix>--<host>`. */
export const SITE_HOST = 'karansanghvi.netlify.app'

export const TRIAGE_URL = 'https://api.gettriage.dev/v1/chat/completions'
export const TRIAGE_MODEL = 'auto'
export const TEMPERATURE = 0.2
export const MAX_TOKENS = 350

export const QUESTION_MAX_CHARS = 500
export const HISTORY_MAX_PAIRS = 2
export const HISTORY_ANSWER_MAX_CHARS = 800
/** Request bodies bigger than this are refused before parsing. */
export const BODY_MAX_BYTES = 8_000

export const RETRIEVE_K = 8

export const VISITOR_LIMIT_PER_HOUR = 10
export const DAILY_LIMIT = 200

/**
 * Triage must start answering (first text) within this, or we give up.
 * 15 s: when Groq fails, Triage falls back to gemini-flash-lite, whose first
 * text takes 5-7.5 s. A Render cold start still takes longer (warm-up covers it).
 */
export const FIRST_TEXT_TIMEOUT_MS = 15_000
/** Whole answer; Netlify allows streamed responses 60 s. */
export const TOTAL_TIMEOUT_MS = 25_000

export const LOG_QUESTION_MAX_CHARS = 200

/** The model starts every refusal / "not in my notes" answer with this; the server strips it and sends declined: true. */
export const DECLINE_MARKER = '[NOT_IN_NOTES]'

export const MESSAGES = {
  notInNotes: `I couldn't find that in Karan's notes. Try asking about his projects, skills, experience or availability, or email him at ${CONTACT_EMAIL}.`,
  visitorLimit: `You've asked a lot of questions this hour, so Karan's assistant is taking a break. Try again in a little while, or email Karan at ${CONTACT_EMAIL}.`,
  dailyLimit: `Karan's assistant has answered all the questions it can for today. Try again tomorrow, or email Karan at ${CONTACT_EMAIL}.`,
  badRequest: 'Please send a question between 1 and 500 characters.',
  forbidden: 'This endpoint only answers requests from Karan’s site.',
}
