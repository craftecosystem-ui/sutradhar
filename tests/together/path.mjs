/**
 * node path.mjs <museum> <out> <modules>: one text, from the first page to the visitors and back, as somebody goes who has never seen
 * Sutradhar: at the size of a desk and of a telephone, a picture of every step.
 */
import fs from 'node:fs'
import { A, api, click, go, good, inner, museum, out, open, says, signIn, step, text, untilTrue, wait, browser } from './hand.mjs'
import { MUSEUMS, OFFICE, site } from './museums.mjs'

const M = MUSEUMS[museum], log = []
for (const [name, viewport] of [['desk', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) {
  const page = await open(); await page.setViewport(viewport)
  let n = 0
  const seen = async (what) => {
    await wait(1200); const file = `${name}-${String(++n).padStart(2, '0')}-${what.replace(/\W+/g, '-')}`
    await page.screenshot({ path: `${out}/${file}.png` })
    const words = await page.evaluate(() => [...document.querySelectorAll('button, a, input, textarea, [role=option]')].filter((e) => e.getClientRects().length && e.getBoundingClientRect().top < innerHeight).map((e) => `${e.tagName[0]}:${(e.getAttribute('aria-label') ?? e.textContent ?? '').trim().slice(0, 50) || e.labels?.[0]?.textContent}`))
    log.push({ file, url: page.url(), words }); fs.writeFileSync(`${out}/path.json`, JSON.stringify(log, null, 1)); step(file)
  }
  const tried = async (what, f) => { try { await f() } catch (e) { log.push({ failed: `${name}: ${what}`, why: e.message }); console.log('FAILED', name, what, e.message) } await seen(what) }
  await signIn(page, OFFICE); await seen('first page')
  const list = (await good(page, 'GET', `${A}/records?type=${M.type}`)).items, one = list[0], other = list[5]
  const story = (await good(page, 'GET', `${A}/records/${M.type}/${encodeURIComponent(one.id)}`)).draft?.text ?? ''
  console.log(one.title, '|', story)
  // a colleague's draft that must not go out
  const r = await good(page, 'GET', `${A}/records/${M.type}/${encodeURIComponent(other.id)}`)
  await good(page, 'POST', `${A}/changes`, { edits: [{ type: M.type, id: other.id, path: 'title', value: 'Not this one, ' + name, base: r.base }] })
  await tried('museums', async () => { await go(page, `${OFFICE}/sutradhar/?all=1`); await click(page, 'The Carved Mountain') })
  await tried('today', () => click(page, 'Open'))
  await tried('search words of the text', async () => { await click(page, 'Search'); await wait(500); await page.keyboard.type(story.split(' ').slice(0, 5).join(' ')); await wait(2500) })
  await tried('search the title', async () => { await page.evaluate(() => { const i = document.querySelector('[role=combobox]'); i.focus(); i.select() }); await page.keyboard.type(one.title); await wait(2500) })
  await tried('found', async () => { await page.evaluate((t) => [...document.querySelectorAll('[role=option]')].find((x) => x.textContent.startsWith(t)).click(), one.title); await wait(3500) })
  await go(page, `${OFFICE}/sutradhar/m/${museum}/content`); await seen('content')
  await tried('content story searched', async () => { await page.type('.find input', story.split(' ').slice(0, 5).join(' ')); await wait(2000) })
  await go(page, `${OFFICE}/sutradhar/m/${museum}/content?open=%2F${encodeURIComponent(one.id)}`); await wait(2500); await seen('panel')
  const NEW = 'New words, ' + name
  await tried('changed', async () => {
    const f = await page.evaluateHandle(() => [...document.querySelectorAll('.sidepanel textarea, .sidepanel input')].find((e) => /Story/.test(e.labels?.[0]?.textContent ?? '')) ?? null)
    await f.asElement().click({ clickCount: 3 }); await page.keyboard.down('Control'); await page.keyboard.press('a'); await page.keyboard.up('Control'); await page.keyboard.type(NEW); await page.keyboard.press('Tab'); await wait(3000)
  })
  await go(page, `${OFFICE}/sutradhar/m/${museum}/edit/${M.type}/${encodeURIComponent(one.id)}`); await wait(2500); await seen('whole editor')
  await tried('in the museum', async () => {
    await click(page, 'In the museum', 30_000)
    const frame = await untilTrue('the museum in its frame', 60_000, () => inner(page))
    await says(frame, 'Drafts. Visitors do not see this yet.', 120_000)
    await frame.evaluate(() => { window.__paint = true }); await says(frame, NEW, 200_000); await wait(20_000)
  })
  const frame = inner(page); await frame?.evaluate(() => { window.__paint = false }).catch(() => {})
  await go(page, `${OFFICE}/sutradhar/m/${museum}/content?open=%2F${encodeURIComponent(one.id)}`); await wait(2500); await seen('back to the panel')
  await tried('publish pressed', async () => { await click(page, 'Publish'); await wait(2500) })
  await tried('publish below', async () => { await page.evaluate(() => window.scrollBy(0, 600)); await wait(300) })
  await tried('only this ticked', async () => { await page.evaluate(() => { const row = [...document.querySelectorAll('tr, [data-row]')].find((x) => x.textContent.includes('Not this one')); row.querySelector('input[type=checkbox], [role=checkbox]').click(); window.scrollTo(0, 0) }); await wait(500) })
  await tried('published', async () => { await click(page, 'Publish now'); await wait(7000) })
  await tried('publish pressed again', async () => { if ((await text(page)).includes('Press again')) { await click(page, 'Publish now'); await wait(9000) } })
  await tried('earlier publications', async () => { await page.evaluate(() => document.getElementById('old')?.scrollIntoView()) })
  const p = await api(page, 'GET', `${A}/batches`); console.log(JSON.stringify(p.body.items.slice(0, 3)))
  // so that the next one begins where this one did
  const back = await api(page, 'POST', `${A}/batches/${name === 'desk' ? 0 : p.body.items[1]?.number ?? 0}/back`, {}); console.log('back', back.status, JSON.stringify(back.body).slice(0, 300)); await wait(4000)
  const now = (await good(page, 'GET', `${A}/records/${M.type}/${encodeURIComponent(one.id)}`)).published?.text; console.log('as before:', now === story)
  await page.close()
}
await browser.close()
process.exit(0)
