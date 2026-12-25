/**
 * node days.mjs <address> <out> <modules>: ten daily tasks as a person does them, from the page Today. Things are found only by the words on the
 * screen; every press, letter, screen scrolled and wrong turn is counted. WIDTH: 1440 or 390. KEYS=1: with the keyboard alone, and every Tab counted.
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { idle, pictures } from './pictures.mjs'
import { DAYS } from './days-tasks.mjs'

const [base, out, modules] = process.argv.slice(2), ROOT = base + '/sutradhar'
const need = createRequire(path.resolve(modules) + '/'), puppeteer = need('puppeteer-core').default ?? need('puppeteer-core')
const chrome = process.env.CHROME_PATH ?? ['/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p))
const W = Number(process.env.WIDTH ?? 1440), H = W < 500 ? 844 : 900, KEYS = process.env.KEYS === '1', only = process.env.ONLY ?? ''
const mode = KEYS ? 'keys' : String(W)
fs.mkdirSync(out, { recursive: true })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath: chrome, args: ['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--force-color-profile=srgb'] })
const page = await browser.newPage()
await pictures(page)
await page.setViewport({ width: W, height: H, hasTouch: W < 500, isMobile: W < 500 })
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
const still = idle(page), quiet = async () => { await still(); await wait(200) }
const go = async (to) => { await page.goto(ROOT + to.replace(/^\/$/, ''), { waitUntil: 'load', timeout: 120000 }); await quiet() }
const api = (method, p, body) => page.evaluate(async (method, p, body) => { const r = await fetch('/sutradhar/api' + p, { method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) }); return { status: r.status, body: await r.json().catch(() => null) } }, method, p, body)
const text = () => page.evaluate(() => document.body.innerText)

/** What can be pressed or written into, with the words a person sees or hears. Only in the dialog that is open, if one is. */
await page.evaluateOnNewDocument(() => {
  window.__seen = () => {
    const box = [...document.querySelectorAll('dialog[open]')].at(-1) ?? document, floats = [...document.querySelectorAll('.float')]
    const all = [...box.querySelectorAll('a[href], button, input, textarea, select, summary, [role=tab], [role=option], [role^=menuitem], [role=combobox], [role=slider], [role=application], [contenteditable=true]'), ...floats.flatMap((f) => [...f.querySelectorAll('button, [role=option], [role^=menuitem], [role=gridcell]')])]
    const words = (e) => { const by = e.getAttribute('aria-labelledby'); return (e.getAttribute('aria-label') ?? (by ? by.split(' ').map((i) => document.getElementById(i)?.textContent ?? '').join(' ') : null) ?? (e.labels?.length ? [...e.labels].map((l) => l.textContent).join(' ') : null) ?? (e.textContent.trim() || e.getAttribute('placeholder') || e.title || '')).replace(/\s+/g, ' ').trim() }
    return [...new Set(all)].filter((e) => e.checkVisibility({ visibilityProperty: true }) && !e.closest('[inert]') && e.getClientRects().length).map((e) => ({ e, name: words(e), kind: e.getAttribute('role') ?? (e.type && e.tagName === 'INPUT' ? e.type : e.tagName.toLowerCase()), off: e.disabled || e.getAttribute('aria-disabled') === 'true' }))
  }
  window.__find = (want, kind, nth = 0) => {
    const l = window.__seen().filter((x) => !x.off && (!kind || kind.split(',').includes(x.kind))), low = want.toLowerCase()
    for (const f of [(n) => n === low, (n) => n.startsWith(low), (n) => n.includes(low)]) { const m = l.filter((x) => f(x.name.toLowerCase())); if (m.length) return m[Math.min(nth, m.length - 1)].e }
    return null
  }
})

const report = []
async function walk(task) {
  const r = { task: task.name, mode, presses: 0, tabs: 0, letters: 0, screens: 0, wrong: [], steps: [], done: false, seconds: 0 }
  let n = 0
  const snap = async (what) => { r.steps.push(what); await page.screenshot({ path: `${out}/${task.name}-${mode}-${String(++n).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 62 }) }
  const focused = () => page.evaluate(() => { const e = document.activeElement; return e === window.__want })
  /** To a thing with Tab alone, or with the arrows inside a group that is one stop. */
  const reach = async () => {
    const inGroup = await page.evaluate(() => { const g = window.__want.closest('[role=tablist], [role=radiogroup], [role=menu], [role=listbox], [role=grid], [role=toolbar]'); window.__group = g; return !!g && (window.__want.tabIndex < 0 || window.__want.getAttribute('role') === 'option') })
    for (let i = 0; i < 260; i++) {
      if (await focused()) return true
      if (inGroup && (await page.evaluate(() => window.__group.contains(document.activeElement) || document.activeElement?.getAttribute('aria-controls') === window.__group.id))) {
        for (const [k, most] of (await page.evaluate(() => window.__group.matches('[role=grid]'))) ? [['ArrowRight', 40]] : [['ArrowDown', 24], ['ArrowUp', 48], ['ArrowRight', 45]]) for (let j = 0; j < most; j++) { await page.keyboard.press(k); r.tabs++; if (await focused() || (await page.evaluate(() => document.activeElement?.getAttribute('aria-activedescendant') === window.__want.id && !!window.__want.id))) return true }
        return false
      }
      // back, when it lies before where one is
      const before = i ? r.back : (r.back = await page.evaluate(() => { const a = document.activeElement; return !!a && a !== document.body && !!(window.__want.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING) }))
      if (before) await page.keyboard.down('Shift'); await page.keyboard.press('Tab'); if (before) await page.keyboard.up('Shift'); r.tabs++
    }
    return false
  }
  const k = {
    page, api, go, text, wait, quiet, W, KEYS, r,
    must: (ok, what) => { if (!ok) throw new Error(what) },
    /** A way that a person would try, and that leads nowhere. */
    wrong: async (what) => { r.wrong.push(what); console.log('   wrong turn:', what); await snap('wrong turn: ' + what) },
    note: (what) => { r.steps.push('note: ' + what) },
    is: async (want, kind) => page.evaluate((w, x) => !!window.__find(w, x), want, kind),
    says: async (t) => (await text()).includes(t),
    async press(want, kind, nth = 0) {
      const there = await page.evaluate((w, x, i) => { const e = window.__find(w, x, i); window.__want = e; if (!e) return null; const b = e.getBoundingClientRect(); const far = b.top < 0 ? b.top : b.bottom > innerHeight ? b.bottom - innerHeight : 0; return { far: Math.abs(far) / innerHeight, name: (e.getAttribute('aria-label') ?? e.textContent).trim().slice(0, 50) } }, want, kind, nth)
      if (!there) throw new Error(`nothing is called “${want}”`)
      if (KEYS) {
        if (!(await reach())) throw new Error(`the keyboard does not come to “${want}”`)
        await page.keyboard.press((await page.evaluate(() => window.__want.matches('input[type=checkbox], input[type=radio]'))) ? 'Space' : 'Enter')
      } else {
        r.screens += there.far
        const h = await page.evaluateHandle(() => { const e = window.__want; return e.matches('input[type=checkbox], input[type=radio]') && e.closest('label') ? e.closest('label') : e })
        const b = await h.asElement().evaluate((e) => { e.scrollIntoView({ block: 'nearest' }); const q = e.getBoundingClientRect(); return { top: q.top, bottom: q.bottom } })
        // something fixed may lie over it, as a tray does: a person scrolls on
        if (b.bottom > H - 90 || b.top < 60) await h.asElement().evaluate((e) => e.scrollIntoView({ block: 'center' }))
        await wait(60); await h.asElement().click()
      }
      r.presses++; await quiet(); await snap('press “' + want + '”' + (there.name.toLowerCase() === want.toLowerCase() ? '' : ` (${there.name})`))
    },
    /** `clear`: what stood there goes. */
    async type(label, value, clear = true) {
      const there = await page.evaluate((w) => { const e = window.__find(w, 'text,search,email,number,textarea,combobox,date,time'); window.__want = e; if (!e) return null; const b = e.getBoundingClientRect(); return { far: Math.max(0, -b.top, b.bottom - innerHeight) / innerHeight } }, label)
      if (!there) throw new Error(`no field is called “${label}”`)
      if (KEYS) { if (!(await reach())) throw new Error(`the keyboard does not come to the field “${label}”`) } else { r.screens += there.far; const h = await page.evaluateHandle(() => window.__want); await h.asElement().evaluate((e) => e.scrollIntoView({ block: 'center' })); await h.asElement().click(); r.presses++ }
      if (clear) { await page.keyboard.down('Control'); await page.keyboard.press('a'); await page.keyboard.up('Control') }
      await page.keyboard.type(value); r.letters += value.length; await wait(900); await quiet(); await snap(`write “${value.slice(0, 40)}” into “${label}”`)
    },
    async key(name) { await page.keyboard.press(name); r.presses++; await quiet(); await snap('key ' + name) },
    async file(want, at) {
      const there = await page.evaluate((w) => { window.__want = window.__find(w); return !!window.__want }, want); if (!there) throw new Error(`nothing is called “${want}”`)
      const direct = await page.evaluateHandle(() => (window.__want.matches('input[type=file]') ? window.__want : null))
      if (KEYS && !(await reach())) throw new Error(`the keyboard does not come to “${want}”`)
      if (direct.asElement()) await direct.asElement().uploadFile(at)
      else { const [c] = await Promise.all([page.waitForFileChooser({ timeout: 8000 }), KEYS ? page.keyboard.press('Enter') : page.evaluateHandle(() => window.__want).then((h) => h.asElement().click())]); await c.accept([at]) }
      r.presses++; await wait(2500); await quiet(); await snap(`choose a file at “${want}”`)
    },
    snap,
  }
  const at = Date.now()
  try {
    await api('POST', '/auth/dev', { email: 'owner@example.org' })
    if (task.before) await task.before(k)
    await go(task.from ?? '/m/hand-block/today'); await snap('begin')
    await task.walk(k)
    r.done = true
  } catch (e) {
    r.stopped = String(e.message ?? e); console.log('   STOPPED', r.stopped)
    await page.screenshot({ path: `${out}/${task.name}-${mode}-stopped.jpg`, type: 'jpeg', quality: 75, fullPage: true }).catch(() => {})
    r.could = await page.evaluate(() => window.__seen().map((x) => `${x.kind}${x.off ? ' (off)' : ''}: ${x.name.slice(0, 90)}`)).catch(() => [])
  }
  r.screens = Math.round(r.screens * 10) / 10; r.seconds = Math.round((Date.now() - at) / 1000)
  report.push(r); fs.writeFileSync(`${out}/days-${mode}.json`, JSON.stringify(report, null, 1))
  console.log(`${r.done ? 'done   ' : 'STOPPED'} ${task.name} ${mode}: ${r.presses} presses, ${r.tabs} tabs, ${r.letters} letters, ${r.screens} screens scrolled, ${r.wrong.length} wrong turns, ${r.seconds} s`)
}
await go('/signin')
for (const t of DAYS) if (!only || only.split(',').some((o) => t.name.includes(o))) await walk(t)
await browser.close()
process.exit(report.every((r) => r.done) ? 0 : 1)
