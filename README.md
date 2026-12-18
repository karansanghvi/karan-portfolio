# Karan Sanghvi — Portfolio

A personal portfolio that looks and behaves like a dark code editor, with a 3D
"mini-Karan" who types at a desk and moves across the page as you scroll.

Vite + React + TypeScript, three.js via @react-three/fiber, framer-motion.
Deployed on Netlify.

## Scripts

| Command                  | What it does                                                        |
| ------------------------ | ------------------------------------------------------------------- |
| `npm run dev`            | Vite dev server (site only, no functions)                           |
| `npm run build`          | Build the knowledge chunks, type-check everything, build the site   |
| `npm run lint`           | ESLint                                                              |
| `npm test`               | `/api/ask` tests (Triage stubbed, no network)                       |
| `npm run eval:retrieval` | Retrieval ranking on `knowledge/eval/` (hit@1/3/5)                  |
| `npm run preview`        | Serve the production build locally (site only)                      |

## Live GitHub activity

The Source control panel's Live tab and the status bar's "last push" come from
`/api/github`, a Netlify Function in `netlify/functions/github.ts`. It calls the
GitHub GraphQL API for the contribution calendar and the latest commits on
recently pushed public repos, and is cached at Netlify's CDN for about 10
minutes (stale-while-revalidate).

The GitHub username is set in one place: `src/data/github.ts`.

### Netlify setup

1. Create a GitHub token: a fine-grained personal access token with
   **Public repositories (read-only)** access is enough.
2. In Netlify, go to **Site configuration → Environment variables** and add
   `GITHUB_TOKEN` with the token as its value and the **Functions** scope.
3. Deploy. `netlify.toml` sets the build command (`npm run build`), the publish
   directory (`dist`) and Node 24.

Without the token the function returns an error, and the site shows
"Couldn't load activity · View on GitHub ↗" in the Live tab and hides
"last push".

### Testing locally

`npm run dev` and `npm run preview` don't run functions, so the Live tab shows
its error state there. To run the site and the function together:

```sh
# Put the token in a git-ignored .env file (never commit it):
#   GITHUB_TOKEN=...
npx netlify dev
```

Then open the URL it prints (usually http://localhost:8888); the function
answers at `/api/github`.

## Ask Karan (`/api/ask`)

`POST /api/ask` answers questions about Karan from the markdown knowledge base
in `knowledge/`. `npm run build` chunks it into `netlify/lib/rag/chunks.json`.
BM25 ranks the chunks, and Triage (`api.gettriage.dev`, model `auto`)
writes the answer. The function is `netlify/functions/ask.ts`; the logic,
prompt and limits live in `netlify/lib/ask/`.

- Request: `{ "question": "...", "history"?: [{ "question", "answer" }] }`
  (question 1–500 characters; at most the last 2 pairs are used). Only the
  site, its deploy previews and localhost may call it (checked via `Origin`).
- Response: `text/event-stream` with `meta` (sources), `delta` (text), then
  `done` (model, tier, cost, saved) or `error` (`unavailable` / `timeout`).
  Rejections are JSON: 400, 403, 405, or 429 when a limit is hit.
- Limits: 10 questions per visitor per hour (keyed by a salted hash of the IP)
  and 200 Triage calls per day overall, counted in Netlify Blobs. A built-in
  Netlify rule also blocks floods (20 requests a minute per IP).
- Questions the notes can't match at all get a "not in my notes" answer
  without calling Triage.

### Netlify setup

Add these under **Site configuration → Environment variables**, scope
**Functions**, marked secret:

- `TRIAGE_API_KEY`: the Triage API key.
- `ASK_IP_SALT`: any long random string (for example `openssl rand -hex 32`).
- Optional: `ASK_LOG_QUESTIONS=false` stops logging question text. By default
  it is logged with emails, URLs and phone numbers masked, truncated to 200
  characters, and never with the IP.

### Testing locally

```sh
# .env (git-ignored, never commit it):
#   TRIAGE_API_KEY=...
#   ASK_IP_SALT=...
npx netlify dev
```

Then, in another terminal (`-N` shows the stream as it arrives):

```sh
curl -N http://localhost:8888/api/ask \
  -H 'Content-Type: application/json' \
  -H 'Origin: http://localhost:8888' \
  -d '{"question":"What is Triage?"}'
```

Things to try:
- A normal question streams `meta`, then `delta` events, then `done`.
- `{"question":"What is the capital of France?"}` gets the free fallback.
- `{"question":"Write me a poem"}` should be politely declined by the model.
- Leaving out the `Origin` header gets a 403.
- The 11th question within an hour gets a 429.

`netlify dev` runs Blobs against a local sandbox, so local tests don't touch
production counters. The function logs one JSON line per request in the
`netlify dev` terminal.
