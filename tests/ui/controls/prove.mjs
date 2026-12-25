/**
 * node prove.mjs <out> <modules>: every control in a real browser, by keyboard alone, by touch, from right to left, with large
 * words, in forced colours; and a picture of each. Exit 1 when something does not hold. Needs no server.
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const [out, modules] = process.argv.slice(2)
const need = createRequire(path.resolve(modules) + '/')
const puppeteer = need('puppeteer-core').default ?? need('puppeteer-core')
const axe = fs.readFileSync(need.resolve('axe-core/axe.min.js'), 'utf8')
const chrome = process.env.CHROME_PATH ?? ['/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p))
fs.mkdirSync(out, { recursive: true })
const address = execFileSync(process.execPath, [path.join(import.meta.dirname, 'page.mjs'), path.join(out, 'page')], { encoding: 'utf8' }).trim().split('\n').at(-1)
const browser = await puppeteer.launch({ executablePath: chrome, args: ['--no-sandbox', '--allow-file-access-from-files', '--force-color-profile=srgb'] })
const page = await browser.newPage()
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
let where = '', count = 0
const bad = []
page.on('pageerror', (e) => bad.push(`${where}: the page broke: ${e.message}`))
page.on('console', (m) => m.type() === 'error' && bad.push(`${where}: ${m.text().slice(0, 300)}`))
const must = (ok, what) => { count++; if (!ok) { bad.push(`${where}: ${what}`); console.log('BAD ', where, what) } }
const open = async (q = '', view = { width: 1440, height: 900 }) => { await page.setViewport(view); await page.goto(address + '?' + q, { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready.then(() => 0)); await wait(100) }
const shot = (name, full) => page.screenshot({ path: `${out}/${name}.png`, fullPage: !!full })
const key = async (...k) => { for (const x of k) { await page.keyboard.press(x); await wait(40) } }
/** The control with this name, whatever draws it. */
const named = async (name, sel = 'button, input, a, [role]') => {
  const h = await page.evaluateHandle((n, s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length && !e.closest('.hide')).find((e) => (e.getAttribute('aria-label') ?? (e.labels?.[0]?.textContent || e.textContent)).trim().startsWith(n)) ?? null, name, sel)
  if (!h.asElement()) throw new Error(`nothing is called "${name}"`)
  return h.asElement()
}
const focus = async (name, sel) => { const e = await named(name, sel); await e.evaluate((x) => { x.scrollIntoView({ block: 'center', behavior: 'instant' }); x.focus() }); await wait(60); return e }
const here = () => page.evaluate(() => { const e = document.activeElement; return (e.getAttribute('aria-label') ?? (e.labels?.[0]?.textContent || e.textContent)).trim() })
const said = (e) => e.evaluate((x) => (x.tagName === 'BUTTON' ? x.textContent : x.value).trim())
const marked = () => page.evaluate(() => { const a = document.activeElement.getAttribute('aria-activedescendant'); return a ? document.getElementById(a)?.textContent.trim() : null })
const floats = () => page.evaluate(() => document.querySelectorAll('.float').length)
const inside = () => page.evaluate(() => [...document.querySelectorAll('.float')].every((f) => { const r = f.getBoundingClientRect(); return r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && r.width > 40 && r.height > 40 }))
const rules = async (name) => {
  await page.evaluate(axe)
  // a list drawn at the end of the page, so that nothing cuts it off, belongs to its button by aria-controls and not to a landmark
  const v = await page.evaluate(() => window.axe.run(document, { rules: { region: { enabled: !document.querySelector('.float') } }, runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'], resultTypes: ['violations'] }).then((r) => r.violations.map((x) => `${x.id}: ${x.nodes.slice(0, 3).map((n) => `${n.target} ${n.any[0]?.message ?? n.failureSummary}`).join(' | ')}`.slice(0, 500))))
  count++
  for (const x of v) { bad.push(`${where}: ${name}: ${x}`); console.log('BAD ', where, name, x) }
}
const part = async (name, f) => { where = name; const n = bad.length; try { await f() } catch (e) { bad.push(`${name}: ${e.message}`); console.log('BAD ', name, e.message); await shot('failed-' + name.replace(/\W+/g, '-')).catch(() => {}) } console.log(bad.length === n ? 'ok  ' : 'BAD ', name) }

for (const theme of ['light', 'dark']) for (const [w, h] of [[1440, 900], [390, 844]]) await part(`${theme} ${w}`, async () => {
  await open('theme=' + theme, { width: w, height: h, hasTouch: w === 390, isMobile: w === 390 })
  await shot(`all-${theme}-${w}`, true)
  await rules('the page')
  must(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), 'the page goes sideways')
  const small = await page.evaluate((least, line) => [...document.querySelectorAll('button, input, [role=combobox], a[href]')].filter((e) => { const r = (e.matches('[type=checkbox], [type=radio]') ? e.closest('label') : e).getBoundingClientRect(); return r.width && !e.closest('.hide') && !e.matches('.go') && r.height < (e.matches('.small, .seg .btn, .pill button, .colourdot, .tag button, .tags input, .grip, .planitem, .marks span') ? line : least) }).map((e) => `${e.className} ${(e.getAttribute('aria-label') ?? e.textContent).slice(0, 20)} ${e.getBoundingClientRect().height}`), w === 390 ? 41.5 : 35.5, w === 390 ? 41.5 : 27.5)
  must(!small.length, 'too small: ' + small.slice(0, 6).join('; '))
  // words that leave their own box lie on what stands beside it
  const out = await page.evaluate(() => [...document.querySelectorAll('main *, body *')].filter((e) => { if (e.closest('.hide, svg, script, style') || !e.getClientRects().length || getComputedStyle(e).display === 'inline' || getComputedStyle(e).overflowX !== 'visible') return false; const b = e.getBoundingClientRect(); return [...e.childNodes].some((n) => { if (n.nodeType !== 3 || !n.data.trim()) return false; const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()].some((x) => x.width && (x.left < b.left - 1.5 || x.right > b.right + 1.5)) }) }).map((e) => `${e.className} ${e.textContent.slice(0, 24)}`))
  must(!out.length, 'words outside their box: ' + [...new Set(out)].slice(0, 6).join('; '))
  const grounds = await page.$$eval('.table:not([data-sheet]) tr[aria-selected=true]', (l) => l.map((r) => new Set([...r.children].map((c) => getComputedStyle(c).backgroundColor)).size))
  must(grounds.length > 0 && grounds.every((n) => n === 1), 'a chosen line has one ground: ' + grounds)
})
await part('select by keyboard', async () => {
  await open()
  const s = await focus('Tradition', '[role=combobox]')
  await key('ArrowDown'); must(await floats() === 1, 'the arrow opens it'); must((await marked()) === 'Ajrakh', 'it stands on what is chosen: ' + await marked())
  await shot('select-open'); await rules('open')
  await key('End'); must((await marked()) === 'Sanganeri', 'End'); await key('ArrowDown'); must((await marked()) === 'Sanganeri', 'it stops at the end')
  await key('Home', 'b'); must((await marked()) === 'Bagru', 'a letter: ' + await marked()); await wait(750); await key('b'); must((await marked()) === 'Balotra', 'the same letter goes on: ' + await marked())
  await key('Escape'); must(await floats() === 0, 'Escape closes'); must((await said(s)) === 'Ajrakh', 'Escape changes nothing'); must((await here()).startsWith('Tradition'), 'the focus is on it')
  await key('d'); must((await marked()) === 'Dabu', 'a letter opens it there'); await key('Enter'); must((await said(s)) === 'Dabu', 'Enter takes: ' + await said(s)); must((await here()).startsWith('Tradition'), 'the focus came back')
  await key('Space'); must(await floats() === 1, 'Space opens'); await key('ArrowUp', 'Space'); await wait(80); must(await floats() === 0 && (await said(s)) === 'Balotra', 'Space takes and it stays shut')
  await key('ArrowDown', 'ArrowDown', 'Tab'); must((await said(s)) === 'Dabu', 'Tab takes'); must(await floats() === 0, 'Tab closes'); must(!(await here()).startsWith('Tradition'), 'Tab goes on')
})
await part('a list with groups, a search and one that cannot be chosen', async () => {
  await open()
  const s = await focus('Stands in', '[role=combobox]')
  await key('Enter'); await wait(80); must((await here()) === 'Find in Stands in', 'the search has the focus: ' + await here()); await shot('select-search')
  await rules('open'); await page.keyboard.type('nig'); await wait(80); must((await marked()) === 'Night Court', 'found: ' + await marked())
  await key('Enter'); must((await said(s)) === 'Night Court', 'taken'); must((await here()).startsWith('Stands in'), 'the focus came back: ' + await here())
  await key('Enter'); await wait(60); await key('ArrowUp'); must((await marked()) === 'Gallery D, regional textiles', 'the closed store is passed over: ' + await marked()); await key('Escape')
  must((await here()).startsWith('Stands in'), 'Escape brings the focus back')
  must(await page.evaluate(() => document.querySelector('select[name=room]').value) === 'court', 'the form has the value')
})
await part('menu', async () => {
  await open()
  await focus('More to do', 'button'); await key('ArrowDown'); await wait(60); must((await here()).startsWith('Edit'), 'on the first: ' + await here()); await shot('menu-open'); await rules('open')
  await key('End'); must((await here()) === 'Take away', 'End'); await key('ArrowDown'); must((await here()).startsWith('Edit'), 'round'); await key('p'); must((await here()).startsWith('Publish'), 'a letter')
  await key('Enter'); must(await floats() === 1, 'what cannot be done stays'); await key('Escape'); must(await floats() === 0 && (await here()) === 'More to do', 'Escape')
  await key('ArrowUp'); await wait(60); must((await here()) === 'Take away', 'from below'); await key('Enter'); must((await here()) === 'More to do', 'the focus came back')
})
await part('a small page beside its button', async () => {
  await open()
  await focus('Columns', 'button'); await key('Enter'); await wait(80); must((await here()) === 'Room', 'inside: ' + await here()); await shot('popover'); await rules('open')
  await key('Tab', 'Tab', 'Tab'); must((await here()) === 'Room', 'Tab goes round: ' + await here()); await key('Space', 'Escape'); must((await here()) === 'Columns', 'Escape')
  must(!(await page.evaluate(() => [...document.querySelectorAll('[aria-label="Works"] th')].some((t) => t.textContent.startsWith('Room')))), 'the column is gone')
})
await part('tip', async () => {
  await open()
  const b = await named('Search', 'button'); await b.hover(); await wait(700); must(await page.evaluate(() => document.querySelector('.tip')?.textContent) === 'SearchCtrlK', 'under the pointer'); await shot('tip')
  await key('Escape'); must(!(await page.$('.tip')), 'Escape takes it away'); must((await b.evaluate((e) => e.getAttribute('title'))) === null, 'no tip of the browser')
  await page.mouse.move(5, 5); await focus('Undo all', 'button').catch(() => {}); await focus('Search', 'button'); await key('Tab'); await wait(80); must(!!(await page.$('.tip')), 'with the keyboard')
})
await part('dialog, and a list in it', async () => {
  await open()
  await focus('Open a dialog', 'button'); await key('Enter'); await wait(250); must(!!(await page.$('dialog[open]')), 'open'); await shot('dialog'); await rules('open')
  await focus('To', 'dialog [role=combobox]'); await key('Enter'); await wait(80); must(await page.evaluate(() => !!document.querySelector('dialog .float')), 'the list lies in the dialog'); must(await inside(), 'the list is whole'); await shot('dialog-list')
  await key('Escape'); must(await floats() === 0 && !!(await page.$('dialog[open]')), 'the first Escape closes only the list'); await key('Escape'); await wait(60); must(!(await page.$('dialog[open]')), 'the second closes the dialog'); must((await here()) === 'Open a dialog', 'the focus came back: ' + await here())
  await focus('Delete a museum', 'button'); await key('Enter'); await wait(250); must((await here()) === 'Keep as it is', 'the harmless one has the focus: ' + await here()); await shot('dialog-sure')
})
await part('table: the whole line, the arrows, the panel', async () => {
  await open()
  await focus('Star Trellis 3', '.go'); await key('Enter'); await wait(250); must(await page.evaluate(() => document.querySelector('.sidepanel h2')?.textContent) === 'Star Trellis 3', 'Enter opens'); await shot('panel'); await rules('open')
  await key('ArrowDown'); await wait(80); must(await page.evaluate(() => document.querySelector('.sidepanel h2')?.textContent) === 'Medallion Pallu 4', 'the panel follows the arrow'); must((await here()) === 'Medallion Pallu 4', 'so does the focus: ' + await here())
  await focus('The next one', '.sidepanel button'); await key('Enter'); await wait(60); await key('Escape'); await wait(120); must(!(await page.$('.sidepanel')), 'Escape closes'); must((await here()) === 'Vine Stripes 5', 'the focus is on the line that was open last: ' + await here())
  const cell = await page.evaluateHandle(() => document.querySelector('tr[data-row="1"] td:nth-child(4)')); const at = await cell.asElement().evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x + 20, r.y + r.height / 2] }); await page.mouse.click(...at); await wait(80); must(!!(await page.$('.sidepanel')), 'a press beside the name opens too')
  await key('Escape'); await wait(80); const box = await page.evaluateHandle(() => document.querySelector('tr[data-row="4"] label')); await box.asElement().click(); must(!(await page.$('.sidepanel')) && await page.evaluate(() => document.querySelector('tr[data-row="4"] input').checked), 'a press on the box only chooses')
})
await part('ten thousand lines', async () => {
  await open()
  await (await named('Ten thousand lines', 'button')).click(); await wait(300)
  const r = await page.evaluate(async () => {
    const gaps = []; let was = performance.now(), most = 0, empty = 0
    const top = document.querySelector('.table').getBoundingClientRect().top + scrollY, far = document.querySelector('.table').offsetHeight
    for (let i = 0; i < 180; i++) {
      window.scrollTo({ top: top + (i / 180) * (far - innerHeight), behavior: 'instant' })
      await new Promise((g) => requestAnimationFrame(g)); const now = performance.now(); gaps.push(now - was); was = now
      most = Math.max(most, document.querySelectorAll('tr[data-row]').length)
    }
    window.scrollTo({ top: top + far / 2, behavior: 'instant' }); await new Promise((g) => setTimeout(g, 100))
    for (let i = 0; i < 60; i++) { window.scrollBy(0, 120); await new Promise((g) => requestAnimationFrame(() => requestAnimationFrame(g))); if (!document.elementFromPoint(300, innerHeight / 2)?.closest('tr[data-row]')) empty++ }
    gaps.sort((a, b) => a - b)
    return { most, empty, middle: gaps[90], slow: gaps[171], far, head: Math.round(document.querySelector('.table thead').getBoundingClientRect().top) }
  })
  console.log('     ', JSON.stringify(r))
  must(r.most < 90, 'only what is seen is drawn: ' + r.most); must(r.slow < 50, `19 of 20 pictures within 50 ms: ${r.slow}`); must(r.head === 0, 'the head stays: ' + r.head); must(r.empty <= 2, 'empty while scrolling: ' + r.empty)
  await shot('table-long')
})
for (const dir of ['ltr', 'rtl']) await part(`nothing is cut off, ${dir}`, async () => {
  for (const [w, h] of [[1440, 900], [700, 420]]) {
    await open('dir=' + dir, { width: w, height: h })
    for (const [name, sel] of [['Stands in', '[role=combobox]'], ['Long names', '[role=combobox]'], ['More to do', 'button'], ['Columns', 'button'], ['Until: open', 'button'], ['Days:', 'button'], ['Colour of the walls', 'button'], ['Room, in a box', '[role=combobox]'], ['At the end of the box', 'button'], ['Room: Every', '[role=combobox]']]) for (const block of ['start', 'end']) {
      const e = await named(name, sel); await e.evaluate((x, b) => { x.scrollIntoView({ block: b, behavior: 'instant' }); x.focus({ preventScroll: true }) }, block); await wait(60)
      await key('Enter'); await wait(150); must(await floats() === 1, `${name} opens at ${w}, ${block}`); must(await inside(), `${name} is whole at ${w}, ${block}`)
      if (dir === 'rtl' && w === 1440 && block === 'start') await shot('rtl-' + name.replace(/\W+/g, '-').toLowerCase())
      await key('Escape'); await wait(40)
    }
  }
  await open(`dir=${dir}`); await shot('all-' + dir, true)
  await focus('Room, in a box', '[role=combobox]'); await key('Enter'); await wait(100); await page.evaluate(() => document.querySelector('.gallery-box').scrollTo(0, 999)); await wait(200); must(await floats() === 0, 'it goes when its button has scrolled away')
})
await part('a finger at 390', async () => {
  await open('', { width: 390, height: 844, hasTouch: true, isMobile: true })
  const s = await named('Stands in', '[role=combobox]'); await s.evaluate((e) => e.scrollIntoView({ block: 'center' })); await s.tap(); await wait(300)
  must(!!(await page.$('.float.sheet')), 'a sheet from below'); must(await inside(), 'it is whole'); await shot('sheet-select')
  await page.touchscreen.tap(195, 60); await wait(250); must(await floats() === 0, 'a tap beside it closes'); must(!(await page.$('dialog[open], .sidepanel')), 'and presses nothing beneath')
  const row = await named('Indigo Abstraction 2', '.go'); await row.evaluate((e) => e.scrollIntoView({ block: 'center' })); await row.tap(); await wait(350); must(!!(await page.$('dialog.sheet[open]')), 'the panel is a sheet'); await shot('sheet-panel'); await rules('panel')
  await (await named('Close', 'dialog button')).tap(); await wait(200); must((await here()) === 'Indigo Abstraction 2', 'the focus came back: ' + await here())
})
await part('fields', async () => {
  await open()
  const p = await focus('New password', 'input'); await page.keyboard.type(' is a deep blue'); must(await page.evaluate(() => document.querySelector('.strength').textContent) === 'Good', 'strength'); await (await named('Show the password', 'button')).click(); must((await p.evaluate((e) => e.type)) === 'text', 'shown')
  const c = await focus('Six figures', 'input'); await c.evaluate((e) => { const d = new DataTransfer(); d.setData('text', '12 34-56'); e.select(); document.execCommand('insertText', false, '123456') }); await wait(60); must((await said(c)) === '123456', 'a code pasted: ' + await said(c)); await key('Backspace'); must((await said(c)) === '12345', 'back'); await shot('code')
  const t = await named('Cannot be changed', 'input'); must(await t.evaluate((e) => e.disabled), 'disabled')
  const some = await named('Some of the works', 'input'); must(await some.evaluate((e) => e.indeterminate), 'the third state')
  await focus('Sound in the rooms', 'input'); await key('Space'); must(!(await (await named('Sound in the rooms', 'input')).evaluate((e) => e.checked)), 'a switch by Space'); must(await (await named('Sound in the rooms', 'input')).evaluate((e) => e.getAttribute('role')) === 'switch', 'its role')
})
await part('days by keyboard', async () => {
  await open()
  const d = await focus('Until', 'input'); await d.evaluate((e) => e.select()); await page.keyboard.type('14 jan 2027'); await key('Tab'); must((await said(d)) === '14 Jan 2027', 'written: ' + await said(d))
  await focus('Until', 'input'); await d.evaluate((e) => e.select()); await page.keyboard.type('31/2/2027'); await key('Tab'); must((await page.evaluate(() => document.body.innerText)).includes('This is no day'), 'what is no day is said'); must((await said(d)) === '31/2/2027', 'and the words stay')
  await focus('Until', 'input'); await d.evaluate((e) => e.select()); await page.keyboard.type('1/12/2026'); await key('Tab'); must((await page.evaluate(() => document.body.innerText)).includes('Not before 5 Dec 2026'), 'too early is said')
  await focus('Until', 'input'); await d.evaluate((e) => e.select()); await page.keyboard.type('31 Dec 2026'); await key('ArrowDown'); await wait(120); must((await here()) === 'Thursday, 31 December 2026' || (await here()).includes('31 December 2026'), 'the calendar begins on the day: ' + await here()); await shot('calendar'); await rules('open')
  await key('ArrowRight'); must((await here()).includes('1 January 2027'), 'into the next month: ' + await here()); await key('PageDown'); must((await here()).includes('1 February 2027'), 'a month on: ' + await here()); await key('End'); must((await here()).includes('7 February 2027'), 'the end of the week: ' + await here()); await key('PageUp', 'PageUp', 'PageUp', 'PageUp'); must((await here()).includes('5 December 2026'), 'never before the first allowed: ' + await here())
  await key('ArrowDown', 'Enter'); await wait(80); must((await said(d)) === '12 Dec 2026', 'taken: ' + await said(d)); must((await here()).startsWith('Until'), 'the focus came back: ' + await here())
  await key('ArrowDown'); await wait(80); await (await named('December 2026', '.calhead button')).click(); await wait(100); must((await here()).startsWith('Dec'), 'the months: ' + await here()); await shot('calendar-months'); await rules('months'); await key('Escape'); must(await floats() === 0, 'Escape')
})
await part('a day that cannot be read is never sent as the one before', async () => {
  await open(); const words = () => page.evaluate(() => document.body.innerText), into = async (t) => { const e = await focus('Access until', 'input'); await e.evaluate((x) => x.select()); await page.keyboard.type(t) }
  for (const [button, sent] of [['Give access', 'Given until'], ['Keep it', 'Kept until']]) {
    for (const bad of ['31/2/2027', '1/12/2026']) { await into(bad); for (let i = 0; i < 2; i++) { await (await named(button, 'button')).click(); await wait(100) } /* the first press may only bring out the reason, which moves the button */ must(!(await words()).includes(sent), `${button} with ${bad} sends nothing`); must((await here()).startsWith('Access until'), 'and the focus is in the field: ' + await here()) }
  }
  await into('31/2/2027'); await key('Enter'); await wait(100); must(!(await words()).includes('Given until'), 'nor does Enter'); await shot('unread')
  await into('31 dec 2026'); await key('Enter'); await wait(100); must((await words()).includes('Given until 2026-12-31'), 'what can be read is sent by Enter')
  await into('14 jan 2027'); await (await named('Keep it', 'button')).click(); await wait(100); must((await words()).includes('Kept until 2027-01-14'), 'and by the button')
})
await part('hours and spans', async () => {
  await open()
  const h = await focus('On show from, hour', 'input'); await h.evaluate((e) => e.select()); await page.keyboard.type('9.30pm'); await key('Enter'); must((await said(h)) === '9:30 pm', 'an hour written: ' + await said(h)); await key('ArrowUp'); must((await said(h)) === '9:45 pm', 'a quarter on: ' + await said(h))
  await (await named('On show from, hour: choose', 'button')).click(); await wait(120); await shot('hours'); must(await inside(), 'whole'); await key('Escape')
  await focus('Days:', 'button'); await key('Enter'); await wait(120); must((await here()).includes('8 December'), 'begins at the first day: ' + await here()); await key('ArrowDown', 'Enter', 'ArrowDown', 'ArrowRight'); await shot('range'); await rules('open'); await key('Enter'); await wait(80); must((await page.evaluate(() => document.activeElement.textContent)) === '15 Dec 2026 – 23 Dec 2026', 'taken: ' + await page.evaluate(() => document.activeElement.textContent))
})
await part('colour', async () => {
  await open()
  const c = await focus('Colour of the walls', 'input'); await c.evaluate((e) => e.select()); await page.keyboard.type('c33'); await key('Tab'); must((await page.$eval('.colourbox > .colourdot', (e) => e.style.background)).includes('204, 51, 51'), 'written short')
  await c.focus(); await c.evaluate((e) => e.select()); await page.keyboard.type('reddish'); await key('Tab'); must((await page.evaluate(() => document.body.innerText)).includes('This is no colour'), 'what is no colour is said'); must((await said(c)) === 'reddish', 'and the word stays')
  await c.focus(); await c.evaluate((e) => e.select()); await page.keyboard.type('#1d3a8a'); await key('Tab')
  await page.focus('.colourbox > .colourdot'); await key('Enter'); await wait(150); must(await inside(), 'whole'); await shot('colour'); await rules('open')
  await page.focus('.shades'); const was = await said(c); await key('ArrowRight', 'ArrowUp'); must((await said(c)) !== was, 'the arrows change it'); await page.focus('.hue'); const w2 = await said(c); await key('ArrowRight', 'ArrowRight'); must((await said(c)) !== w2, 'the hue too')
  const box = await (await page.$('.shades')).boundingBox(); await page.mouse.click(box.x + 5, box.y + box.height - 4); await key('Tab'); const dark = await said(c); must(parseInt(dark.slice(1, 3), 16) < 12, 'the corner is dark: ' + dark)
  await (await named('Madder', '.colourdots button')).click(); must((await said(c)) === '#a3312b', 'one of its own: ' + await said(c)); await key('Escape'); await wait(60); must(await floats() === 0 && (await page.evaluate(() => document.activeElement.className)) === 'colourdot', 'Escape, and back')
})
await part('words, files, cards, two pictures', async () => {
  await open(); const words = () => page.$$eval('.tags:not([data-off]) .tag', (l) => l.map((e) => e.textContent))
  await focus('Words to find it by', 'input'); await page.keyboard.type('block'); await key('Enter'); await page.keyboard.type('a, b,'); await page.keyboard.type('ind'); await key('Backspace', 'Backspace', 'Backspace'); must((await words()).join() === 'ajrakh,indigo,block,a,b', 'added: ' + await words())
  await page.keyboard.type('INDIGO'); await key('Enter'); must((await words()).length === 5, 'never twice'); await page.keyboard.type('nat'); await wait(100); await key('ArrowDown'); await shot('tags'); await rules('open'); await key('Enter'); must((await words()).at(-1) === 'natural dye', 'from the known ones')
  await key('Backspace'); must((await here()) === 'Take away natural dye', 'to the last: ' + await here()); await key('Backspace'); must((await words()).length === 5, 'and away'); must((await page.evaluate(() => document.activeElement.getAttribute('role'))) === 'combobox', 'and back to writing')
  const drop = async (name, type) => page.$eval('.filedrop', (e, name, type) => { const d = new DataTransfer(); d.items.add(new File(['x'], name, { type })); for (const k of ['dragenter', 'dragover', 'drop']) e.dispatchEvent(new DragEvent(k, { dataTransfer: d, bubbles: true, cancelable: true })) }, name, type)
  await drop('bell.png', 'image/png'); must((await page.$eval('.filedrop', (e) => e.innerText)).includes('bell.png'), 'a dropped file is taken'); await drop('notes.pdf', 'application/pdf'); must((await page.$eval('.filedrop', (e) => e.innerText)).includes('Not taken') , 'one of another kind is named')
  await page.$eval('.filedrop', (e) => { const d = new DataTransfer(); d.items.add(new File(['x'], 'a.png', { type: 'image/png' })); e.dispatchEvent(new DragEvent('dragenter', { dataTransfer: d, bubbles: true, cancelable: true })) }); await wait(200); await shot('drop')
  await page.focus('.pickcard input'); await key('ArrowDown'); must(await page.$eval('.pickcard:nth-child(2) input', (e) => e.checked), 'the arrows choose a card'); await page.click('.pickcard:first-child .below'); must(await page.$eval('.pickcard input', (e) => e.checked), 'a press anywhere on a card')
  const cmp = await (await page.$('.compare')).boundingBox(); await page.mouse.click(cmp.x + cmp.width * 0.25, cmp.y + 40); must(Math.abs(await page.$eval('.compare input', (e) => +e.value) - 25) < 5, 'the line follows the pointer'); await page.focus('.compare input'); await key('End'); await shot('compare'); await key('Home'); must(await page.$eval('.compare input', (e) => +e.value) === 0, 'and the keys')
})
await part('a sheet', async () => {
  await open(); const S = '[data-sheet]', at = () => page.evaluate(() => { const t = document.querySelector('[data-sheet]'); return document.getElementById(t.getAttribute('aria-activedescendant'))?.innerText.trim() ?? '' }), line = (n) => page.$$eval(`${'[data-sheet]'} tr[data-row="${n}"] td`, (l) => l.map((e) => e.innerText.trim()))
  await page.$eval(S, (e) => { e.scrollIntoView({ block: 'center' }); e.focus() }); await wait(80); must((await at()) === 'Mihrab Arches 1', 'begins at the first: ' + await at())
  await key('ArrowDown', 'ArrowRight', 'ArrowRight'); must((await at()) === 'Chhipa Family', 'the arrows: ' + await at()); await key('ArrowUp', 'ArrowUp', 'ArrowUp'); must((await at()) === 'Khatri Workshop', 'stops at the edge')
  await page.keyboard.type('Asha'); await shot('sheet-write'); await rules('writing'); await key('Enter'); await wait(60); must((await line(0))[2] === 'Asha', 'typed over: ' + await line(0)); must((await at()) === 'Chhipa Family', 'and one down: ' + await at())
  await key('Enter'); await page.keyboard.type(' X'); await key('Escape'); must((await line(1))[2] === 'Chhipa Family', 'Escape leaves it'); must(await page.evaluate(() => document.activeElement.matches('[data-sheet]')), 'and the focus is back on the sheet')
  await key('ArrowLeft', 'Enter'); await wait(120); must(await floats() === 1 && await inside(), 'a list opens in the cell'); await shot('sheet-list'); await rules('list'); await page.keyboard.type('craft'); await key('Enter'); await wait(60); must((await line(1))[1] === 'Craft Court', 'chosen by typing: ' + await line(1))
  const paste = (t) => page.evaluate((t) => { const d = new DataTransfer(); d.setData('text/plain', t); document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })) }, t)
  const copy = () => page.evaluate(() => { const d = new DataTransfer(); document.activeElement.dispatchEvent(new ClipboardEvent('copy', { clipboardData: d, bubbles: true, cancelable: true })); return d.getData('text/plain') })
  await key('ArrowRight'); await paste('One\t1901\r\nTwo\t1902\r\n'); await wait(80); must((await line(2)).slice(2).join() === 'One,1901' && (await line(3)).slice(2).join() === 'Two,1902', 'two lines pasted: ' + await line(2) + ' / ' + await line(3)); await shot('sheet-range'); must((await copy()) === 'One\t1901\nTwo\t1902', 'and copied again: ' + await copy())
  await key('Escape'); await page.keyboard.down('Shift'); await key('ArrowUp'); await page.keyboard.up('Shift'); await rules('several'); await key('Delete'); await wait(60)
  await page.keyboard.down('Control'); await key('End'); await page.keyboard.up('Control'); must((await at()) === '1811', 'to the end: ' + await at()); await key('PageUp', 'PageUp'); must(await page.evaluate(() => { const t = document.querySelector('[data-sheet]'), r = document.getElementById(t.getAttribute('aria-activedescendant')).getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight }), 'the cell is in sight')
  const c = await (await page.$(`${S} tr[data-row="5"] td:nth-child(3)`)).boundingBox(); await page.mouse.click(c.x + 20, c.y + 10); await page.keyboard.down('Shift'); await page.mouse.click(c.x + 20, c.y - c.height * 2 + 10); await page.keyboard.up('Shift'); must((await page.$$(`${S} td[aria-selected=true]`)).length === 3, 'Shift with a press'); await page.mouse.click(c.x + 20, c.y + 10); await page.mouse.click(c.x + 20, c.y + 10); await wait(60); must(!!(await page.$('.celledit')), 'a second press writes'); await key('Escape')
  await page.$eval(S, (e) => e.focus()); await page.keyboard.down('Control'); await key('End'); await page.keyboard.up('Control'); await key('ArrowUp', 'ArrowUp', 'ArrowUp'); const y0 = await at(); await page.keyboard.type('late'); await key('Enter'); await wait(60)
  must((await page.$eval('.celledit', (e) => e.value)) === 'late' && (await page.$eval('.cellwrong', (e) => e.innerText)).includes('Four figures'), 'a refused value stays with its reason'); must((await page.$eval('.cellwrong', (e) => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e === t || e.contains(t) })), 'and the reason is not covered'); await shot('sheet-refused'); await rules('refused')
  const c2 = await (await page.$(`${S} tr[data-row="5"] td:nth-child(3)`)).boundingBox(); await page.mouse.click(c2.x + 20, c2.y + 10); await wait(60); must((await page.$eval('.celledit', (e) => e.value)) === 'late', 'a press elsewhere does not lose it'); await key('Escape'); must((await at()) === y0, 'Escape: as it was'); await key('Enter'); await page.keyboard.type('x'); await key('Backspace', 'Enter'); await wait(60); must(!(await page.$('.celledit')), 'put right it goes')
  await page.focus(`${S} th:nth-child(2) .widen`); const w = () => page.$eval(`${S} th:nth-child(2)`, (e) => e.offsetWidth), w0 = await w(); await key('ArrowRight', 'ArrowRight'); must(Math.abs(await w() - w0 - 32) < 6, `wider by the keys: ${w0} to ${await w()}`)
  const h = await (await page.$(`${S} th:nth-child(2) .widen`)).boundingBox(), w1 = await w(); await page.mouse.move(h.x + 5, h.y + 10); await page.mouse.down(); await page.mouse.move(h.x - 55, h.y + 10, { steps: 6 }); await page.mouse.up(); await wait(60); must(Math.abs(await w() - w1 + 60) < 10, `narrower by the pointer: ${w1} to ${await w()}`)
})
await part('columns chosen and put in order', async () => {
  await open(); const heads = () => page.$$eval('[data-sheet] th', (l) => l.map((e) => e.innerText.trim()).join())
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].filter((x) => x.textContent === 'Columns').at(-1); b.scrollIntoView({ block: 'center' }); b.focus() }); await key('Enter'); await wait(120); must(await inside(), 'whole'); await shot('columns'); await rules('open')
  await page.focus('[data-grip="year"]'); await key('ArrowUp'); await wait(60); must((await heads()) === 'Title,Room,Year,Maker', 'by the keys: ' + await heads()); must(await page.evaluate(() => document.activeElement.dataset.grip === 'year'), 'the focus stays on it')
  const g = await (await page.$('[data-grip="year"]')).boundingBox(); await page.mouse.move(g.x + 8, g.y + 8); await page.mouse.down(); await page.mouse.move(g.x + 8, g.y - 60, { steps: 8 }); await page.mouse.up(); await wait(80); must((await heads()).startsWith('Year,Title') || (await heads()).startsWith('Title,Year'), 'drawn up: ' + await heads())
  await (await named('Room', '.orderlist label')).click(); await wait(60); must(!(await heads()).includes('Room'), 'left out'); await (await named('As at first', '.float button')).click(); await wait(60); must((await heads()) === 'Title,Room,Maker,Year', 'as at first'); await key('Escape'); must(await floats() === 0, 'Escape')
})
await part('a tree, voices, two handles', async () => {
  await open()
  await page.$eval('.tree [tabindex="0"]', (e) => { e.scrollIntoView({ block: 'center' }); e.focus() }); must((await here()).startsWith('Gallery B'), 'begins at the chosen: ' + await here())
  await key('ArrowUp', 'ArrowRight'); must(await page.$eval('[data-key="a"]', (e) => e.getAttribute('aria-expanded') === 'true'), 'the arrow opens'); await key('ArrowRight'); must((await here()) === 'North wall', 'and goes in: ' + await here()); await shot('tree'); await rules('tree'); await key('ArrowLeft', 'ArrowLeft'); must((await here()).startsWith('Gallery A') && await page.$eval('[data-key="a"]', (e) => e.getAttribute('aria-expanded') === 'false'), 'and out and shut')
  await page.keyboard.type('gar'); await wait(60); must((await here()) === 'Garden', 'letters jump: ' + await here()); await key('Enter'); must(await page.$eval('[data-key="garden"]', (e) => e.getAttribute('aria-selected') === 'true'), 'Enter chooses')
  const two = await page.$$('.twoslides input'), val = async () => (await Promise.all(two.map((e) => e.evaluate((x) => +x.value)))).join(); await two[0].evaluate((e) => { e.scrollIntoView({ block: 'center' }); e.focus() }); await key('End'); must((await val()) === '1950,1950', 'they never pass each other: ' + await val()); await two[1].focus(); await key('End', 'ArrowLeft'); must((await val()) === '1950,1999', 'the other: ' + await val())
  await two[0].focus(); await key('Home'); const r = await (await page.$('.twoslides')).boundingBox(); await page.mouse.move(r.x + 9, r.y + r.height / 2); await page.mouse.down(); await page.mouse.move(r.x + r.width * 0.3, r.y + r.height / 2, { steps: 5 }); await page.mouse.up(); must(+(await val()).split(',')[0] > 1830, 'drawn by the pointer: ' + await val())
  await (await named('Hear: Kabir', 'button')).click(); await wait(500); must(await page.$eval('.voiceline:last-of-type input', (e) => !e.checked), 'to hear one does not choose it'); must(await page.$$eval('audio', (l) => l.filter((a) => !a.paused).length <= 1), 'one sound at a time'); await wait(2200); must(!!(await named('Hear: Kabir', 'button')), 'and it ends by itself')
})
await part('a plan, a tray, a museum', async () => {
  await open(); await (await named('2 more', 'button')).evaluate((e) => { e.scrollIntoView({ block: 'center' }); e.click() }); await wait(120); must(await inside() && await floats() === 1, 'the others of a day'); await shot('plan-day'); await rules('open'); await key('Escape')
  await (await named('Week', '.planner button')).click(); await (await named('A week on', 'button')).click(); await wait(80); must((await page.$eval('.planner .bold', (e) => e.innerText)) === '21 Dec 2026 – 27 Dec 2026', 'a week on: ' + await page.$eval('.planner .bold', (e) => e.innerText)); await shot('plan-week'); await rules('week')
  await (await named('Send three files', 'button')).click(); await wait(100); await rules('tray'); must(await page.$eval('.going', (e) => !/, 0\)|transparent/.test(getComputedStyle(e).backgroundColor)), 'nothing shines through the tray'); await shot('tray'); await (await named('Fold', '.going button')).click(); must(!(await page.$('.going li')), 'folded')
  await focus('Museum', '[role=combobox]'); await key('Enter'); await wait(100); await shot('museums'); await page.keyboard.type('cl'); await key('Enter'); await wait(60); must((await page.evaluate(() => document.activeElement.innerText)).includes('Clay Traditions'), 'by its letters')
})
await part('days keep their order from right to left', async () => {
  await open('dir=rtl'); const order = (sel) => page.$$eval(sel, (l) => l.map((e) => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), n = w.nextNode(), at = (i) => { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); return r.getBoundingClientRect().x }; return at(0) < at(n.data.length - 1) }))
  must(await page.$$eval('.inbox > .in.num', (l) => l.length >= 3 && l.every((e) => getComputedStyle(e).direction === 'ltr' && getComputedStyle(e).textAlign === 'right')), 'the fields'); const o = await order('.in.select bdi, .planitem bdi.num'); must(o.length >= 3 && o.every(Boolean), 'spans and hours: ' + o)
  await (await page.$('.planner')).evaluate((e) => e.scrollIntoView()); await shot('rtl-plan')
})
await part('undo for a minute', async () => {
  await open()
  await focus('Say it, with undo', 'button'); await key('Enter'); await wait(300); await shot('toast'); await page.mouse.move(5, 5); await wait(8300); must(await page.evaluate(() => !!document.querySelector('.toast.small')), 'small after eight seconds'); await shot('toast-small')
  await (await named('Undo', '.toast button')).click(); await wait(100); must((await page.evaluate(() => document.querySelector('.toasts').textContent)).includes('Moved back'), 'undone')
})
await part('words twice as large', async () => {
  await open('', { width: 1280, height: 900 }); await page.evaluate(() => { document.documentElement.style.fontSize = '32px' }); await wait(200)
  must(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), 'the page goes sideways'); await shot('large', true)
  const cut = await page.evaluate(() => [...document.querySelectorAll('.btn, .tab, .menurow, .name')].filter((e) => e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 2).map((e) => e.textContent.slice(0, 30))); must(!cut.length, 'cut off: ' + cut.join('; '))
  // a word of ordinary length stands on one line, a field leaves room for what is in it, a figure fits its box
  const broken = await page.evaluate(() => [...document.querySelectorAll('.message, .personname, .badge, label, .btn')].flatMap((e) => { const all = [], w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) for (const m of n.data.matchAll(/[A-Za-z]{2,14}/g)) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); if (!/[\w.]+@/.test(n.data) && new Set([...r.getClientRects()].map((x) => Math.round(x.y))).size > 1) all.push(m[0]) } return all })); must(!broken.length, 'broken in the middle: ' + broken.join('; '))
  const tight = await page.evaluate(() => [...document.querySelectorAll('.inbox > .in')].filter((e) => e.value && e.type === 'text' && e.scrollWidth > e.clientWidth + 1).map((e) => e.value)); must(!tight.length, 'no room for: ' + tight.join('; '))
  must(await page.evaluate(() => [...document.querySelectorAll('.codebox')].every((e) => e.scrollHeight <= e.clientHeight + 1)), 'the figures of the code fit their boxes')
})
await part('no motion', async () => {
  const c = await page.createCDPSession(); await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await open()
  await focus('Tradition', '[role=combobox]'); await key('Enter'); must(await page.evaluate(() => getComputedStyle(document.querySelector('.float')).animationName === 'none'), 'nothing moves');
  must(await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 }), 'the ring is there')
  await c.send('Emulation.setEmulatedMedia', { features: [] })
})
await part('every stop of the Tab key is seen', async () => {
  await open(); const seen = new Set()
  for (let i = 0; i < 220; i++) {
    await page.keyboard.press('Tab')
    const f = await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; e.dataset.n ??= String(Math.random()); const r = e.getBoundingClientRect(), box = e.closest('.code6')?.querySelector('[data-now]') ?? e.closest('.tags, .compare, .pickcard') ?? (e.matches('[data-sheet]') ? e.querySelector('[data-at]') : e), c = getComputedStyle(box); return { id: e.dataset.n, name: (e.getAttribute('aria-label') ?? (e.labels?.[0]?.textContent || e.textContent)).trim(), ring: c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2, seen: r.bottom > 0 && r.top < innerHeight } })
    if (!f || seen.has(f.id)) break
    seen.add(f.id); must(f.name, 'a stop without a name'); must(f.ring, 'no ring: ' + f.name); must(f.seen, 'out of sight: ' + f.name)
  }
  must(seen.size > 50, 'stops: ' + seen.size)
})
await browser.close()
// the emulation of forced colours only answers the question in the style sheet and leaves our colours: this browser really forces them
await part('forced colours', async () => {
  const b = await puppeteer.launch({ executablePath: chrome, args: ['--no-sandbox', '--allow-file-access-from-files', '--force-high-contrast', '--enable-features=ForcedColors'] })
  try {
    const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 }); await p.goto(address, { waitUntil: 'load' }); await wait(300)
    const is = await p.evaluate(() => ({ asks: matchMedia('(forced-colors: active)').matches, btn: getComputedStyle(document.querySelector('.message')).backgroundColor, page: getComputedStyle(document.body).backgroundColor }))
    console.log('     ', JSON.stringify(is)); must(is.asks && is.btn === is.page, 'this browser forces its colours')
    await p.screenshot({ path: `${out}/forced.png`, fullPage: true })
    await p.evaluate(() => { const e = [...document.querySelectorAll('[role=combobox]')].find((x) => x.labels?.[0]?.textContent.startsWith('Stands in')); e.scrollIntoView({ block: 'center' }); e.click() }); await wait(200); await p.screenshot({ path: `${out}/forced-list.png` })
  } finally { await b.close() }
})
fs.rmSync(path.join(out, 'page'), { recursive: true, force: true })
fs.writeFileSync(out + '/report.json', JSON.stringify({ count, bad }, null, 1))
console.log(bad.length ? `${bad.length} of ${count} do not hold` : `all ${count} hold`)
process.exit(bad.length ? 1 : 0)
