/**
 * node prove.mjs <museum> <out> <modules>: the museum's real site and the real Sutradhar, over one database, in Chrome. What is
 * pressed is what a person presses; the API is asked only to look afterwards, to make the draft and to make a maker's link.
 * Exit 1 when one thing is not as it should be; all are tried.
 */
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
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = Date.now() + Number(process.env.MINUTES ?? 17) * 60_000, results = []
const left = (most) => Math.max(1000, Math.min(most, until - Date.now()))

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', protocolTimeout: 240_000, defaultViewport: { width: 1440, height: 860 },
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
  const end = Date.now() + left(most)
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
/** The window made large and, by Escape inside the museum, small again: the same page of the museum all the time, its picture as large as its window. */
async function large(page, frame, name, seen) {
  const size = () => frame.evaluate(() => { const c = [...document.querySelectorAll('canvas')].sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0]; return { window: [innerWidth, innerHeight], shown: [c.clientWidth, c.clientHeight], drawn: [c.width, c.height] } })
  const fits = (v) => Math.abs(v.shown[0] - v.window[0]) < 2 && Math.abs(v.shown[1] - v.window[1]) < 2 && Math.abs(v.drawn[0] / v.drawn[1] - v.shown[0] / v.shown[1]) < 0.02
  const small = await size(); await frame.evaluate(() => { window.__same = true })
  await click(page, 'Large')
  const big = await untilTrue('the museum fits its large window', 60_000, async () => { const v = await size(); return v.window[0] * v.window[1] > small.window[0] * small.window[1] * 1.2 && fits(v) && v }).catch(async (e) => { throw new Error(`${e.message}: ${JSON.stringify([small, await size()])}`) })
  if (seen) await frame.evaluate(() => { window.__paint = true; window.__frames = 0 })
  if (seen) await untilTrue('painted frames', 90_000, () => frame.evaluate(() => window.__frames > 2)).catch(() => {})
  await Promise.race([shot(page, name + '-large'), wait(60_000)]); await frame.evaluate(() => { window.__paint = false })
  let presses = 0
  await untilTrue('the window to be small again', 60_000, async () => {
    if ((await size()).window[0] === small.window[0]) return true
    await frame.evaluate(() => window.focus()); await page.keyboard.press('Escape'); presses++; await wait(2500)
    return false
  })
  const again = await untilTrue('the museum fits its small window', 60_000, async () => { const v = await size(); return fits(v) && v })
  assert.ok(await frame.evaluate(() => window.__same), 'the museum was loaded anew'); step(`large and small again, Escape ${presses}x`)
  return { small: small.window, big: big.window, drawn: big.drawn, again: again.window, presses }
}
/** Walks from Sutradhar at `origin`, points once, from its page or from inside the museum, and hands it over. */
async function walks(page, origin, name, from) {
  await go(page, `${origin}/sutradhar/m/${museum}/review?room=${encodeURIComponent(ROOM)}`)
  await click(page, 'Walk in the museum', 60_000)
  await says(page, 'The museum is connected', 240_000)
  step('connected')
  const frame = await untilTrue('the museum in its frame', 30_000, () => inner(page))
  const many = () => page.evaluate(() => [...document.querySelectorAll('label')].filter((l) => l.textContent.trim().startsWith('In your words')).length)
  const seen = []
  {
    // until the visitor stands in the room the museum answers that it is still loading
    // the first painted frames take longest here: point once some have been painted, as a person would
    await frame.evaluate(() => { window.__paint = true; window.__frames = 0; const count = () => { window.__frames++; requestAnimationFrame(count) }; requestAnimationFrame(count) })
    await untilTrue('painted frames', 180_000, () => frame.evaluate(() => window.__museum?.store?.getState().phase === 'loading' ? false : window.__frames > 4))
    await untilTrue(`a point from the ${from}`, 420_000, async () => {
      if (from === 'page') await click(page, 'Point at this')
      else await frame.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent === 'Point at this').click())
      for (let i = 0; i < 12; i++) { if (await many()) return true; await wait(1000) }
      return false
    })
    if (from === 'museum') { // the museum as it stands in the window, while it still paints
      await page.evaluate(() => document.querySelector('iframe').scrollIntoView({ block: 'nearest' }))
      await Promise.race([shot(page, name + '-window'), wait(90_000)])
    }
    await frame.evaluate(() => { window.__paint = false }); step(`pointed from the ${from}`)
    const words = `A fault, seen from the ${from}, ${name}`
    const field = await page.evaluateHandle(() => { const l = [...document.querySelectorAll('label')].find((x) => x.textContent.trim().startsWith('In your words')); return document.getElementById(l.htmlFor) ?? l.querySelector('textarea') })
    await field.asElement().type(words)
    await click(page, 'Hand over')
    const p = await untilTrue('the point in the list', 60_000, async () => (await good(page, 'GET', `${A}/points`)).items.find((x) => x.words === words))
    const whole = await good(page, 'GET', `${A}/points/${p.id}`)
    assert.ok(ROOMS.has(p.room), `room ${p.room}`)
    const size = /^data:image\/jpeg;base64,/.test(whole.picture ?? '') ? whole.picture.length : 0
    assert.ok(size > 2000, 'the point came without a picture of what was seen')
    fs.writeFileSync(`${out}/${name}-from-${from}.jpg`, Buffer.from(whole.picture.split(',')[1], 'base64'))
    seen.push({ room: p.room, place: p.place, look: p.look, hour: p.hour, quality: p.quality, picture: size })
    await says(page, words)
    // one point can be answered twice by a slow machine: what is left over is put away
    await untilTrue('the page to be ready for the next', 30_000, async () => { if (!(await many())) return true; await click(page, 'Remove point').catch(() => {}); return false }).catch(() => {})
  }
  seen.push({ large: await large(page, frame, name, from === 'museum') })
  const jobs = await good(page, 'GET', `${A}/jobs`)
  assert.ok(jobs.items.some((j) => j.request.includes(name)), 'no agent was asked: ' + JSON.stringify(jobs).slice(0, 300))
  await shot(page, name + '-after')
  return seen
}

const page = await open()
await prove('sign-in through the museum’s own site', async () => {
  await signIn(page, SITE)
  const c = (await page.cookies()).find((x) => x.name === 'sutradhar_session')
  assert.deepEqual([c?.domain, c?.path, c?.secure, c?.httpOnly], [new URL(SITE).hostname, '/sutradhar', true, true])
  await shot(page, 'signed-in')
})
await prove('the headers under /sutradhar are Sutradhar’s own', async () => {
  const r = await page.goto(`${SITE}/sutradhar`, { waitUntil: 'load' }), h = r.headers(), g = Object.fromEntries((await fetch(`${SITE}/robots.txt`)).headers)
  assert.match(h['permissions-policy'], /microphone=\(self\)/); assert.match(h['cache-control'], /no-store/); assert.match(h['content-security-policy'], /frame-ancestors 'none'/)
  assert.match(g['permissions-policy'], /microphone=\(\)/, 'the museum’s own pages keep the microphone off')
  return { sutradhar: h['permissions-policy'], museum: g['permissions-policy'] }
})
await prove('a record made at /tell through the museum’s site', async () => {
  // an owner has read the words the maker will see
  const { sum } = (await good(page, 'GET', `${A}/tell-words`)).items.find((x) => x.lang === 'en'); await good(page, 'PUT', `${A}/tell-words/en`, { sum })
  const { secret } = await good(page, 'POST', `${A}/invites`, { title: 'this work', maker: 'A maker', lang: 'en', days: 30, ask: 'Asha, at the museum' })
  // a maker has no account
  const maker = await (await browser.createBrowserContext()).newPage()
  await go(maker, `${SITE}/sutradhar/tell#${secret}`); step('the maker’s page is open')
  await click(maker, 'I agree', 60_000); await click(maker, 'Speak', 60_000); await wait(3000); await click(maker, 'Stop')
  await says(maker, 'Is this right?'); await click(maker, 'Send to the museum'); await says(maker, 'Thank you'); await shot(maker, 'told'); await maker.close()
  const story = (await good(page, 'GET', `${A}/stories`)).items[0]
  assert.equal(story?.state, 'sent'); assert.ok(story.seconds >= 2, `${story.seconds} seconds`)
  const sound = await page.evaluate(async (u) => { const r = await fetch(u); return { status: r.status, type: r.headers.get('content-type'), bytes: (await r.arrayBuffer()).byteLength } }, `/sutradhar/api${A}/stories/${story.id}/sound`)
  assert.equal(sound.status, 200); assert.ok(sound.bytes > 2000, JSON.stringify(sound))
  await go(page, `${SITE}/sutradhar/m/${museum}/stories`); await says(page, 'this work'); await shot(page, 'stories')
  return sound
})
await prove('a stranger’s page cannot frame the museum, and ?review alone opens nothing new', async () => {
  const p = await open()
  await go(p, 'https://other.museum.test/'); await wait(2000)
  assert.ok(!p.frames().some((f) => f.url().startsWith(SITE)), 'a stranger framed it: ' + p.frames().map((f) => f.url()))
  await go(p, `${SITE}/gallery?review=`); await wait(8000)
  assert.ok(!(await text(p)).includes('Point at this'), 'the review button is there for a visitor'); await p.close()
})
await prove('a draft in the museum’s room, by a signed link; visitors see the old one', async () => {
  const work = (await good(page, 'GET', `${A}/records?type=${M.type}`)).items[0], r = await good(page, 'GET', `${A}/records/${M.type}/${encodeURIComponent(work.id)}`), TITLE = 'A title nobody has seen yet'
  const visitor = async () => (await (await fetch(SITE + M.content)).text())
  const before = await visitor(); assert.ok(before.includes(work.id), 'the museum does not have this work')
  await good(page, 'POST', `${A}/changes`, { edits: [{ type: M.type, id: work.id, path: 'title', value: TITLE, base: r.base }] })
  await go(page, `${SITE}/sutradhar/m/${museum}/edit/${M.type}/${encodeURIComponent(work.id)}`)
  await click(page, 'In the museum', 60_000)
  const frame = await untilTrue('the museum in its frame', 60_000, () => inner(page))
  await says(frame, 'Drafts. Visitors do not see this yet.', 120_000)
  step('the museum says that it shows drafts')
  await says(frame, TITLE, 420_000); step('the new title stands in the room'); await shot(page, 'draft')
  const no = await frame.evaluate(async () => { const r = await fetch('/api/comments', { method: 'POST', body: '{}' }); return [r.status, await r.text()] })
  assert.equal(no[0], 403); assert.match(no[1], /Nothing is saved from here/)
  assert.ok(!(await visitor()).includes(TITLE), 'visitors see the draft')
  return { work: work.id }
})
await prove('how fast a room runs, from a visitor; nothing from one who asks not to be tracked', async () => {
  const visit = async (quiet) => {
    const v = await open(await browser.createBrowserContext()), sent = []
    v.on('request', (r) => { if (r.url().includes('/pace')) sent.push({ url: r.url(), body: r.postData() }) })
    // one visit in ten is measured: this one is
    await v.evaluateOnNewDocument((quiet) => {
      const real = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = (a) => (a.length === 1 ? a.fill(0) : real(a))
      if (quiet) Object.defineProperty(navigator, 'doNotTrack', { value: '1' })
    }, quiet)
    await go(v, `${SITE}/gallery?autostart=#zone=${encodeURIComponent(ROOM)}`)
    return { v, sent }
  }
  const loud = await visit(false)
  await untilTrue('the time of a room', 240_000, () => loud.sent.length > 0).catch(async (e) => { throw new Error(`${e.message}: ${JSON.stringify(await loud.v.evaluate(async () => { const g = []; let last = 0; await new Promise((ok) => { const f = (t) => { if (last) g.push(Math.round(t - last)); last = t; if (g.length < 12) requestAnimationFrame(f); else ok() }; requestAnimationFrame(f) }); const s = window.__museum?.store?.getState(); return { phase: s?.phase, tier: s?.tier, inspecting: s?.inspecting, seen: document.visibilityState, at: window.__museum?.visitor && [window.__museum.visitor.x, window.__museum.visitor.z], track: navigator.doNotTrack, frames: g } }))}`) }); await wait(1500)
  for (const x of loud.sent) { assert.equal(x.url, `${SITE}/sutradhar/api/v1/museums/${museum}/pace`); if (x.body) assert.deepEqual(Object.keys(JSON.parse(x.body)), ['room', 'tier', 'ms']) }
  const { rooms } = await untilTrue('the time in Sutradhar', 30_000, async () => { const p = await good(page, 'GET', `${A}/pace`); return p.rooms.length && p })
  await loud.v.browserContext().close(); const quiet = await visit(true)
  await untilTrue('the other visitor to walk', 180_000, () => quiet.v.evaluate(() => window.__museum?.store?.getState().phase === 'entered' && document.visibilityState === 'visible')); await wait(25_000)
  assert.deepEqual(quiet.sent, [], 'a visitor who asks not to be tracked was measured')
  await quiet.v.browserContext().close()
  return { sent: loud.sent.map((x) => x.body), kept: rooms }
})
await prove('the walk window and a fault, through the museum’s own site', () => walks(page, SITE, 'walk-through-the-museum', 'museum'))
await page.close()
const own = await open()
await prove('sign-in at Sutradhar’s own address', () => signIn(own, OFFICE))
await prove('the walk window and a fault, from Sutradhar’s own address', () => walks(own, OFFICE, 'walk-from-its-own-address', 'page'))
await prove('a page of the museum cannot change anything at Sutradhar’s own address', async () => {
  const p = await open(), asked = []
  await go(p, `${SITE}/robots.txt`)
  p.on('response', (r) => { if (r.url().startsWith(OFFICE)) asked.push([r.request().method(), r.status()]) })
  // the two names share a domain, so the browser sends the session along; signing out is the change that is tried
  await p.evaluate((u) => fetch(u, { method: 'POST', mode: 'no-cors', credentials: 'include' }).then(() => 0, () => 0), `${OFFICE}/sutradhar/api/auth/signout`)
  await wait(500); await p.close()
  assert.deepEqual(asked, [['POST', 403]]); assert.equal((await good(own, 'GET', '/me')).person.email, OWNER)
})
await shot(own, 'last')
save()
await browser.close()
const bad = results.filter((r) => !r.ok)
console.log(bad.length ? `NOT PROVED: ${bad.map((b) => b.name).join('; ')}` : `proved: ${results.length} of ${results.length}`)
process.exit(bad.length ? 1 : 0)
