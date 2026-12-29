/** node look.mjs <address> <out> <modules>: pictures and checks of every scene. Exit 1 when a rule is broken. */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { outside } from './outside.mjs'
import { deadline, idle, pictures } from './pictures.mjs'
import { DOOR, inPart, scenes } from './scenes.mjs'

const [base, out, modules] = process.argv.slice(2)
const ROOT = base + '/sutradhar'
const need = createRequire(path.resolve(modules) + '/')
const puppeteer = need('puppeteer-core').default ?? need('puppeteer-core')
const axe = fs.readFileSync(need.resolve('axe-core/axe.min.js'), 'utf8')
const chrome = process.env.CHROME_PATH ?? ['/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p))
const only = (process.env.ONLY ?? '').replace(/^pictures$/, ''), part = process.env.PART ?? ''
let now = 'the sign-in'
fs.mkdirSync(out, { recursive: true })
const report = [], bad = [], missed = []
const note = (scene, width, rule, what) => { bad.push(`${scene} ${width}: ${rule}: ${what}`); console.log('BAD ', scene, width, rule, what) }
const save = () => fs.writeFileSync(`${out}/report.json`, JSON.stringify({ bad, missed, report }, null, 1))
const end = deadline(Number(process.env.MINUTES ?? 19), () => { bad.push('stopped at ' + now); save(); return now })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

const browser = await puppeteer.launch({ executablePath: chrome, args: ['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--force-color-profile=srgb'] })
const page = await browser.newPage()
await pictures(page)
const still = idle(page)
const said = []
page.on('console', (m) => m.type() === 'error' && said.push(m.text()))
page.on('pageerror', (e) => said.push('page error: ' + e.message))
const strays = new Set()
page.on('request', (r) => { const at = outside(r.url(), new URL(page.url().startsWith('http') ? page.url() : base).origin, r.isNavigationRequest(), kit.held ? DOOR : null); if (at) strays.add(at) })
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
const quiet = async () => { await still(); await page.evaluate(() => document.fonts.ready.then(() => 0)); await wait(150) }
const go = async (to) => { await page.goto(to.startsWith('http') ? to : ROOT + to.replace(/^\/(?=\?|$)/, ''), { waitUntil: 'load', timeout: 120000 }); await quiet() }
const api = (method, p, body) => page.evaluate(async (method, p, body) => { const r = await fetch('/sutradhar/api' + p, { method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) }); return { status: r.status, body: await r.json().catch(() => null) } }, method, p, body)
const click = async (text, sel = 'button, a, [role=tab]') => {
  const h = await page.evaluateHandle((t, s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length).find((e) => (e.getAttribute('aria-label') ?? e.textContent).trim().startsWith(t)) ?? null, text, sel)
  const el = h.asElement()
  if (!el) throw new Error(`nothing to click called "${text}"`)
  await el.click(); await quiet()
}
const fill = async (label, value) => {
  const id = await page.evaluate((l) => [...document.querySelectorAll('label')].find((e) => e.textContent.trim().startsWith(l) && e.getClientRects().length)?.htmlFor, label)
  // a search box has its name without a visible label
  const el = id ? await page.$('#' + (await page.evaluate((i) => CSS.escape(i), id))) : (await page.evaluateHandle((l) => [...document.querySelectorAll('input[aria-label]')].find((e) => e.getAttribute('aria-label').startsWith(l) && e.getClientRects().length) ?? null, label)).asElement()
  if (!el) throw new Error(`no field called "${label}"`)
  await el.evaluate((e) => e.select?.())
  if (value) await el.type(value)
  else await el.press('Backspace')
  await quiet()
}
const choose = async (label, option) => {
  const id = await page.evaluate((l) => [...document.querySelectorAll('label')].find((e) => e.textContent.trim().startsWith(l) && e.getClientRects().length)?.htmlFor, label)
  // a field with its label, or a filter that has its name in itself ("Room: Every room")
  const box = id ? await page.$('#' + (await page.evaluate((i) => CSS.escape(i), id))) : (await page.evaluateHandle((l) => [...document.querySelectorAll('[role=combobox][aria-label]')].find((e) => (e.getAttribute('aria-label') === l || e.getAttribute('aria-label').startsWith(l + ':')) && e.getClientRects().length) ?? null, label)).asElement()
  if (!box) throw new Error(`no choice called "${label}"`)
  await box.click()
  await page.waitForSelector('.float [role=option]')
  const h = await page.evaluateHandle((o) => [...document.querySelectorAll('.float [role=option]')].find((x) => x.textContent.trim().startsWith(o)) ?? null, option)
  if (!h.asElement()) { await page.keyboard.press('Escape'); throw new Error(`"${label}" has no choice called "${option}"`) }
  await h.asElement().click(); await quiet()
}
const text = () => page.evaluate(() => document.body.innerText)
const has = async (t) => { if (!(await text()).includes(t)) throw new Error(`the page does not say "${t}"`) }
// answers that are played: they hold through every width and the test of one scene
const played = []
const play = async (f) => { played.push(await page.evaluateOnNewDocument(f)) }
const kit = { play, out, base, browser, page, go, api, click, fill, choose, text, has, quiet, wait }

const sideways = () => page.evaluate(() => { const d = document.documentElement; if (d.scrollWidth <= d.clientWidth + 1) return null
  const boxed = (e) => { for (let p = e.parentElement; p; p = p.parentElement) if (['auto', 'scroll', 'hidden'].includes(getComputedStyle(p).overflowX) && p !== document.body && p !== d) return true; return false }
  const e = [...document.querySelectorAll('body *')].filter((x) => x.getBoundingClientRect().right > d.clientWidth + 1 && !boxed(x)).at(-1)
  return `${d.scrollWidth} in ${d.clientWidth}: ${e?.tagName}.${e?.className} "${e?.textContent.slice(0, 40)}"` })
// a hint in an empty field that is cut at its end (not by `clientWidth`: a field gives it without its padding)
const cutHints = () => page.evaluate(() => {
  const pen = document.createElement('canvas').getContext('2d')
  return [...document.querySelectorAll('input[placeholder]')].filter((e) => !e.value && e.checkVisibility({ visibilityProperty: true, opacityProperty: true })).flatMap((e) => {
    const c = getComputedStyle(e); pen.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`
    const has = e.getBoundingClientRect().width - ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth'].reduce((n, k) => n + parseFloat(c[k]), 0), needs = pen.measureText(e.placeholder).width
    return needs > has + 1 ? [`“${e.placeholder}” needs ${Math.round(needs)}, has ${Math.round(has)}`] : []
  }).join(' | ') || null })
// words pressed so narrow that they stand as a column of letters
const letters = () => page.evaluate(() => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), found = []
  for (let n; (n = w.nextNode()); ) {
    const t = n.data.trim(), e = n.parentElement; if (t.length < 6 || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || getComputedStyle(e).writingMode !== 'horizontal-tb' || e.closest('svg, .hide')) continue
    const r = document.createRange(); r.selectNodeContents(n); const lines = new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size
    if (lines >= 4 && t.length / lines < 3) found.push(t.slice(0, 40))
  }
  return found.slice(0, 3).join('; ')
})
// a word of a table that is broken in its middle, a chosen tab that is cut at the edge of its line, a name on a mark of the plan
const broken = () => page.evaluate(() => {
  const found = []
  for (const td of document.querySelectorAll('td, tbody th')) {
    const w = document.createTreeWalker(td, NodeFilter.SHOW_TEXT)
    for (let n; (n = w.nextNode()); ) {
      if (n.parentElement.closest('.hide, .wrap, .clip, code') || !n.parentElement.checkVisibility()) continue
      for (const m of n.data.matchAll(/[\p{L}\p{M}\p{N}@._]{4,}/gu)) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); if (new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size > 1) found.push('broken: ' + m[0]) }
    }
  }
  for (const e of document.querySelectorAll('.pages [aria-current], [role=tab][aria-selected=true]')) { const a = e.getBoundingClientRect(), b = e.parentElement.getBoundingClientRect(); if (a.width && (a.left < b.left - 1 || a.right > b.right + 1)) found.push('cut: ' + e.textContent) }
  // on a plan nothing written lies on a mark
  for (const plan of document.querySelectorAll('.planframe svg')) {
    const marks = [...plan.querySelectorAll('circle, rect')].filter((e) => e.getAttribute('fill') !== 'transparent').map((e) => e.getBoundingClientRect())
    for (const t of plan.querySelectorAll('text')) {
      const b = t.getBoundingClientRect(), up = t.hasAttribute('transform'), one = up ? b.width / t.childElementCount : b.height / t.childElementCount, air = one * 0.2, dx = up ? air : 1, dy = up ? 1 : air
      if (marks.some((m) => m.left < b.right - dx && m.right > b.left + dx && m.top < b.bottom - dy && m.bottom > b.top + dy)) found.push('on a mark: ' + t.textContent)
    }
  }
  return found.slice(0, 4).join('; ')
})
// at the end of a page nothing lies under the tray; what a box of its own hides does not count
const under = () => page.evaluate(async () => {
  const tray = document.querySelector('.tray'); if (!tray || document.querySelector('dialog[open], .float')) return []
  for (let i = 0, h = -1; i < 6 && h !== document.documentElement.scrollHeight; i++) { h = document.documentElement.scrollHeight; window.scrollTo(0, h); await new Promise((r) => setTimeout(r, 250)) }
  const t = tray.getBoundingClientRect()
  const hid = [...document.querySelectorAll('#page :is(button, a, input, textarea, summary, li, p, td, dd, h2, h3)')].filter((e) => {
    let { top, bottom, left, right } = e.getBoundingClientRect(); if (right - left < 2 || bottom - top < 2 || e.closest('.hide, .skip, [inert]')) return false
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowY !== 'visible') { const b = p.getBoundingClientRect(); top = Math.max(top, b.top); bottom = Math.min(bottom, b.bottom); left = Math.max(left, b.left); right = Math.min(right, b.right) }
    return Math.min(bottom, t.bottom) - Math.max(top, t.top) > 1 && Math.min(right, t.right) - Math.max(left, t.left) > 1
  }).slice(0, 3).map((e) => `${e.tagName}.${e.className} "${(e.getAttribute('aria-label') ?? e.textContent).slice(0, 40)}"`)
  window.scrollTo(0, 0); return hid
})
// a finger needs 44 px; a mouse 36, and 28 in a line of a list or inside the frame of a segmented choice (WCAG 2.2 asks for 24)
const small = (w) => page.evaluate((least, line) => [...document.querySelectorAll('button, a[href], select, input, summary, [role=option], [role=menuitem]')].filter((e) => {
  const r = e.getBoundingClientRect(); if (!r.width || !r.height || e.closest('.hide, .skip') || e.closest('[inert]')) return false
  const inText = e.tagName === 'A' && getComputedStyle(e).display === 'inline'
  if (inText || e.matches('.word')) return false
  if (e.matches('[type=checkbox], [type=radio]')) { const l = e.closest('label')?.getBoundingClientRect(); return !l || l.height < least }
  const tall = e.matches('.pillmain, .pillx') ? e.parentElement.getBoundingClientRect().height : r.height
  return tall < (e.matches('.menurow, .nav a, .btn.small, .ib.small, .seg .btn, .switch button') ? line : least)
}).slice(0, 5).map((e) => `${e.tagName}.${e.className} "${(e.getAttribute('aria-label') ?? e.textContent).slice(0, 40)}" ${Math.round(e.getBoundingClientRect().height)}px`), w <= 480 ? 43.5 : 35.5, w <= 480 ? 43.5 : 27.5)

await go('/signin')
const signed = await api('POST', '/auth/dev', { email: 'owner@example.org' })
if (signed.status >= 400) { console.log('the sign-in failed', signed); process.exit(1) }

for (const s of scenes) {
  if ((only && !only.split(',').some((o) => s.name.includes(o))) || !inPart(s.name, part)) continue
  now = s.name
  if (end.late()) { bad.push(`${s.name}: no time was left`); console.log('NO TIME', s.name); continue }
  const began = Date.now()
  // a test may have left the browser at an address of another program
  if (!page.url().startsWith(ROOT)) await go('/')
  if (s.museum && (await api('GET', `/museums/${s.museum}/manifest`)).status !== 200) { missed.push(s.name); console.log('NOT RUN', s.name, 'the server has no manifest of', s.museum); continue }
  if (s.route && [404, 501].includes((await api('GET', s.route)).status)) { missed.push(s.name); console.log('NOT RUN', s.name, 'the server has no', s.route); continue }
  try {
    if (s.before) await s.before(kit)
    for (const [w, h] of [[1440, 900], [768, 1024], [390, 844]]) {
      said.length = 0
      await page.setViewport({ width: w, height: h })
      await go(s.at); if (s.act) { await s.act(kit, w); await quiet() }
      // pictures further down load when one comes near: in a photograph of the whole page all of them
      await page.evaluate(async () => { const l = [...document.querySelectorAll('img[loading=lazy]')]; for (const i of l) i.loading = 'eager'; await Promise.race([Promise.all(l.map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 4000))]) })
      // a photograph of the whole page makes the window 1 x 1 for a moment, and that scrolls: afterwards the page stands where it stood
      const stood = await page.evaluate(() => scrollY)
      await page.screenshot({ path: `${out}/${s.name}-${w}.png`, fullPage: !s.fold && !(await page.$('dialog[open], .float')) })
      await page.evaluate((y) => new Promise((r) => { scrollTo(0, y); requestAnimationFrame(() => requestAnimationFrame(r)) }), stood)
      for (const t of await under()) note(s.name, w, 'under the tray at the end', t)
      // the tray stands over the page as one scrolls; what lies under it now is free a moment later
      await page.addStyleTag({ content: '.tray { position: static !important }' })
      await page.evaluate(axe)
      const r = await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'], resultTypes: ['violations', 'incomplete'] }))
      for (const v of r.violations) note(s.name, w, 'axe ' + v.id, v.nodes.slice(0, 3).map((n) => `${n.target} ${n.any[0]?.message ?? n.failureSummary}`).join(' | ').slice(0, 500))
      report.push({ scene: s.name, width: w, unsure: r.incomplete.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => String(n.target)).slice(0, 6) })), console: [...said] })
      const over = await sideways(); if (over) note(s.name, w, 'sideways', over)
      const thin = await letters(); if (thin) note(s.name, w, 'a column of letters', thin)
      const cut = await cutHints(); if (cut) note(s.name, w, 'a hint is cut', cut)
      const halves = await broken(); if (halves) note(s.name, w, 'a word is broken or cut', halves)
      for (const t of await small(w)) note(s.name, w, 'small target', t)
      for (const t of said.filter((t) => !/status of 4(0[0-9]|10)|ERR_NAME_NOT_RESOLVED/.test(t))) note(s.name, w, 'console', t.slice(0, 300))
    }
    // 200 % of 1440, and the narrowest phone
    for (const [w, h] of [[720, 450], [360, 740]]) { await page.setViewport({ width: w, height: h }); await go(s.at); if (s.act) await s.act(kit, w); const over = await sideways(); if (over) note(s.name, w, 'sideways', over); const thin = await letters(); if (thin) note(s.name, w, 'a column of letters', thin); const cut = await cutHints(); if (cut) note(s.name, w, 'a hint is cut', cut) }
    // by keyboard: every stop is seen and has a ring
    await page.setViewport({ width: 1440, height: 900 }); await go(s.at)
    const seen = new Set()
    for (let i = 0; i < 70; i++) {
      await page.keyboard.press('Tab')
      const f = await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return { key: e.tagName + '|' + (e.getAttribute('aria-label') ?? e.id ?? '') + '|' + e.textContent.slice(0, 30) + '|' + Math.round(r.x) + ',' + Math.round(r.y + scrollY), ring: c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2, seen: r.width > 0 && r.bottom > 0 && r.top < innerHeight } })
      if (!f || seen.has(f.key)) break
      seen.add(f.key)
      if (!f.ring) note(s.name, 1440, 'no ring', f.key)
      if (!f.seen) note(s.name, 1440, 'focus out of sight', f.key)
    }
    report.push({ scene: s.name, stops: seen.size })
    if (s.test) { await go(s.at); await s.test(kit); console.log('works', s.name) }
    if (s.after) await s.after(kit)
    for (const at of strays) note(s.name, 0, 'address outside /sutradhar', at)
    strays.clear()
    console.log('ok  ', s.name, seen.size, 'stops', Math.round((Date.now() - began) / 1000) + ' s')
    save()
  } catch (e) {
    note(s.name, 0, 'failed', String(e.message ?? e))
    await page.screenshot({ path: `${out}/${s.name}-failed.png` }).catch(() => {})
    // so that the next scene does not begin as somebody else
    if (s.after) await s.after(kit).catch(() => {})
  } finally {
    for (const x of played.splice(0)) await page.removeScriptToEvaluateOnNewDocument(x.identifier).catch(() => {})
  }
}
save()
await browser.close()
console.log(bad.length ? `${bad.length} things are wrong` : 'every rule holds in what was run', missed.length ? `; not run: ${missed.join(', ')}` : '')
// what was not looked at is not proved: a server that lacks a page must not leave this green
process.exit(bad.length || missed.length ? 1 : 0)
