/** What prove.mjs and path.mjs share: node <script> <museum> <out> <modules>. Chrome that reaches no name but ours, its pages, and pressing by the words on the screen. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { MUSEUMS, OFFICE, OWNER, site } from './museums.mjs'

const [museum, out, modules] = process.argv.slice(2)
const need = createRequire(path.resolve(modules) + '/'), puppeteer = need('puppeteer-core').default ?? need('puppeteer-core')
const M = MUSEUMS[museum], SITE = site(museum), manifest = JSON.parse(fs.readFileSync(`museums/${museum}/manifest.json`, 'utf8'))
const ROOMS = new Set(manifest.rooms.map((r) => r.id)), ROOM = manifest.rooms.find((r) => r.level === manifest.levels[0].id)?.id ?? manifest.rooms[0].id
assert.equal(manifest.address, SITE, 'the museum of this run is not the one Sutradhar shows')
fs.mkdirSync(out, { recursive: true })
/** How much longer than the others this museum takes where a processor draws the pictures. */
const SLOW = M.slow ?? 1
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = Date.now() + Number(process.env.MINUTES ?? 17) * 60_000, results = []
const left = (most) => Math.max(1000, Math.min(most, until - Date.now()))

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', protocolTimeout: 240_000 * SLOW, defaultViewport: { width: 1440, height: 860 },
  // no name but ours leads anywhere: this run cannot reach a live museum
  args: ['--no-sandbox', '--host-resolver-rules=MAP *.museum.test 127.0.0.1, MAP accounts.google.com 127.0.0.1, MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--ignore-certificate-errors', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--mute-audio', '--disable-accelerated-2d-canvas'],
})
const said = []
async function open(at = browser) {
  const page = await at.newPage()
  page.on('pageerror', (e) => said.push(`${page.url()}: ${e.message}`))
  page.on('console', (m) => m.type() === 'error' && said.push(`${page.url()}: ${m.text()}`))
  // This machine has no graphics chip, so the browser paints by hand, many seconds for one frame. The museum is untouched, but
  // here it paints only while `__paint` is on (when a picture is wanted). All else goes its way.
  await page.evaluateOnNewDocument(() => {
    try { localStorage.setItem('museum.quality', 'low') } catch { /* a page without storage */ }
    // a frame comes later but stays whole: what is asked for one frame runs in one, in its order (a picture is copied in the frame it is drawn in)
    if (/^\/gallery/.test(location.pathname)) {
      const raf = window.requestAnimationFrame.bind(window)
      let asked = new Map(), n = 0, due = false
      window.requestAnimationFrame = (f) => {
        asked.set(++n, f)
        if (!due) { due = true; setTimeout(() => raf((t) => { const now = asked; asked = new Map(); due = false; for (const g of now.values()) g(t) }), 250) }
        return n
      }
      window.cancelAnimationFrame = (id) => void asked.delete(id)
    }
    const P = WebGL2RenderingContext.prototype
    for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) {
      const real = P[k]
      P[k] = function (...a) { if (window.__paint) real.apply(this, a) }
    }
  })
  return page
}
const shot = (page, name) => page.screenshot({ path: `${out}/${name}.png` }).catch((e) => console.log('no picture of', name, e.message))
const text = (at) => at.evaluate(() => document.body?.textContent ?? '')
async function untilTrue(what, most, f) {
  const end = Date.now() + left(most * SLOW)
  for (;;) {
    const v = await f()
    if (v) return v
    if (Date.now() > end) throw new Error(`not in time: ${what}`)
    await wait(700)
  }
}
const says = (at, words, most = 30_000) => untilTrue(`“${words}”`, most, async () => (await text(at).catch(() => '')).includes(words))
/** A button or link by its words, once it can be pressed. */
async function click(page, words, most = 30_000) {
  const el = await untilTrue(`a button “${words}”`, most, async () => (await page.evaluateHandle((t) => [...document.querySelectorAll('button, a, [role=tab]')].find((e) => e.getClientRects().length && !e.disabled && (e.getAttribute('aria-label') ?? e.textContent).trim().startsWith(t)) ?? null, words).catch(() => null))?.asElement())
  await page.bringToFront(); await el.click(); step(`pressed “${words}”`)
}
const api = (page, method, p, body) => page.evaluate(async (method, p, body) => { const r = await fetch('/sutradhar/api' + p, { method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) }); return { status: r.status, body: await r.json().catch(() => null) } }, method, p, body)
const good = async (page, method, p, body) => { const r = await api(page, method, p, body); assert.ok(r.status < 300, `${method} ${p}: ${r.status} ${JSON.stringify(r.body)}`); return r.body }
const A = `/museums/${museum}`
const go = (page, u) => page.goto(u, { waitUntil: 'load', timeout: left(120_000) })
const step = (what) => console.log('   ', new Date().toISOString().slice(11, 19), what)
const save = () => fs.writeFileSync(`${out}/results.json`, JSON.stringify({ museum, results, said: [...new Set(said)].slice(0, 200) }, null, 1))
setTimeout(() => { save(); console.log(`NOT PROVED: stopped by the clock after ${results.length} parts`); process.exit(1) }, until - Date.now() + 90_000).unref()
async function prove(name, f) {
  const began = Date.now()
  try { const more = await f(); results.push({ name, ok: true, seconds: Math.round((Date.now() - began) / 1000), ...(more ? { more } : {}) }) } catch (e) { results.push({ name, ok: false, seconds: Math.round((Date.now() - began) / 1000), why: e.message.slice(0, 1500) }) }
  console.log(JSON.stringify(results.at(-1)))
}
async function signIn(page, origin) {
  await go(page, `${origin}/sutradhar/signin`)
  await click(page, 'Continue with Google', 60_000)
  await untilTrue('to be let in', 60_000, async () => !page.url().includes('/signin') && (await api(page, 'GET', '/me').catch(() => null))?.body?.person?.email === OWNER)
}
const inner = (page) => page.frames().find((f) => f.parentFrame() === page.mainFrame() && f.url().startsWith(SITE + '/gallery'))
export { open, untilTrue, click, prove, signIn, museum, out, M, SITE, ROOMS, ROOM, wait, until, results, left, browser, shot, text, says, api, good, A, go, step, save, inner }
