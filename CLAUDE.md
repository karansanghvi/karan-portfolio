# Karan Sanghvi — Portfolio

Personal portfolio for Karan Sanghvi, a software engineer (M.S. CS, Northeastern University, Seattle) focused on full-stack and AI/ML.
The whole site looks and behaves like a dark code editor, with a 3D "mini-Karan" character who types at a desk and moves across the page as you scroll.

## Source of truth
- `design-reference/portfolio-v3-design.html` is the approved design. Use it for exact colors, sizes, spacing, copy, layout, the 3D character code and the panel logic.
- That file uses a design tool's template syntax (`{{holes}}`, `<sc-for>`, `<sc-if>`, `class Component extends DCLogic`). Treat it as a REFERENCE: rebuild it as clean React components. Never copy that syntax into the app.
- Any screenshots in `design-reference/` show the intended look.
- Do not invent content, numbers or links. If something is missing, leave a clear `TODO` and tell me.

## Stack
- Vite + React + TypeScript
- three, @react-three/fiber, @react-three/drei for the 3D character
- framer-motion for reveals and the hero name animation
- @fontsource/jetbrains-mono and @fontsource/inter (self-hosted fonts)
- Plain CSS with CSS variables (no CSS framework). Component styles in CSS modules or co-located CSS files.
- Deploys on Netlify (netlify.toml; serverless code as Netlify Functions in `netlify/functions/`)

## Design tokens (define once in `src/styles/tokens.css`)
- Background `#0A0D12` · surface `#0F141B` · surface-2 `#141A23` · border `#1F2835`
- Text `#E2E8F0` · body `#CBD5E1` · muted `#94A3B8` · comment `#7D8CA3` · line numbers `#4B5A6E`
- Teal (primary accent) `#5EEAD4` · amber `#FFB454` · purple `#C3A6FF` · blue `#7AB8FF` · green `#A6E3A1` · pink `#FF8FB1`
- Status bar `#0F3D38` with text `#CFFAF3`
- Fonts: JetBrains Mono for headings, code and UI labels; Inter for body text
- Mobile breakpoint: 1000px (below it: single column, no left icon bar, character parks in the bottom-right corner)

## Folder structure
```
src/
  data/          all content: profile, skills, education, experience, projects, askKaran, career, extensions
  styles/        tokens.css, global.css
  components/
    layout/      TitleBar, FileTabs, ActivityBar, StatusBar, EditorShell
    background/  CodeBackground (canvas: line numbers, faint code, active line, minimap)
    sections/    Hero, About, Skills, Education, Experience, Projects, AskKaran, Contact
    mascot/      Mascot3D (model, animations, scroll choreography, speech bubble)
    panels/      SidePanel, Explorer, Search, SourceControl, Extensions
  hooks/         useScrollSection and other shared hooks
design-reference/
```

## Conventions
- All text and data live in `src/data/*.ts` as typed objects. Components only render data; no hard-coded content inside components.
- One component per file; keep files small and readable.
- Section order and ids: hero, about, skills, education, experience, projects, ask, contact.
- Accessibility: real `<button>`/`<a>` elements, `aria-label` on icon-only buttons, visible focus states, text contrast at least 4.5:1.
- Respect `prefers-reduced-motion` (turn off non-essential animation).
- Performance: lazy-load the 3D character after first paint, cap device pixel ratio at 2, pause rendering when the tab is hidden.
- No new dependencies without asking me first.

## How we work
- We build in phases, one phase per session. Phase order:
  0 foundations · 1 editor shell · 2 background · 3 hero · 4 content sections ·
  5 scroll tracking · 6 3D character · 7 editor panels · 8 Ask Karan UI
  (scripted answers) · 9 polish · 9.5 pre-launch features · 10 launch
- At the start of each phase, propose a short plan and wait for my OK before writing code.
- Only work on the current phase. Do not refactor or restyle other parts unless I ask.
- After each phase, make sure `npm run build` passes with no TypeScript errors, then summarise what changed.

## Status
- [x] Phases 0–9.5: built, including every pre-launch item below.
- [x] Phase 10 launch: live at https://karansanghvi.netlify.app (Netlify, no
  custom domain). Lighthouse 97 / 100 / 100 / 100 (performance, accessibility,
  best practices, SEO); `/api/github` returns real activity.
- [ ] Next: real Ask Karan (see "After launch").

### Where we are / what's next (2026-12-21)
- Done and committed locally on main (not pushed or deployed): hybrid
  retrieval + pinned summary (`f79118f`), retrieval regression gate
  (`1fe0b56`), prompt rules 2/10/13 (`84db03e`), dev-only daily limit
  override `ASK_DEV_DAILY_LIMIT` (`c16418f`), 15 s first-text timeout and
  "Still thinking…" bubble (`5ba952b`). `npm test`, `npm run lint` and
  `npm run build` pass; the gate is PASS.
- Held-out rerun done 2026-12-21 (see Held-out history): 33/38 on-topic
  correct, 9/9 off-topic declined, 0 invented facts; all 46 completed
  answers came from groq-large (Groq has recovered).
- Remaining answer gaps, all wrong declines rather than wrong facts:
  start before summer 2027, years of experience, iOS (and Austin, which
  had the right content but carried the decline marker).
- Next:
  1. Push and deploy (Karan), then follow the README launch checklist
     (hybrid log line, cold-start `loadMs`, model cached on 2nd deploy).
  2. Optional: `/api/warm` always answers 204, so a local eval can start
     before Triage is awake (the first held-out question timed out).

## Before launch (required) — phase 9.5 · done
- Live GitHub activity in the Source control panel and status bar (Netlify
  Function at `/api/github` + GitHub API; `GITHUB_TOKEN` in Netlify env vars,
  Functions scope; test locally with `npx netlify dev`). The current Live tab and "last push" are
  PREVIEW sample data and must not be visible at launch: make them real, or
  hide them.
- Ctrl+K / Cmd+K opens the Search panel (desktop), Escape closes it.
- More mascot poses: "juggling" for Skills (glowing tech cubes he juggles) and
  "pointing" for Projects (points toward the project cards).
- Ask Karan launches with its scripted answers, clearly marked as a demo with
  a "Live AI answers coming soon" note (no backend yet).

## After launch (next)
- Real Ask Karan: RAG over resume and project notes, routed through Triage;
  then remove the demo/coming-soon labels.
- Answers come from Triage (OpenAI-compatible API at
  https://api.gettriage.dev/v1, model "auto"), called only from a Netlify
  Function `/api/ask`. The key is `TRIAGE_API_KEY` in Netlify env vars
  (secret; never sent to the browser).
- Retrieval: hybrid search over a small knowledge base in `knowledge/`: BM25
  (with job-wording synonyms and typo tolerance) plus local MiniLM
  embeddings, fused by reciprocal rank fusion (Phase B2, done 2026-12-18).
  A pinned profile summary (`knowledge/profile-summary.md`, `pinned: true`)
  goes to the model with every question, outside the index and outside k.
- The retriever only ranks (top k = 8, plus low floors for obvious garbage:
  BM25 score 1.0 and cosine 0.2). It never judges relevance. Off-topic handling belongs to the LLM
  in Phase C: the system prompt says to answer only from the provided notes
  and decline otherwise. Below the floor, `/api/ask` can skip the LLM call.
- Limits: 10 questions per visitor per hour, 200 per day overall.
- Scripts in `scripts/` run with Node 24's built-in type stripping (Netlify
  `NODE_VERSION = "24"`): erasable syntax only (no enums, namespaces or
  parameter properties) and explicit `.ts` import extensions.
- Retrieval eval: tune the floor and synonyms on `knowledge/eval/questions.json`
  only. `knowledge/eval/heldout.json` is Karan's held-out set; never tune on it.
  `npm run eval:retrieval` reports hit@1/3/5/8 for both sets; held-out is
  reported, not gated.
- Regression gate (`scripts/retrieval-gate.ts`), run by `npm test` and so by
  every `npm run build` / Netlify build: tuning hit@5 >= 95%, and every
  off-topic tuning question that reaches the model (above the floors) needs
  a recorded end-to-end decline in `knowledge/eval/declines.json`. Builds
  can't call Triage, so record declines with
  `npm run eval:answers -- --set offtopic --record` after adding an
  off-topic question or changing the prompt.
  - Held-out history:
    - First result (2026-12-18, before any changes): hit@3 62.5% (5/8),
      3/3 off-topic rejected. Misses: "real customers", "move to Austin",
      "browser extension" (all rejected by the coverage gate).
    - After design change (held-out questions already seen), 2026-12-18:
      hit@1 87.5% (7/8), hit@3 87.5% (7/8), hit@5 100% (8/8). Off-topic is no
      longer rejected by the retriever (the LLM declines it).
    - After the knowledge-note pairing change (AssetADD title and heading now
      say "built for a client"; a side effect, not tuning), 2026-12-18:
      hit@1/3/5 100% (8/8). "real customers" now ranks AssetADD in the top 3.
  - Tuning-set label fix, 2026-12-18: the role-fit FAQ sections (AI/ML,
    full-stack/SDE, Android) made faq.md the top hit for `skills-android`
    ("Does he know Kotlin and Android development?"), a correct answer, so
    faq.md was added to its expected files. Before the fix tuning hit@1 read
    88% (22/25); after it, 92% (23/25). Held-out unchanged (100%).
  - Broad question banks, 2026-12-18 (before the robustness changes; BM25,
    k 5, 80 chunks): tuning 128 on-topic + 15 off-topic: hit@1 85.2%,
    hit@3 94.5%, hit@5 95.3%. Held-out 38 on-topic + 9 declined (Karan's 36
    added as written): hit@1 92.1%, hit@3 100%, hit@5 100%. Hits count by
    file, so a same-file chunk that doesn't answer (e.g. "where has he
    worked" → faq "how does he like to work") still counts; the end-to-end
    answer eval is the real check. Two held-out questions ("did he do any
    internships?", "what's his GPA?") were already in the tuning set from
    phase B.
  - After the robustness changes (pinned summary, k 8, job-wording
    synonyms, typo tolerance, hybrid BM25 + MiniLM with RRF), 2026-12-18:
    tuning hit@1 89.1%, hit@3 96.9%, hit@5 97.7%, hit@8 100%. Held-out
    hit@1 89.5% (down from 92.1%), hit@3/5/8 100%. Fusion settings were
    left at the defaults (rrfK 60, equal weights): a tuning-set sweep moved
    results by at most one question.
  - End-to-end held-out answers, first result (47 questions, before any
    prompt change), 2026-12-18: 31/38 answered correctly, 9/9 declined
    correctly, 2 invented facts. Details: 9/9 off-topic declined; 31/38 on-topic answered
    correctly; 2 more had correct content but were flagged as declines
    (start before summer 2027, Texas); 3 wrongly declined (Austin, iOS,
    years of experience, the last without inventing a total); 2 invented
    or wrong facts (nStore internship called "a team project"; "strongest
    languages include JavaScript/TypeScript"). 21 of the 47 first got
    Triage 503s under a 0.4 s burst and were rerun with a 4 s pause.
  - End-to-end held-out answers, after prompt fix (held-out seen once),
    2026-12-18: incomplete. Triage's Groq provider was failing and Triage
    fell back to gemini-flash-lite, whose first text took 5-7.5 s, so 29 of
    47 hit the 8 s first-text timeout or a Triage error and got the offline
    answer. Of the 18 that completed (17 gemini-flash-lite, 1 groq-large):
    6/6 off-topic declined, 10/12 on-topic answered correctly, 2 wrongly
    declined (iOS, years of experience), 0 invented facts. Not comparable
    to the 31/38 first result.
  - End-to-end held-out answers, after prompt fix (held-out seen once),
    2026-12-21, with the 15 s first-text timeout, 8 s pause, one run:
    33/38 on-topic answered correctly, 9/9 off-topic declined, 0 invented
    facts (42/47 automatic checks). Models: groq-large 46, groq-small 0,
    gemini-flash-lite 0, plus 1 offline. Misses: "real customers" timed
    out at 15 s (Triage never sent headers; first question of the run,
    likely still waking up); 3 wrongly declined without inventing
    anything (start before summer 2027, years of experience, iOS); Austin
    had the right content (open to other cities, happy to relocate) but
    carried the decline marker. Texas now passes. One minor slip: "is he
    good at frontend?" says he "teaches" MERN as a TA (the role ended Jun
    2026) and opens with an evaluative "strong frontend abilities".
    First text median 3.4 s (2.9-12.4 s); "phone app experience" took
    12.4 s and would have hit the old 8 s timeout. Cost $0.0144. Compared
    with the first result (31/38, 2 invented facts): +2 correct, 0
    invented.
  - Former Phase B2 case: "Has he built anything that real customers actually
    use?" ranked AssetADD 4th (Moodify first), a vocabulary gap ("real
    customers" vs "client", "production", "users"). Since the knowledge fix
    (AssetADD "built for a client" in its title and heading) it ranks in the
    top 3.
- Phase B2 (done 2026-12-18): hybrid retrieval behind the `Retriever`
  interface (`netlify/lib/rag/hybrid.ts`, `ask-retriever.ts`).
  - Model: Xenova/all-MiniLM-L6-v2 quantized ONNX, run with onnxruntime-web
    (WASM) and @huggingface/tokenizers; pinned revision + SHA-256 in
    `netlify/lib/rag/model-files.ts`.
  - Build: `npm run knowledge` = build-knowledge → fetch-model (download
    once into `node_modules/.cache/ask-model`, which Netlify caches) →
    embed-chunks (vectors into `netlify/lib/rag/model/embeddings.json`,
    skipped when up to date). `netlify/lib/rag/model/` is gitignored and
    shipped with the ask function via `included_files` (ask.zip 22 MB
    zipped, 40 MB unzipped).
  - If the download fails, the build warns loudly and continues; `/api/ask`
    then uses BM25 only. At start it logs `{"fn":"ask","retrieval":"hybrid",
    "loadMs":…}` or `{"retrieval":"bm25-only","reason":…}`.
  - Local timing: model load ~0.2 s, question embedding ~5 ms, ~300 MB RSS.
    Real cold-start numbers: check the draft deploy's function log.
- Phases:
  - [x] A knowledge base (`knowledge/*.md`)
  - [x] B chunking + retrieval + test set (`scripts/build-knowledge.ts` →
    `netlify/lib/rag/chunks.json`, generated on every build and gitignored;
    BM25 behind the `Retriever` interface in `netlify/lib/rag/`;
    `npm run eval:retrieval` over `knowledge/eval/`)
  - [x] C `/api/ask` Netlify Function (`netlify/functions/ask.ts`; logic,
    prompt, limits and Triage client in `netlify/lib/ask/`; `npm test`).
    Env: `TRIAGE_API_KEY`, `ASK_IP_SALT`, optional `ASK_LOG_QUESTIONS=false`.
    Limits counted in Netlify Blobs (`@netlify/blobs`), plus a built-in
    20-per-60s flood guard. Logs `triageMs` (time until Triage sent headers;
    missing on a timeout = Triage never answered, e.g. a cold start) and
    `firstTextMs`. First-text timeout is 15 s (raised from 8 s on
    2026-12-21 so the gemini-flash-lite fallback, first text after
    5-7.5 s, still answers; a cold start takes far longer, and the scripted
    fallback is better). After ~5 s with no words, mini-Karan's "Let me
    think…" becomes "Still thinking…" (front end only, `STILL_THINKING_MS`
    in `src/utils/askRules.ts`). Cold starts are handled by the warm-up
    below.
  - [x] D front end: the terminal streams from `/api/ask`
    (`src/utils/askStream.ts`, `src/hooks/useAskKaran.ts`), with a routing
    line and Stop. Sources are not shown to visitors (since "fix: hide sources
    from visitors"); the server still sends them in `meta` and logs them. Errors fall back to the offline answers in
    `askKaran.ts`; 429 shows the server's message. Demo/coming-soon labels
    removed. The banner is plain language ("answers from Karan's resume,
    projects and experience"); the front end imports nothing from `chunks.json`. `npm run dev` gets a dev-only `/api/ask` stand-in in
    `vite.config.ts` that sends the "unavailable" error event.
  - [ ] E hardening and launch. Code done; deploys are Karan's.
    - Refusals start with `[NOT_IN_NOTES]` (`DECLINE_MARKER` in
      `netlify/lib/ask/config.ts`). `DeclineFilter` (`decline.ts`) strips it
      even when it arrives split, and `done` gets `declined: true`. The front
      end (`src/utils/askRules.ts`) hides the routing line for declined or
      fallback answers and leaves them out of history.
    - `ASK_DISABLED=true` is the kill switch (offline answers, no counting).
      `ASK_DEV_VISITOR_LIMIT` (hourly) and `ASK_DEV_DAILY_LIMIT` (daily) work
      only when `NETLIFY_DEV=true`; production stays 10/hour, 200/day. The daily
      429 sends `Retry-After` until UTC midnight.
    - `npm run eval:answers` (needs a running netlify dev) runs
      `knowledge/eval/answers.json` and writes reports to
      `knowledge/eval/results/` (git-ignored). It has 5 `fresh` slots for
      Karan's own questions, which give the honest number.
    - First run, 2026-12-18: 18/18 automatic checks passed. One run was
      retried after a Triage 503. 6/6 model refusals carried the marker; 2
      more were below-floor fallbacks.
    - Fresh result (Karan's 5 questions, first run before any change),
      2026-12-18: 5/5 passed automatic checks, 3/5 fully correct on human
      review, 0 wrong facts (fresh-2 left out the quality paired with the
      cost saving; fresh-3 added an inference about payments). fresh-5
      (salary) was declined via the free fallback, not by the model.
      Afterwards the prompt got general rules 6–9 (no added framing, pair
      result numbers, don't merge sections, client work is for a client).
    - Launch checklist: README "Launch checklist (Ask Karan)". After launch:
      mark Ask Karan live in Status.
    - Warm-up (Triage is on Render's free plan and sleeps when idle):
      `/api/warm` (called once per page load from `src/utils/warmTriage.ts`,
      skipped in Vite dev) and the scheduled `warm-schedule` function (every
      10 min, Mon–Fri 08:00–20:00 Pacific, checked in code with Intl;
      `WARM_SCHEDULE_ENABLED=false` turns it off) both GET
      `api.gettriage.dev/healthz`: no key, no cost. Logic and tests in
      `netlify/lib/warm/`. Log lines `{fn:"warm", trigger, status, ms}`;
      `status:"timeout"` or a long `ms` means a cold start. The schedule uses
      about 265 of Render's 750 shared free hours a month.
