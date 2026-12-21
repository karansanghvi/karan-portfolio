// Captures mini-Karan from the running site, in the pose of one section, as
// a transparent 780×780 PNG for thumbnail.html.
//
// Not part of the site build. Needs Google Chrome and `npx vite` on :5173.
//   node marketing/thumbnail/capture-mascot.mjs hero mascot-hero.png
//   node marketing/thumbnail/capture-mascot.mjs projects mascot-pointing.png
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const SECTION = process.argv[2] ?? 'hero'
const OUT = new URL(`./${process.argv[3] ?? `mascot-${SECTION}.png`}`, import.meta.url)
const SITE = process.env.SITE_URL ?? 'http://localhost:5173/'
const PORT = 9444
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

const profile = mkdtempSync(join(tmpdir(), 'thumb-chrome-'))
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let targets
for (let i = 0; i < 50; i++) {
  try {
    targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()
    if (targets.find((t) => t.type === 'page')) break
  } catch {}
  await sleep(200)
}
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener('open', r))
let id = 0
const pending = new Map()
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data)
  if (m.id && pending.has(m.id)) (pending.get(m.id)(m), pending.delete(m.id))
})
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
const ev = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value
const viewport = (height) => send('Emulation.setDeviceMetricsOverride', { width: 1440, height, deviceScaleFactor: 2, mobile: false })

await send('Page.enable')
await send('Runtime.enable')
// Reduced motion gives the still version of the pose (no jab or sway mid-frame).
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
await viewport(900)
await send('Page.navigate', { url: SITE })
await sleep(4000)
await ev(`document.getElementById(${JSON.stringify(SECTION)}).scrollIntoView({block:'start'})`)
await sleep(3500)

// Fade out everything but the character (opacity keeps layout and scroll, so
// he keeps the section's pose), drop the travel transform so the canvas
// shows at full size, and hide the speech bubble.
await ev(`(() => {
  let el = document.querySelector('.mascot-stage')
  while (el && el !== document.documentElement) {
    for (const sib of el.parentElement.children) if (sib !== el) sib.style.setProperty('opacity', '0', 'important')
    el.parentElement.style.setProperty('background', 'transparent', 'important')
    el = el.parentElement
  }
  const st = document.createElement('style')
  st.textContent = 'html,body{background:transparent!important} .mascot-stage{transform:translate3d(0,0,0)!important;transition:none!important} .speech-bubble{display:none!important}'
  document.head.appendChild(st)
})()`)
// A tiny resize makes the on-demand canvas render again at its new place.
await viewport(901)
await sleep(600)
await viewport(900)
await sleep(1500)
await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } })

// The clip is in page coordinates: add the scroll offset for the fixed stage.
const clip = await ev(`(() => { const r = document.querySelector('.mascot-stage canvas').getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height } })()`)
const shot = await send('Page.captureScreenshot', { format: 'png', clip: { ...clip, scale: 1 }, captureBeyondViewport: true })
writeFileSync(OUT, Buffer.from(shot.result.data, 'base64'))
console.log('wrote', OUT.pathname)
ws.close()
chrome.kill()
