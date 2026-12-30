/**
 * node press.mjs <address> <out> <modules>: presses every button, link, tab, tick and list of every screen once, with real clicks,
 * as Translator and as Owner, dialogs included, and lists what does nothing, what is covered, what the server refuses though the
 * screen offers it, and what cannot be pressed at all. A row that repeats is pressed in its first two lines; the rest is counted.
 * Never leaves this machine: every other host has no address here. Exit 1 when something offered does nothing or breaks.
 */
import { LINKS } from './scenes.mjs'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { outside } from './outside.mjs'
import { deadline, idle, pictures } from './pictures.mjs'

const [base, out, modules] = process.argv.slice(2)
const ROOT = base + '/sutradhar'
const need = createRequire(path.resolve(modules) + '/')
const puppeteer = need('puppeteer-core').default ?? need('puppeteer-core')
const chrome = process.env.CHROME_PATH ?? ['/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p))
fs.mkdirSync(out, { recursive: true })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const MOST = 260, MINUTES = 8, DEEP = 3
const ONE = JSON.parse(fs.readFileSync('museums/hand-block/content.json', 'utf8')).artworks[0]
const M = (m, ...s) => s.map((x) => `/m/${m}/${x}`)
const EVERY = ['/', '/new', '/account', ...M('hand-block', 'today', 'content', 'edit/artworks/' + ONE.id, 'plan', 'films', 'files', 'behaviour', 'look', 'languages', 'everything', 'review', 'agents', 'stories', 'tasks', 'checks', 'publishing', 'visitors', 'settings', 'types', 'people', 'connections', 'system'), ...M('clay', 'behaviour', 'settings', 'content'), ...M('stone', 'plan', 'films', 'content'), ...M('made-here', 'types', 'plan', 'languages', 'content', 'settings', 'look', 'behaviour', 'films')]
/** Content opens on the kind somebody last used, and pressing a kind is using it: the address names the first one, so that the same controls are there again. The museum made here is a copy of hand block. */
const FIRST = Object.fromEntries(['hand-block', 'clay', 'stone'].map((m) => [m, JSON.parse(fs.readFileSync(`museums/${m}/manifest.json`, 'utf8')).types.find((t) => !t.settingsOnly).id]))
const address = (route) => { const m = /^\/m\/([^/]+)\/content$/.exec(route)?.[1]; return ROOT + (route === '/' ? '?all=1' : m ? `${route}?type=${FIRST[m] ?? FIRST['hand-block']}` : route) }
/** ROLE: one role only. CORE=1: only the screens judged first. */
const CORE = ['/', ...M('hand-block', 'today', 'content', 'edit/artworks/' + ONE.id, 'publishing', 'people')]
/** HALF=1: hand block's screens and the common ones; HALF=2: the other museums'. For who may press the most, 1 is divided: 1a and 1b. */
const HALF = process.env.HALF, other = (r) => r.startsWith('/m/') && !r.startsWith('/m/hand-block/')
const mine = EVERY.filter((r) => other(r) === (HALF === '2')), PAGES = process.env.CORE ? CORE : HALF === '1a' ? mine.slice(0, 9) : HALF === '1b' ? mine.slice(9) : HALF ? mine : EVERY, ROLES = process.env.ROLE ? [process.env.ROLE] : ['Translator', 'Owner']
let stands = 'the sign-in'
const end = deadline(Number(process.env.MINUTES ?? 19), () => stands)

const browser = await puppeteer.launch({ executablePath: chrome, args: ['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] })
const page = await browser.newPage()
await pictures(page)
const still = idle(page)
await page.setViewport({ width: 1440, height: 900 })
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
let asked = 0, answers = [], broke = [], popups = 0
const strays = new Set()
page.on('request', (r) => { const at = outside(r.url(), base, r.isNavigationRequest()); if (at) strays.add(at) })
page.on('request', (r) => { if (r.url().includes('/api/')) asked++ })
page.on('response', (r) => { if (r.url().includes('/api/') && r.status() >= 400) answers.push(`${r.request().method()} ${new URL(r.url()).pathname} ${r.status()}`) })
page.on('pageerror', (e) => broke.push(e.message.slice(0, 200)))
page.on('dialog', (d) => void d.accept().catch(() => {}))
browser.on('targetcreated', async (t) => { if (t.type() !== 'page') return; const p = await t.page().catch(() => null); if (p && p !== page) { popups++; await p.close().catch(() => {}) } })
// a look at the links would call other sites: its answer is played
await page.evaluateOnNewDocument(LINKS)
await page.evaluateOnNewDocument(() => {
  window.__did = []
  const file = HTMLInputElement.prototype.click
  HTMLInputElement.prototype.click = function () { if (this.type === 'file') window.__did.push('chooses a file'); else file.call(this) }
  const a = HTMLAnchorElement.prototype.click
  HTMLAnchorElement.prototype.click = function () { if (this.download) window.__did.push('gives a file'); else a.call(this) }
  // a link that gives a file, pressed by hand
  document.addEventListener('click', (e) => { if (e.target.closest?.('a[download]')) window.__did.push('gives a file'); if (e.target.closest?.('a[href^="mailto:"], a[href^="tel:"]')) window.__did.push('opens the mail or the telephone') }, true)
  // the browser's own way to take a colour from the screen: nothing is drawn without a window
  if (window.EyeDropper) window.EyeDropper.prototype.open = async () => { window.__did.push('takes a colour from the screen'); throw new DOMException('left', 'AbortError') }
  if (navigator.clipboard) navigator.clipboard.writeText = async () => void window.__did.push('copies')
})
const quiet = async (ms = 200) => { await still(ms); await wait(80) }
const api = (method, p, body) => page.evaluate(async (method, p, body) => { const r = await fetch('/sutradhar/api' + p, { method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) }); return { status: r.status, body: await r.json().catch(() => null) } }, method, p, body)
const signIn = async (email) => { await page.goto(ROOT + '/signin', { waitUntil: 'load', timeout: 120000 }); await quiet(); const r = await api('POST', '/auth/dev', { email }); if (r.status >= 400) throw new Error(`${email} cannot sign in: ${JSON.stringify(r.body)}`) }

/** Everything that can be pressed now, in the uppermost layer. Marked in the page with data-press. */
const list = () => page.evaluate(() => {
  const top = [...document.querySelectorAll('.float')].at(-1) ?? [...document.querySelectorAll('dialog[open]')].at(-1) ?? document.body
  const seen = {}
  document.querySelectorAll('[data-press]').forEach((e) => e.removeAttribute('data-press'))
  return [...top.querySelectorAll('button, a[href], summary, [role=tab], [role=option], [role=menuitem], input[type=checkbox], input[type=radio], select')].filter((e) => e.getClientRects().length && e.checkVisibility() && !e.closest('.skip, .hide, .toasts, [inert]')).map((e) => {
    const name = (e.getAttribute('aria-label') ?? e.labels?.[0]?.textContent ?? e.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 90)
      // the number goes on with every publication; the button is the same one
      .replace(/^(Undo|Put back) Publication \d+.*/, '$1 publication')
      // so does what waits in a museum, with every task laid out here
      .replace(/^\d+(fault|proposal|change|task)s? (to|ready|open)/, '$1s $2') || '(no name)'
    const kind = e.getAttribute('role') ?? (e.type === 'checkbox' || e.type === 'radio' ? e.type : e.tagName.toLowerCase())
    const n = (seen[kind + name] = (seen[kind + name] ?? 0) + 1)
    const key = `${kind} “${name}”${n > 1 ? ' ' + n : ''}`
    e.setAttribute('data-press', key)
    const row = e.closest('tbody tr, .rows > *, .works a, .checks > *, .entry, [role=option], .pick > *, article, li, .grid > *')
    const shell = e.closest('.head-bar, nav, .nav')
    return {
      key, kind, shell: !!shell && !e.closest('dialog, .float'), tray: !!e.closest('.tray'), off: e.disabled || e.getAttribute('aria-disabled') === 'true',
      // the same control in line after line
      group: row ? `${row.tagName}.${row.className}|${kind}|${e.className}|${kind === 'a' || kind === 'option' || e.className === 'word' || e.closest('.orderlist') ? '' : /^\d/.test(name) ? '#' : name.split(' ').slice(0, 1)}` : null,
      here: e.getAttribute('aria-current') === 'page' || (e.tagName === 'A' && e.href === location.href) || (['tab', 'option'].includes(kind) && e.getAttribute('aria-selected') === 'true') || (kind === 'radio' && e.checked) || (kind === 'button' && e.getAttribute('aria-pressed') === 'true' && !!e.closest('[role=group], .seg, .pick, tr')),
      // in the tray a name holds the work or the number that is waiting just now: the control is the same without it
      twin: e.closest('.tray') ? `tray|${kind}|${String(e.className).replace(/\s+/g, ' ')}|${kind === 'a' ? '' : /^(\d|Changes)/.test(name) ? '#' : name.split(/[ :]/).slice(0, 2).join(' ')}` : shell ? `shell|${kind}|${name.replace(/^\d+/, '').replace(/, \d+ waits?$/, '')}` : `${kind}|${name}`,
      toggles: e.hasAttribute('aria-pressed'),
      why: (e.title || (e.getAttribute('aria-describedby') ?? '').split(' ').map((i) => document.getElementById(i)?.textContent ?? '').join(' ')).trim().slice(0, 160),
    }
  })
})
const layer = () => page.evaluate(() => document.querySelectorAll('dialog[open], .float').length)
/** There, and not resting: what an earlier press made of it may have to be done again first. */
const ready = async (key) => { const e = await page.$(css(key)); return !!e && !(await e.evaluate((x) => x.disabled || x.getAttribute('aria-disabled') === 'true')) }
const css = (key) => `[data-press="${key.replace(/["\\]/g, '\\$&')}"]`

/** Presses one and says what came of it. */
async function press(key) {
  const el = await page.$(css(key))
  if (!el) return { gone: true }
  if (await el.evaluate((e) => e.disabled || e.getAttribute('aria-disabled') === 'true')) return { gone: true }
  const kind = key.split(' ')[0], url = page.url()
  asked = 0; answers = []; broke = []; popups = 0
  await page.evaluate(() => {
    window.__did = []; window.__mut = 0; window.__focus = document.activeElement
    window.__ob?.disconnect()
    window.__ob = new MutationObserver((l) => { for (const m of l) if (m.type !== 'childList' || !m.target.closest?.('.toasts') || m.addedNodes.length) window.__mut++ })
    window.__ob.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true, attributeFilter: ['class', 'style', 'aria-expanded', 'aria-pressed', 'aria-selected', 'aria-checked', 'open', 'disabled', 'value', 'd', 'hidden'] })
  })
  const before = await el.evaluate((e) => String(e.type === 'checkbox' || e.type === 'radio' ? e.checked : (e.value ?? '')))
  if (kind === 'select') {
    const v = await el.evaluate((e) => [...e.options].find((o) => !o.disabled && o.value !== e.value)?.value)
    if (v === undefined) return { did: 'has only one choice' }
    await el.select(v)
  } else {
    // a message that may lie over it is put away first, as a person does
    await page.evaluate(() => document.querySelectorAll('.toast .shut').forEach((b) => b.click()))
    // while the page still moves it is brought into sight again; measured when it has stood still for two frames, wherever that is
    await el.evaluate(async (e) => {
      let was = '', same = 0
      for (let n = 0; n < 120 && same < 2 && e.isConnected; n++) {
        e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })
        await new Promise((go) => requestAnimationFrame(go))
        const r = e.getBoundingClientRect(), now = [r.x, r.y, r.width, r.height].join()
        same = now === was ? same + 1 : 0; was = now
      }
    })
    const over = await el.evaluate((e) => { const r = e.getClientRects()[0], t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !t ? 'out of sight' : e.contains(t) || t.closest('label')?.contains(e) ? null : `${t.tagName}.${String(t.className?.baseVal ?? t.className)}` })
    if (over) return { covered: over }
    // what loads by itself when it comes into sight may be gone before the pointer is there
    try { await el.click() } catch (e) { if (/detached/.test(e.message)) return { gone: true }; throw e }
    // a grip says that it goes by the arrow keys: then they are what has to move it, the press alone counts for nothing
    const place = key.match(/place (\d+) of (\d+): move with the arrow keys/)
    if (place) {
      if (place[2] === '1') return { did: 'is the only one' }
      await quiet(150); await el.focus(); await page.evaluate(() => { window.__did = []; window.__mut = 0 })
      await page.keyboard.press(place[1] === '1' ? 'ArrowDown' : 'ArrowUp'); await wait(120)
      const now = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '')
      return now !== key.slice(key.indexOf('\u201c') + 1, -1) && /place \d+ of/.test(now) ? { did: 'moves', answers, broke } : { answers, broke }
    }
  }
  await wait(120); await quiet(150)
  // what is typed or moved goes out a little later
  if (page.url() === url && !asked && !popups && !(await page.evaluate(() => window.__mut || window.__did?.length).catch(() => 1))) { await wait(1000); await quiet(150) }
  if (page.url() !== url) return { did: 'goes to ' + new URL(page.url()).pathname, moved: true, answers, broke }
  const s = await page.evaluate(() => ({ did: window.__did ?? ['loads'], mut: window.__mut ?? 1 })).catch(() => ({ did: ['loads'], mut: 1 }))
  const after = await el.evaluate((e) => (e.isConnected ? String(e.type === 'checkbox' || e.type === 'radio' ? e.checked : (e.value ?? '')) : null)).catch(() => null)
  const did = s.did[0] ?? (popups ? 'opens another page' : asked ? 'asks the server' : s.mut ? 'changes the page' : after !== before ? 'changes itself' : null)
  return { did, answers, broke }
}
let trayAt = null
async function screen(route, shellToo, role) {
  const r = { role, route, pressed: 0, repeated: 0, already: 0, nothing: [], covered: [], refused: [], broke: [], off: [], left: [] }
  const until = Date.now() + MINUTES * 60_000
  await page.goto(address(route), { waitUntil: 'load', timeout: 60000 }); await quiet(300)
  // which museum was looked at last, the columns chosen: as they were, so that the same controls are there again
  const shelf = await page.evaluate(() => JSON.stringify({ ...localStorage })).catch(() => '{}')
  // how the lists were sorted and narrowed is kept with the person: a press on another line must not find them so
  const usualLists = async () => { const l = Object.keys((await api('GET', '/me').catch(() => null))?.body?.prefs?.lists ?? {}); if (l.length) await api('PATCH', '/me', { prefs: { lists: Object.fromEntries(l.map((k) => [k, ''])) } }).catch(() => {}) }
  // planning or publishing uses the only draft up, and most of Publishing stands there only while one waits: then another is made
  const something = async () => { if (role !== 'Owner' || !route.endsWith('/publishing')) return; const d = await api('GET', route.replace('/m/', '/museums/').replace(/publishing$/, 'changes?state=draft&planned=0&limit=200')).catch(() => null); if (d?.status === 200 && !d.body.items.some((x) => x.item === ONE.id)) await seed(role) }
  const open = async (chain) => { await page.evaluate((s) => { const v = JSON.parse(s); for (const k of Object.keys(localStorage)) if (!k.startsWith('sutradhar.out:') && !(k in v)) localStorage.removeItem(k); for (const [k, x] of Object.entries(v)) if (!k.startsWith('sutradhar.out:')) localStorage.setItem(k, x) }, shelf).catch(() => {}); await usualLists(); await something(); await page.goto(address(route), { waitUntil: 'load', timeout: 60000 }); await quiet(300); for (const [i, k] of chain.entries()) { await list(); const x = await press(k); /* a step that is done for good, as "Keep it", is left out when the next can be taken without it */ if (x.gone && chain[i + 1] && (await list(), await ready(chain[i + 1]))) continue; if (x.gone || x.covered) { stop = k + (x.covered ? ' covered by ' + x.covered : ' gone'); return false } } return true }
  let stop = ''
  const seen = async () => 'The page said: ' + (await page.evaluate(() => ([...document.querySelectorAll('dialog[open]')].at(-1) ?? document.getElementById('page') ?? document.body).innerText.replace(/\s+/g, ' ').slice(0, 260)).catch(() => 'nothing'))
  const queue = [], known = new Set(), groups = {}, did = new Set(), off = new Map(), same = new Set()
  const find = async (chain, via = chain) => {
    const all = await list()
    for (const x of all) {
      const id = `${chain.length}|${x.key}`
      if (x.shell && !shellToo) continue
      // the tray is the same below every page: pressed where it is met first
      if (x.tray) { trayAt ??= role + route; if (trayAt !== role + route) continue }
      if (x.off) { if (!known.has(id)) off.set(id, x); continue }
      if (known.has(id)) continue
      if (x.here) { same.add(id); continue }
      same.delete(id)
      off.delete(id); known.add(id)
      if (x.group) { groups[x.group] = (groups[x.group] ?? 0) + 1; if (groups[x.group] > 2) { r.repeated++; continue } }
      queue.push({ key: x.key, chain, via, id, group: x.group, tray: x.tray, twin: x.tray || x.shell ? x.twin : `${chain.length}|${x.twin}` })
    }
    return all
  }
  if (!(await open([]))) return r
  await find([])
  let at = [], depth = await layer()
  // an earlier press used it up (the draft is published, the task is in the bin): laid out anew, and tried once more
  const again = async (q) => { if (q.again || r.pressed >= MOST || end.late()) return false; q.again = true; if (new URL(page.url()).pathname === '/sutradhar/signin') await signIn(role === 'Owner' ? 'owner@example.org' : 'translator@example.org'); await seed(role); queue.push(q); at = ['?']; return true }
  // "To Content" stands there only while nothing waits: the scene publishing-empty presses it
  // a list of works goes on by itself when one comes to its end, so its "Show more" may have done its work before it is pressed
  // "As usual" stands there while a list is sorted or narrowed, and that is kept with the person: a later press may have taken it back. The scenes museums, files, tasks and content-changed press it
  const used = (q) => (q.group && did.has(q.group)) || did.has(q.twin) || q.key === 'a “To Content”' || q.key === 'button “Show more”' || q.key === 'button “As usual”'
  // what uses up the page comes last
  // (an "Undo" that stands there only just after its act is pressed while it is there; the tray's stays)
  const last = (q) => /sign out|delete|take away|disconnect|publish|forget|suspend|take off|refuse|undo publication/i.test(q.key) || (q.tray && /take back|undo/i.test(q.key)) ? 1 : 0
  const gone = []
  let latest = ''
  while (queue.length) {
    queue.sort((a, b) => last(a) - last(b))
    // stay where we are as long as there is something to press here
    const stays = (q) => q.chain.join('>') === at.join('>')
    // first what the last press brought: it may be there only now
    let i = queue.findIndex((q) => stays(q) && !last(q) && latest && q.via.at(-1) === latest); if (i < 0) i = queue.findIndex((q) => stays(q) && last(q) === last(queue[0])); if (i < 0) i = 0
    const [q] = queue.splice(i, 1)
    if (r.pressed >= MOST || Date.now() > until || end.late()) { r.left.push(q.key); continue }
    if (q.chain.join('>') !== at.join('>') || !(await ready(q.key))) {
      let there = await open(q.chain); await list(); at = q.chain
      if ((!there || !(await ready(q.key))) && q.via !== q.chain) { there = await open(q.via); await list(); at = ['?'] }
      if (!there && (await again(q))) continue
      if (!there && used(q)) { r.repeated++; at = ['?']; continue }
      if (!there) { gone.push({ q, says: `${q.key} (could not be reached again by ${[...q.via].join(' > ') || 'the page itself'}; stopped at ${stop}). ${await seen()}` }); at = ['?']; continue }
      depth = await layer()
    }
    const was = (await list()).find((y) => y.key === q.key)
    if (was?.here) { r.already++; continue }
    let x
    latest = q.key
    stands = `${role} ${route} ${q.key}`
    try { x = await press(q.key) } catch (e) { x = /detached|not clickable/.test(e.message) ? { gone: true } : { broke: [String(e.message).slice(0, 200)], did: 'breaks' } }
    if (x.gone && (await again(q))) continue
    // the same control was pressed in another line, or in a scene of its own; this one is used up
    if (x.gone && used(q)) { r.repeated++; at = ['?']; continue }
    if (x.gone) { gone.push({ q, says: `${q.key} (was there only once, by ${[...q.via].join(' > ') || 'the page itself'}). ${await seen()}` }); at = ['?']; continue }
    r.pressed++; if (x.did) { did.add(q.twin); if (q.group) did.add(q.group) }
    const name = [...q.via, q.key].join(' > ')
    if (x.covered) { r.covered.push(`${name}: under ${x.covered}`); continue }
    if (!x.did) r.nothing.push(name)
    // refused for want of rights, or of a server part, though the screen offered it
    for (const a of x.answers ?? []) if (/ (403|404|405|415|5\d\d)$/.test(a) && !/\/(stories|invites) 404$/.test(a)) r.refused.push(`${name}: ${a}`)
    for (const b of x.broke ?? []) r.broke.push(`${name}: ${b}`)
    if (x.moved) { at = ['?']; if (new URL(page.url()).pathname === '/sutradhar/signin') await signIn(role === 'Owner' ? 'owner@example.org' : 'translator@example.org'); continue }
    const now = await layer()
    if (now > depth) { at = [...q.via, q.key]; depth = now; if (at.length <= DEEP) await find(at) }
    else if (now < depth) {
      at = now === 0 ? [] : ['?']; depth = now
      // what a choice from a list brings with it is reached by the same choice again; then the page is begun anew
      if (/^option/.test(q.key) && now === 0 && q.via.length < DEEP) { await find([], [...q.via, q.key]); at = ['?'] } else await list()
    }
    else if (q.via.length < DEEP) {
      await find(q.chain, [...q.via, q.key])
      // a tick or a switch stays as pressed and changes what the rest does: begin again from the page as it opens
      if (/^(checkbox|switch|radio|select)/.test(q.key) || was?.toggles) at = ['?']
    }
  }
  // only now is it known whether the same control was pressed under another name after all
  for (const g of gone) if (used(g.q)) r.repeated++
  else r.left.push(g.says)
  r.already += same.size
  r.off = [...off.values()].map((x) => x.key + (x.why ? `: ${x.why}` : ''))
  return r
}

await signIn('owner@example.org')
// something of each kind, so that the screens have rows; all of it in this machine's own throwaway database
const A = '/museums/hand-block'
let laid = 0
const seed = async (role) => { if (role !== 'Owner') return; laid++
  // the work may be marked to be taken away by now, or be gone
  const its = async () => (await api('GET', `${A}/records/artworks/${ONE.id}`)).body, open = (await api('GET', `${A}/changes?state=draft&limit=200`)).body?.items ?? []
  for (const c of open.filter((x) => x.item === ONE.id).reverse()) await api('DELETE', `${A}/changes/${c.id}`)
  const lost = ((await api('GET', `${A}/trash`)).body?.items ?? []).find((x) => x.type === 'artworks' && x.id === ONE.id)
  if (lost) { const b = await api('POST', `${A}/changes`, { edits: [{ type: 'artworks', id: ONE.id, op: 'restore', path: '', value: lost.rev, base: 'new' }] }); if (b.status >= 400) console.log('SEED restore', b.status, JSON.stringify(b.body)) }
  const task = (await api('POST', `${A}/tasks`, { title: 'Look at the lamps' })).body
  if (task?.id) await api('DELETE', `${A}/tasks/${task.id}`)
  for (const e of (await api('GET', `${A}/enquiries`)).body?.items ?? []) if (e.state !== 'new') await api('PATCH', `${A}/enquiries/${e.id}`, { state: 'new' })
  // agents that an earlier press holds go on
  for (const p of [...((await api('GET', '/museums')).body.items ?? []).map((m) => `/museums/${m.id}/stop`), '/stop']) await api('PUT', p, { on: false })
  const now = await its()
  await api('POST', '/people/suspend', { pattern: 'translator@example.org', on: false }) // 409 when nobody suspended them
  for (const [m, p, b] of [
  ['POST', '/people', { pattern: 'translator@example.org', museum: '*', role: 'translator' }],
  ['POST', `${A}/changes`, { edits: [{ type: 'artworks', id: ONE.id, path: 'region', value: `${ONE.region}, looked at ${laid} times`, base: now?.base }] }],
  ['POST', `${A}/tasks`, { title: 'Look at the lamps' }],
  ['POST', `${A}/jobs`, { request: 'Make the labels shorter' }],
]) { const r = await api(m, p, b); if (r.status >= 400) console.log('SEED', m, p, r.status, JSON.stringify(r.body)) } }
await seed('Owner')

// a museum made here, where kinds of record, rooms and stands can be changed
const made = await api('POST', '/museums', { id: 'made-here', name: 'Made here', craft: 'weaving', start: 'hand-block' })
if (made.status >= 400) console.log('SEED', '/museums', made.status, JSON.stringify(made.body))

const all = []
for (const role of ROLES) {
  try { await signIn(role.toLowerCase() + '@example.org') } catch (e) { console.log('NOT RUN', role, e.message); all.push({ role, route: '(all)', left: ['the sign-in failed: ' + e.message], nothing: [], covered: [], refused: [], broke: [], off: [], pressed: 0, repeated: 0, already: 0 }); continue }
  let shell = true
  for (const route of PAGES) {
    let r
    stands = `${role} ${route}`
    try { r = await screen(route, shell, role) } catch (e) { r = { role, route, pressed: 0, repeated: 0, already: 0, nothing: [], covered: [], refused: [], broke: ['the test stopped: ' + e.message], off: [], left: [] } }
    shell = false
    all.push(r)
    console.log(`${role} ${route}: ${r.pressed} pressed, ${r.nothing.length} nothing, ${r.covered.length} covered, ${r.refused.length} refused, ${r.broke.length} broken, ${r.off.length} off, ${r.left.length} not reached`)
    for (const k of ['nothing', 'covered', 'refused', 'broke', 'left']) for (const x of r[k]) console.log('   ', k.toUpperCase(), x)
    fs.writeFileSync(`${out}/press.json`, JSON.stringify(all, null, 1))
    if ((await api('GET', '/me')).status !== 200) await signIn(role.toLowerCase() + '@example.org')
  }
}
await browser.close()
for (const at of strays) console.log('OUTSIDE /sutradhar:', at)
fs.writeFileSync(`${out}/outside.json`, JSON.stringify([...strays]))
const sum = (k) => all.reduce((n, r) => n + (Array.isArray(r[k]) ? r[k].length : r[k]), 0)
console.log(`pressed ${sum('pressed')}; nothing ${sum('nothing')}; covered ${sum('covered')}; refused ${sum('refused')}; broken ${sum('broke')}; cannot be pressed ${sum('off')}; already chosen ${sum('already')}; repeated lines not pressed ${sum('repeated')}; not reached ${sum('left')}`)
process.exit(sum('nothing') + sum('covered') + sum('refused') + sum('broke') + sum('left') + strays.size ? 1 : 0)
