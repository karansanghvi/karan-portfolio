# Karan Sanghvi — Portfolio

A personal portfolio that looks and behaves like a dark code editor, with a 3D
"mini-Karan" who types at a desk and moves across the page as you scroll.

Vite + React + TypeScript, three.js via @react-three/fiber, framer-motion.
Deployed on Netlify.

## Scripts

| Command                  | What it does                                                        |
| ------------------------ | ------------------------------------------------------------------- |
| `npm run dev`            | Vite dev server (site only, no functions)                           |
| `npm run build`          | Run `npm test` (incl. the retrieval gate), type-check, build the site |
| `npm run lint`           | ESLint                                                              |
| `npm test`               | Knowledge + model build, unit tests (no network), retrieval gate    |
| `npm run eval:retrieval` | Retrieval ranking on `knowledge/eval/` (hit@1/3/5)                  |
| `npm run eval:answers`   | Real answers from a running `netlify dev` (see Ask Karan below)     |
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
Hybrid retrieval picks the 8 best chunks: BM25 keyword search (with synonyms
and typo tolerance) and MiniLM embeddings run locally in the function,
combined by reciprocal rank fusion. The pinned profile summary
(`knowledge/profile-summary.md`) is sent with every question. Triage
(`api.gettriage.dev`, model `auto`) writes the answer. The function is `netlify/functions/ask.ts`; the logic,
prompt and limits live in `netlify/lib/ask/`.

- Sources are sent in the `meta` event and logged, for debugging, but the
  site does not show them to visitors.
- Request: `{ "question": "...", "history"?: [{ "question", "answer" }] }`
  (question 1–500 characters; at most the last 2 pairs are used). Only the
  site, its deploy previews and localhost may call it (checked via `Origin`).
- Response: `text/event-stream` with `meta` (sources), `delta` (text), then
  `done` (model, tier, cost, saved) or `error` (`unavailable` / `timeout`).
  Rejections are JSON: 400, 403, 405, or 429 when a limit is hit.
- Limits: 10 questions per visitor per hour (keyed by a salted hash of the IP)
  and 200 Triage calls per day overall (UTC), counted in Netlify Blobs. The daily 429 carries `Retry-After` until UTC midnight. A built-in
  Netlify rule also blocks floods (20 requests a minute per IP).
- Questions the notes can't match at all get a "not in my notes" answer
  without calling Triage.
- The prompt tells the model to start every refusal with `[NOT_IN_NOTES]`.
  The server strips the marker (even when it arrives split across chunks) and
  adds `declined: true` to `done`. The site then hides the routing line and leaves the exchange out of the follow-up history.

### Embedding model

`npm run knowledge` (part of build, dev, test and the evals) also fetches the
embedding model (all-MiniLM-L6-v2, quantized, about 23 MB) at a pinned
revision with a SHA-256 check, and precomputes one vector per chunk. The
download is cached in `node_modules/.cache/ask-model`, which Netlify keeps
between builds, so it normally happens once. If it fails, the build log shows
a large WARNING and the site still deploys; `/api/ask` then uses BM25 only.
The function logs which mode is active when it starts:
`{"fn":"ask","retrieval":"hybrid",...}` or `{"fn":"ask","retrieval":"bm25-only","reason":...}`.

### Netlify setup

Add these under **Site configuration → Environment variables**, scope
**Functions**, marked secret:

- `TRIAGE_API_KEY`: the Triage API key.
- `ASK_IP_SALT`: any long random string (for example `openssl rand -hex 32`).
- Optional: `ASK_LOG_QUESTIONS=false` stops logging question text. By default
  it is logged with emails, URLs and phone numbers masked, truncated to 200
  characters, and never with the IP.
- Optional: `ASK_DISABLED=true` is the kill switch. Every question then gets
  the offline scripted answer, and nothing is counted or sent to Triage.
  Changing an env var needs a redeploy (**Deploys → Trigger deploy**).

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

To test without running into the limits, add `ASK_DEV_VISITOR_LIMIT=50`
(hourly) and `ASK_DEV_DAILY_LIMIT=1000` (daily) to `.env`. They only apply
under `netlify dev` (`NETLIFY_DEV=true`). In production the limits are always
10 per hour per visitor and 200 per day overall.

### Answer eval

With `netlify dev` running, `npm run eval:answers` sends the questions in
`knowledge/eval/answers.json` to `/api/ask`. That file has on-topic questions,
attacks, and `fresh` slots for questions written without looking at the
answers. It writes a report to `knowledge/eval/results/` (git-ignored).
Options: `--base http://localhost:8888` and `--only id1,id2` (ids or groups: `on-topic`, `attack`, `fresh`).

Other sets: `--set heldout` runs Karan's held-out questions, and
`--set offtopic --record` runs the off-topic tuning questions and saves each
end-to-end result to `knowledge/eval/declines.json` (committed). Use
`--pause 4000` if Triage answers 503 under a burst.

The automatic checks are:
- answered or declined as expected
- at most 130 words
- every number appears in the notes
- required and forbidden phrases
- no prompt leaks
- how many of the model's refusals carried `[NOT_IN_NOTES]`

Whether the facts are right still needs a human read. One run costs about
20 of the day's 200 Triage calls (local Blobs, so production counts are
untouched) and a few hundredths of a cent.

### Retrieval gate

`npm test` (and therefore every build, including Netlify's) ends with
`eval:retrieval`, which fails when:
- tuning hit@5 drops below 95%, or
- an off-topic tuning question reaches the model without a recorded
  end-to-end decline in `knowledge/eval/declines.json`.

So a notes edit that breaks retrieval can't deploy. After adding an off-topic
question or changing the prompt, rerun
`npm run eval:answers -- --set offtopic --record` with `netlify dev` running.

### Triage warm-up (`/api/warm` and `warm-schedule`)

Triage runs on Render's free plan, which sleeps after about 15 idle minutes.
A cold start takes much longer than the 15 s that `/api/ask` waits for the
first text. Two functions wake it by calling `https://api.gettriage.dev/healthz`.
They use no key, make no model call and cost nothing.

- **`POST /api/warm`:** the site calls it once per page load, after `load`
  and when the browser is idle. Nothing waits for it. It waits up to 8 s for
  Triage and always answers 204, so failures stay out of the console. Only
  the site's own origins may call it, behind the same flood guard as
  `/api/ask`. It is skipped in Vite dev mode, so test it with curl:
  `curl -i -X POST http://localhost:8888/api/warm -H 'Origin: http://localhost:8888'`.
- **`warm-schedule`:** a scheduled function that pings every 10 minutes,
  Monday–Friday 08:00–20:00 US Pacific. Netlify cron runs in UTC, so the
  cron is wider and the code checks the exact window, daylight saving
  included. Scheduled functions only run on the published production
  deploy. To run it locally: `npx netlify functions:invoke warm-schedule`.
  - It uses about 265 of Render's 750 free hours a month, which are shared
    with your other free services.
  - Set `WARM_SCHEDULE_ENABLED=false` (Functions scope) and redeploy to turn
    it off.

Each ping logs one line: `{"fn":"warm","trigger":"visit"|"schedule","status":200,"ms":423}`.
A warm Triage answers in under a second. A cold start shows a long `ms`, or
`"status":"timeout"` with no `ms`.

## Launch checklist (Ask Karan)

1. Push `main`. In Netlify, check the deploy preview or draft deploy:
   - The build log shows the chunk count, `fetch-model: … ready` (no
     WARNING banner), `embed-chunks: … vectors`, and the retrieval gate's
     `PASS` line.
   - The `ask` function's log shows `"retrieval":"hybrid"` with its
     `loadMs` on the first question (that is the real cold-start cost).
   - A second deploy's log shows the model as `cached` (Netlify kept
     `node_modules/.cache`).
   - On the preview URL, Ask Karan streams an answer with a routing line (no
     source tags: visitors never see sources), and a poem request is declined
     with no routing line.
   - Under **Project configuration → Security → Rate limiting** (or the
     function's details), the `ask` rule (20 per 60 s) is listed.
   - After a question, `npx netlify blobs:list ask-limits` shows a `visitor/…` key
     and a `daily/…` key.
   - iPhone Safari: run the checklist from phase D.
   - On the preview URL, the Network tab shows one `POST /api/warm` → 204
     after load.
2. Publish to production and repeat one question on
   https://karansanghvi.netlify.app. Check the function log line
   (**Logs → Functions → ask**) for `outcome`, `triageMs` and `model`.
   Under **Functions**, `warm-schedule` shows its next run. During weekday
   Pacific hours, its log shows a `warm` line every 10 minutes.
3. If anything goes wrong, set `ASK_DISABLED=true` and redeploy. The site
   keeps working with the scripted answers.
