/**
 * node path.mjs <museum> <out> <modules>: one text, from the first page to the visitors and back, as somebody goes who has never seen
 * Sutradhar: at the size of a desk and of a telephone, a picture of every step. Everything is pressed on the screen; the API makes only
 * a colleague's draft, which must not go out, and tidies up. Exit 1 when a step cannot be done, or when visitors do not read the old
 * words, the new ones and the old ones again.
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { A, SITE, api, browser, click, go, good, inner, museum, open, out, says, signIn, step, text, untilTrue, wait } from './hand.mjs'
import { MUSEUMS, OFFICE } from './museums.mjs'

const M = MUSEUMS[museum], log = [], bad = []
const visitor = await open(), visitors = async () => { await go(visitor, SITE + M.content); return text(visitor) }
for (const [name, viewport] of [['desk', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) {
  const page = await open(); await page.setViewport(viewport)
  let n = 0
  const seen = async (what) => {
    await wait(1200); const file = `${name}-${String(++n).padStart(2, '0')}-${what.replace(/\W+/g, '-')}`
    await page.screenshot({ path: `${out}/${file}.png` }); log.push({ file, url: page.url() }); fs.writeFileSync(`${out}/path.json`, JSON.stringify(log, null, 1)); step(file)
  }
  // after a step without which nothing can follow, the rest would say nothing
  let stuck = false
  const does = async (what, f, needed = true) => { if (stuck) return; try { await f() } catch (e) { stuck = needed; bad.push(`${name}: ${what}: ${e.message}`); console.log('STOPPED', name, what, e.message) } await seen(what) }
  /** The field called Story, where it can be seen; what was typed is what it holds. */
  const story = () => page.evaluateHandle(() => [...document.querySelectorAll('textarea, input')].find((e) => /^Story/.test(e.getAttribute('aria-label') ?? e.labels?.[0]?.textContent ?? document.getElementById(e.getAttribute('aria-labelledby') ?? '')?.textContent ?? '') && e.getClientRects().length) ?? null).then((h) => h.asElement())
  /** The line of the work in the list, once it is drawn. */
  const line = () => untilTrue('its line in the list', 40_000, () => page.evaluate((t) => [...document.querySelectorAll('#page a, #page .go')].some((a) => (a.getAttribute('aria-label') ?? a.textContent).trim().startsWith(t)), one.title))
  const beside = async () => { await line(); await page.evaluate((t) => [...document.querySelectorAll('#page a, #page .go')].find((a) => (a.getAttribute('aria-label') ?? a.textContent).trim().startsWith(t)).click(), one.title) }
  await signIn(page, OFFICE); await seen('first page')
  const list = (await good(page, 'GET', `${A}/records?type=${M.type}`)).items, one = list[0], other = list[5]
  const old = (await good(page, 'GET', `${A}/records/${M.type}/${encodeURIComponent(one.id)}`)).draft.text, few = old.split(' ').slice(0, 5).join(' '), fresh = 'New words of the ' + name, theirs = 'Not this one, ' + name
  const r = await good(page, 'GET', `${A}/records/${M.type}/${encodeURIComponent(other.id)}`)
  await good(page, 'POST', `${A}/changes`, { edits: [{ type: M.type, id: other.id, path: 'title', value: theirs, base: r.base }] })
  assert.ok((await visitors()).includes(few), 'the visitors do not read the old words before')
  await does('stone opened', async () => { await go(page, `${OFFICE}/sutradhar/`); await click(page, 'The Carved Mountain').catch(() => undefined); await wait(800)
    assert.ok(await page.evaluate(() => { const b = [...document.querySelectorAll('#page a')].filter((a) => a.textContent.trim() === 'Open'), r = b[0]?.getBoundingClientRect(); return b.length === 1 && r.bottom < innerHeight * 0.75 && !!r.width }), 'the way into the museum is not in sight'); await seen('museum chosen'); await click(page, 'Open') })
  await does('its words searched', async () => { await click(page, 'Search'); await wait(500); await page.keyboard.type(few); await wait(2500) })
  await does('found', async () => { await page.keyboard.press('Enter'); await wait(4000); if (!(await story())) throw new Error('what was searched is not on the screen') }, false)
  // the other way: through the list
  await does('content', async () => { await go(page, `${OFFICE}/sutradhar/m/${museum}/content`); await line() })
  await does('opened beside', async () => { await beside(); await wait(3000); if (!(await story())) throw new Error('the text is not on the screen') }, false)
  await does('changed', async () => {
    if (!(await story())) { await click(page, 'Words'); await wait(800) }
    const f = await story(); assert.ok(f, 'no text to change'); await f.evaluate((e) => e.scrollIntoView({ block: 'center' })); await f.click(); await page.keyboard.down('Control'); await page.keyboard.press('a'); await page.keyboard.up('Control'); await page.keyboard.type(fresh); await wait(4000)
  })
  await does('looked at in the museum', async () => {
    await click(page, 'See it in the museum', 4000).catch(async () => { bad.push(`${name}: nothing beside the text leads to the museum`); await click(page, 'Open whole'); await wait(4000); await seen('whole editor'); await click(page, 'In the museum', 30_000) })
    const frame = await untilTrue('the museum in its frame', 60_000, () => inner(page))
    assert.ok(await story(), 'the text is not beside the museum')
    await says(frame, 'Drafts. Visitors do not see this yet.', 120_000); await frame.evaluate(() => { window.__paint = true }); await says(frame, fresh, 150_000); await wait(15_000)
    const lies = await frame.evaluate((w) => { const e = [...document.querySelectorAll('p, span, div')].filter((x) => x.textContent.includes(w)).at(-1), b = e.getBoundingClientRect(), at = document.elementFromPoint(b.x + b.width / 2, b.y + 8); return { box: [b.x, b.y, b.width, b.height].map(Math.round), window: [innerWidth, innerHeight], free: !!at && (e.contains(at) || at.contains(e)) } }, fresh)
    console.log('the words in the museum', JSON.stringify(lies)); assert.ok(lies.free, 'the new words are there and cannot be seen')
  }, false)
  await inner(page)?.evaluate(() => { window.__paint = false }).catch(() => undefined)
  await does('back beside its list', async () => { await go(page, `${OFFICE}/sutradhar/m/${museum}/content`); await line(); await beside(); await wait(3000) })
  await does('publish pressed', async () => { await click(page, 'Publish only this', 4000).catch(async () => { bad.push(`${name}: nothing beside the text publishes only it`); await click(page, 'Publish', 4000).catch(async () => { await click(page, 'Close'); await wait(800); await click(page, 'Publish') }) }); await untilTrue('the page Publishing', 20_000, () => page.url().includes('/publishing')); await wait(2500) })
  await does('only this', async () => {
    const ticked = await page.evaluate((t) => { const row = [...document.querySelectorAll('tr')].find((x) => x.textContent.includes(t)), box = row.querySelector('input[type=checkbox], [role=checkbox]'), on = box.checked ?? box.getAttribute('aria-checked') === 'true'; if (on) box.click(); return on }, theirs)
    if (ticked) bad.push(`${name}: a colleague's change was ticked too`)
    await wait(500); await says(page, '1 change to publish')
  })
  await does('published', async () => {
    await page.evaluate(() => scrollTo(0, 0)); await click(page, 'Publish now'); await untilTrue('it is on show', 150_000, async () => { const t = await text(page); if (t.includes('Press again')) await click(page, 'Publish now').catch(() => undefined); return /Publication \d+ is on show now/.test(t) })
    const v = await visitors(); assert.ok(v.includes(fresh), 'visitors do not read the new words'); assert.ok(!v.includes(theirs), 'a colleague’s change went out too'); await says(page, '1 change still waits')
  })
  await does('undone', async () => {
    // at the desk from the word that says it is out, on the telephone later, from the list
    if (name === 'desk') { const b = await page.waitForSelector('.toasts button:not(.shut)', { timeout: 8000 }); assert.equal(await b.evaluate((x) => x.textContent), 'Undo'); await b.click() }
    else { await click(page, 'Undo Publication', 10_000); await wait(1200); await seen('undo asked'); await click(page, 'Undo it now', 10_000) }
    await untilTrue('visitors read the old words again', 150_000, async () => { const v = await visitors(); return v.includes(few) && !v.includes(fresh) })
    await wait(2000)
  })
  await does('earlier publications', async () => { await says(page, 'Undone. Visitors see again');
    const l = await page.evaluate(() => ({ first: document.querySelector('#old ~ .line')?.textContent ?? '', words: document.querySelectorAll('.toast').length })), now = (await api(page, 'GET', `${A}/batches`)).body.items[0].number
    assert.ok(l.first.startsWith(`Publication ${now} On show now`), `the list still says ${l.first}`); assert.equal(l.words, 1, 'an older word stands beside the newer one')
    await page.evaluate(() => document.getElementById('old').scrollIntoView()) })
  // so that the next one begins where this one did
  if (!(await visitors()).includes(few)) { const l = (await api(page, 'GET', `${A}/batches`)).body.items.filter((b) => b.state === 'published'); const b = await api(page, 'POST', `${A}/batches/${l[1]?.number ?? 0}/back`, {}); console.log('tidied', b.status, JSON.stringify(b.body).slice(0, 200)); await wait(20_000) }
  const left = (await good(page, 'GET', `${A}/changes?state=draft`)).items; console.log('waits', left.map((c) => c.title + ': ' + c.label).join('; '))
  assert.ok(left.some((c) => c.item === other.id), 'the colleague’s draft is gone')
  await page.close()
}
await browser.close()
console.log(bad.length ? 'STOPS\n' + bad.join('\n') : 'the whole path, twice')
process.exit(bad.length ? 1 : 0)
