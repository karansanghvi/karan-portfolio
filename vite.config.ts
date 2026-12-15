import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * Font files preloaded from index.html, so the two fonts that matter most
 * start downloading with the HTML instead of after the CSS is parsed:
 * JetBrains Mono 800 (the hero name, LCP) and Inter 400 (body text).
 * Only the latin subsets; the hashed names are looked up in the bundle.
 */
const PRELOAD_FONTS = [/\/jetbrains-mono-latin-800-normal-[\w-]+\.woff2$/, /\/inter-latin-400-normal-[\w-]+\.woff2$/]

function preloadFonts(): Plugin {
  return {
    name: 'preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const files = Object.keys(ctx.bundle ?? {}).map((name) => `/${name}`)
        return PRELOAD_FONTS.map((pattern) => {
          const href = files.find((file) => pattern.test(file))
          if (!href) throw new Error(`preload-fonts: no bundled font matches ${pattern}`)
          return {
            tag: 'link',
            attrs: { rel: 'preload', href, as: 'font', type: 'font/woff2', crossorigin: '' },
            injectTo: 'head-prepend' as const,
          }
        })
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), preloadFonts()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          // three.js gets its own chunk, apart from the R3F + scene code in
          // the Mascot3D chunk: both stay lazy (loaded after idle by
          // MascotSlot), download in parallel and cache separately.
          groups: [{ name: 'three', test: /[\\/]node_modules[\\/]three[\\/]/ }],
        },
      },
    },
    // The `three` chunk is ~700 kB minified on its own and can't be split
    // further. It is never on the critical path: it loads lazily after the
    // page is idle. Every other chunk stays well under the default 500 kB.
    chunkSizeWarningLimit: 800,
  },
})
