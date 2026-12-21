// Renders thumbnail.html to thumbnail.png (1920×1080) and preview-400.png
// (400 px wide, roughly how it shows in the LinkedIn feed) with headless Chrome.
//
// Not part of the site build.   node marketing/thumbnail/render.mjs
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const PAGE = new URL('./thumbnail.html', import.meta.url).href
const PORT = 9445
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

const profile = mkdtempSync(join(tmpdir(), 'thumb-chrome-'))
// File access: the page loads the site's CSS and fonts by relative path.
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' })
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

await send('Page.enable')
await send('Runtime.enable')
for (const [file, scale] of [['thumbnail.png', 1], ['preview-400.png', 400 / 1920]]) {
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: scale, mobile: false })
  await send('Page.navigate', { url: PAGE })
  await sleep(800)
  const fonts = await ev(`document.fonts.ready.then(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight).join(', '))`)
  const img = await ev(`Promise.all([...document.images].map(i => i.decode())).then(() => [...document.images].every(i => i.naturalWidth > 0))`)
  const lines = await ev(`(() => { const lh = (el) => parseFloat(getComputedStyle(el).lineHeight); const q = document.querySelector('.ask__question'), a = document.querySelector('.ask__answer'); return 'question ' + Math.round(q.offsetHeight / lh(q)) + ' lines, answer ' + Math.round(a.offsetHeight / lh(a)) + ' lines, window bottom ' + Math.round(document.querySelector('.ask__terminal').getBoundingClientRect().bottom) + ', link top ' + Math.round(document.querySelector('.url').getBoundingClientRect().top) + ', title cut ' + (document.querySelector('.ask__title').scrollWidth > document.querySelector('.ask__title').clientWidth) })()`)
  console.log(lines)
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  writeFileSync(new URL(`./${file}`, import.meta.url), Buffer.from(shot.result.data, 'base64'))
  console.log(file, '| fonts:', fonts, '| images ok:', img)
}
ws.close()
chrome.kill()
