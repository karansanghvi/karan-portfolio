# Karan Sanghvi — Portfolio

A personal portfolio that looks and behaves like a dark code editor, with a 3D
"mini-Karan" who types at a desk and moves across the page as you scroll.

Vite + React + TypeScript, three.js via @react-three/fiber, framer-motion.
Deployed on Netlify.

## Scripts

| Command           | What it does                                       |
| ----------------- | -------------------------------------------------- |
| `npm run dev`     | Vite dev server (site only, no `/api/github`)      |
| `npm run build`   | Type-check (app, config, Netlify Functions) + build |
| `npm run lint`    | ESLint                                             |
| `npm run preview` | Serve the production build locally (site only)     |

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
   directory (`dist`) and Node 20.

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
