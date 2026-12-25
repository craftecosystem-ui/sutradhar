import { createHash, randomBytes, randomUUID } from 'node:crypto'
import fs from 'node:fs'
/** Ten daily tasks, as somebody does them who knows what they want and reads the screen. `before` makes the day ready and is not counted. */
const A = '/museums/hand-block', OWN = 'http://localhost:3400', works = JSON.parse(fs.readFileSync('museums/hand-block/content.json', 'utf8')).artworks
const good = async (k, ...a) => { const r = await k.api(...a); k.must(r.status < 300, a.slice(0, 2).join(' ') + ': ' + JSON.stringify(r.body)); return r.body }
const clear = async (k, m = 'hand-block') => { for (const c of [...((await k.api('GET', `/museums/${m}/changes?state=draft&limit=200`)).body?.items ?? [])].reverse()) await k.api('DELETE', `/museums/${m}/changes/${c.id}`) }
const drafts = async (k, m = 'hand-block') => (await good(k, 'GET', `/museums/${m}/changes?state=draft&limit=200`)).items
const change = async (k, id, path, value) => good(k, 'POST', A + '/changes', { edits: [{ type: 'artworks', id, path, value, base: (await good(k, 'GET', `${A}/records/artworks/${id}`)).base }] })

/** A program that somebody connected, with ten new labels to propose. */
async function tenLabels(k) {
  const back = 'http://localhost:9/back', secret = randomBytes(32).toString('base64url')
  const c = await (await fetch(OWN + '/oauth/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ client_name: 'A test agent', redirect_uris: [back] }) })).json()
  const to = await fetch(OWN + '/oauth/authorize?' + new URLSearchParams({ client_id: c.client_id, redirect_uri: back, response_type: 'code', state: 's', code_challenge_method: 'S256', code_challenge: createHash('sha256').update(secret).digest('base64url') }), { redirect: 'manual' })
  const yes = await good(k, 'POST', '/connect/' + to.headers.get('location').split('/connect/')[1], { allow: true, scopes: ['read', 'propose'] })
  const t = await (await fetch(OWN + '/oauth/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'authorization_code', client_id: c.client_id, redirect_uri: back, code: new URL(yes.to).searchParams.get('code'), code_verifier: secret }) })).json()
  const as = async (method, p, body) => { const r = await fetch(OWN + '/sutradhar/api' + p, { method, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + t.access_token }, body: body && JSON.stringify(body) }), b = await r.json(); k.must(r.ok, p + ': ' + JSON.stringify(b)); return b }
  return as
}

/** The small plan with a finger, not a mouse: a tap puts the lamp there, the mark is drawn, a touch of the mark moves nothing, and the page still scrolls. */
async function byFinger(k) {
  const t = k.page.touchscreen, place = async () => { await k.wait(1200); const [d] = (await drafts(k, 'clay')).filter((x) => x.path === 'position'); return d?.after }
  const see = () => k.page.evaluate(() => { const s = document.querySelector('.onplan svg'); s.scrollIntoView({ block: 'center' }); const b = s.getBoundingClientRect(), all = [...s.querySelectorAll('circle')], c = all.at(-1).getBoundingClientRect(), hit = [...s.querySelectorAll('.mark')].map((e) => e.getBoundingClientRect().width); return { x: b.x, y: b.y, w: b.width, h: b.height, cx: c.x + c.width / 2, cy: c.y + c.height / 2, hit: Math.max(...hit) } })
  const draw = async (x, y, dx, dy) => { await t.touchStart(x, y); for (let i = 1; i <= 8; i++) { await t.touchMove(x + (dx * i) / 8, y + (dy * i) / 8); await k.wait(30) } await t.touchEnd() }
  if (!(await k.is('Where it stands, on the plan'))) await k.press('Place')
  const wrong = []
  let s = await see(); await k.wait(300); s = await see(); if (s.hit < 40) wrong.push('the mark is only ' + Math.round(s.hit) + ' pixels wide for a finger')
  let was = await place(); await t.tap(s.cx - 50, s.cy); let now = await place(); if (!(now[0] < was[0])) wrong.push('a tap beside it does nothing: ' + JSON.stringify([was, now])); await k.snap('put there with a finger')
  s = await see(); was = now; await t.tap(s.cx + 9, s.cy + 4); now = await place(); if (JSON.stringify(now) !== JSON.stringify(was)) wrong.push('touching the mark moves it: ' + JSON.stringify([was, now]))
  s = await see(); was = now; await draw(s.cx + 6, s.cy, 40, 0); now = await place(); const e = await see(); if (Math.abs(e.cx - s.cx - 40) > 3 || Math.abs(e.cy - s.cy) > 3) wrong.push(`drawn 40 to the side it went ${Math.round(e.cx - s.cx)}, ${Math.round(e.cy - s.cy)}`); await k.snap('drawn with a finger')
  was = now; const top = () => k.page.evaluate(() => { let n = 0; for (let e = document.querySelector('.onplan'); e; e = e.parentElement) n += e.scrollTop; return n + scrollY })
  s = await see(); const at = await top(); await draw(s.x + 14, s.y + s.h - 14, 0, -120); await k.wait(400); if (Math.abs((await top()) - at) < 40) wrong.push('the page does not scroll when the finger begins on the plan'); now = await place(); if (JSON.stringify(now) !== JSON.stringify(was)) wrong.push('scrolling moves the lamp: ' + JSON.stringify([was, now]))
  const head = await k.page.evaluate(() => { const d = document.querySelector('dialog.sheet[open]'), h = d.querySelector('.panelhead'); return Math.round(h.getBoundingClientRect().top - d.getBoundingClientRect().top) }); if (head < 0) wrong.push(`the head of the sheet, with its close button, is pushed ${-head} pixels out of it`)
  k.note('with a finger: ' + (wrong.join('; ') || 'all as it should be')); k.must(!wrong.length, wrong.join('; '))
}

export const DAYS = [
  { name: '01-two-languages', before: clear, walk: async (k) => {
    const HINDI = 'सूती कपड़े पर हाथ से छपा नील और मजीठ।'
    await k.press('Indigo Abstraction')
    if (!(await k.is('Description', 'textarea'))) { k.note('the label\'s own text is folded away under “Words”'); await k.press('Words') }
    await k.type('Description', 'Indigo and madder, printed by hand on cotton.')
    k.must(await k.is('Description, Hindi'), 'Hindi does not stand beside the English'); await k.type('Description, Hindi', HINDI); await k.snap('both languages')
    k.must((await drafts(k)).length === 2, 'two texts are not in the draft')
  } },
  { name: '02-picture', before: clear, walk: async (k) => {
    await k.press('Indigo Abstraction'); if (await k.is('Change the picture')) await k.press('Change the picture'); else { if (!(await k.is('Image: choose another'))) await k.press('Media'); await k.press('Image: choose another') }
    await k.snap('the files'); await k.file('Upload', 'public/sutradhar/museums/hand-block.jpg'); await k.snap('it is uploaded')
    if (!(await drafts(k)).length) await k.press('hand-block.jpg'); if (!(await drafts(k)).length) await k.press('Use')
    const [d] = await drafts(k); k.must(d && String(d.after).includes('hand-block'), 'the new picture is not in the draft: ' + JSON.stringify(d?.after ?? null))
    await k.wait(1500); await k.snap('the new picture'); k.must(await k.page.evaluate(() => { const i = document.querySelector('.side-pic img'); return !!i && i.src.includes('hand-block') && i.naturalWidth > 0 }), 'the new picture does not load: ' + d.after)
  } },
  { name: '03-lamp', from: '/m/clay/today', before: (k) => clear(k, 'clay'), walk: async (k) => {
    await k.press('Museum', 'a'); await k.type('Find:', 'Lantern'); await k.wait(1500); if (await k.is('in Objects', 'button')) await k.press('in Objects', 'button'); else if (!(await k.is('Lantern', 'a'))) { await k.wrong('the search says there is no Lantern: it looks only among artworks'); await k.press('Kind'); await k.press('Objects', 'option') }
    if (!(await k.is('Lantern', 'a'))) await k.type('Find:', 'Lantern'); await k.press('Lantern', 'a', 1); await k.press('Place'); await k.snap('its place'); k.must(await k.is('Where it stands, on the plan'), 'there is no plan to move it on'); { const was = JSON.stringify(await drafts(k, 'clay')); await k.press('Where it stands, on the plan'); if (k.KEYS) await k.key('ArrowRight'); await k.wait(1200); await k.snap('it stands elsewhere'); k.must(JSON.stringify(await drafts(k, 'clay')) !== was, 'the plan did not move it') }
    k.must((await drafts(k, 'clay')).length > 0, 'the lamp has not moved')
    // a reload or a copied link shows the same; and a press where no room is changes nothing (neither is counted)
    const shown = () => k.page.evaluate(() => [document.querySelector('h1')?.textContent.replace(/\d.*/, ''), document.querySelector('h3.big')?.textContent].join(' / ')), was = await shown(), now = JSON.stringify(await drafts(k, 'clay'))
    if (!k.KEYS) { const b = await (await k.page.$('.onplan svg')).boundingBox(), out = await k.page.evaluate((x, y) => { const e = document.elementFromPoint(x, y); return !!e?.closest('.onplan') && !e.matches('path, circle') }, b.x + b.width / 2, b.y + b.height - 4); if (out) { await k.page.mouse.click(b.x + b.width / 2, b.y + b.height - 4); await k.wait(1200) } k.note(out ? 'pressed where no room is' : 'every point pressed lies in a room'); k.must(await k.is('Where it stands, on the plan'), 'the plan is gone'); if (out) k.must(JSON.stringify(await drafts(k, 'clay')) === now, 'it stands in no room') }
    await k.page.reload({ waitUntil: 'load' }); await k.quiet(); k.must((await shown()) === was, 'after a reload stands: ' + (await shown()) + ', before: ' + was); k.must(was.includes('Lantern'), 'no lamp is open: ' + was)
    if (k.W < 500) { const count = { presses: k.r.presses, screens: k.r.screens }; try { await byFinger(k) } finally { Object.assign(k.r, count) } }
    // without a kind in the address: the one this person last used here
    const opens = async (at) => { await k.go(at); return k.page.evaluate(() => document.querySelector('h1')?.textContent.replace(/\d.*/, '')) }
    k.must((await opens('/m/clay/content')) === 'Objects', 'it does not open on what was last used'); await k.go('/m/clay/content?type=makers'); await k.wait(800); k.must((await opens('/m/clay/content')) === 'Makers', 'the last kind is not kept')
  } },
  { name: '04-tomorrow', before: async (k) => { await clear(k); await change(k, works[0].id, 'title', works[0].title + ', renamed') }, walk: async (k) => {
    await k.press('Publish', 'a'); await k.press('Later'); if (await k.is('Tomorrow')) await k.press('Tomorrow'); else { await k.press('On show from: open the calendar'); const t = new Date(Date.now() + 864e5); await k.press(new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(t), 'button') } await k.press('Publish then')
    k.must((await good(k, 'GET', A + '/batches')).items.some((b) => b.state === 'planned' && new Date(b.plannedFor).toDateString() === new Date(Date.now() + 864e5).toDateString()), 'nothing is planned for tomorrow')
  } },
  { name: '05-undo', walk: async (k) => {
    await k.press('Publish', 'a'); k.must(!(await k.says('1 change to publish')), 'what is planned still counts as open'); await k.press('Call off')
    k.must(!(await good(k, 'GET', A + '/batches')).items.some((b) => b.state === 'planned'), 'it is still planned')
  } },
  { name: '06-translator', walk: async (k) => {
    if (!(await k.is('Settings', 'a'))) await k.press('More'); await k.press('Settings', 'a'); await k.press('People', 'a'); await k.press('Add people'); await k.type('Addresses', 'meera@example.org'); if (!(await k.page.evaluate(() => window.__find('Museum', 'combobox').textContent.includes('Hand Block')))) { await k.press('Museum', 'combobox'); await k.press('Hand Block', 'option') } await k.press('Role', 'combobox'); await k.press('Translator', 'option'); await k.press('Check the list'); await k.press('Add 1')
    k.must(JSON.stringify(await good(k, 'GET', '/people')).includes('meera@example.org'), 'nobody was added')
  } },
  { name: '07-agent-labels', before: async (k) => { await clear(k); k.as = await tenLabels(k) }, walk: async (k) => {
    await k.press('Agents', 'a'); await k.type('What should be done', 'Write shorter labels for the first ten works'); await k.press('Start')
    const job = (await good(k, 'GET', A + '/jobs')).items[0]; k.must(job, 'no job')
    for (const w of works.slice(5, 15)) { const r = await k.as('GET', `${A}/records/artworks/${w.id}`); await k.as('POST', A + '/changes', { job: job.id, edits: [{ type: 'artworks', id: w.id, path: 'description', value: 'A short label for ' + w.title, base: r.base }] }) }
    await k.go('/m/hand-block/agents'); await k.press('Write shorter labels'); for (const w of works.slice(10, 15)) await k.press('Choose Description of ' + w.title, 'checkbox', works.slice(5, works.indexOf(w)).filter((x) => x.title === w.title).length); if (await k.is('Take 5, refuse')) await k.press('Take 5, refuse'); else { await k.press('Take 5 into my draft'); await k.wait(1500); await k.press('Choose all'); await k.press('Not like this') } await k.wait(1000)
    k.must((await drafts(k)).length === 5, 'not five were taken'); k.must(!(await good(k, 'GET', A + '/changes?state=proposed&job=' + job.id)).items.length, 'some still wait')
  } },
  { name: '08-remark', before: async (k) => { const e = 'asha@example.org'; await k.api('POST', '/people/add', { entries: [{ pattern: e, name: 'Asha Rao', role: 'editor', museum: '*' }] }); await good(k, 'POST', '/auth/dev', { email: e }); await good(k, 'POST', `${A}/remarks?kind=record&type=artworks&id=${works[1].id}`, { text: 'Is the year right? @owner', people: ['owner@example.org'] }); await good(k, 'POST', '/auth/dev', { email: 'owner@example.org' }) }, walk: async (k) => {
    if (await k.is('Is the year right')) await k.press('Is the year right'); else { k.note('Today names the work, not what was asked'); await k.press('Indigo AbstractionNew') } await k.type('Write a remark', 'Yes, it is in the maker’s book.'); await k.press('Write it')
    k.must(JSON.stringify(await good(k, 'GET', `${A}/remarks?kind=record&type=artworks&id=${works[1].id}`)).includes('maker’s book'), 'the answer is not there')
  } },
  { name: '09-compare', walk: async (k) => {
    await k.press('Museum', 'a'); await k.press('Everything', 'a'); await k.press('Beside'); await k.press('Clay Traditions'); await k.wait(1500); await k.snap('beside each other')
    k.must(await k.says('Clay Traditions'), 'the other museum is not beside it')
  } },
  { name: '10-story-off', before: async (k) => {
    await clear(k); const last = works.at(-1), WORDS = 'My grandmother printed this cloth beside the river, and she taught me to wait for the colour.'
    const { invite } = await good(k, 'POST', A + '/invites', { title: 'the cloth at the river', maker: 'A maker', lang: 'en', link: false })
    await good(k, 'POST', `${A}/invites/${invite.id}/consent`, { uses: ['site'], how: 'told', said: 'Said so at the table, on Friday.' })
    const { id } = await good(k, 'POST', `${A}/invites/${invite.id}/stories?key=${randomUUID()}`, { text: WORDS }); await good(k, 'POST', `${A}/stories/${id}/answer`, { yes: true, text: WORDS, how: 'told', said: 'Yes, on Friday.' })
    const { base } = await good(k, 'GET', `${A}/records/artworks/${last.id}`), p = await good(k, 'POST', `${A}/stories/${id}/put`, { type: 'artworks', id: last.id, path: 'context', base }), ids = p.changes.map((c) => c.id)
    const c = await good(k, 'POST', A + '/check', { ids }); await good(k, 'POST', A + '/publish', { ids, digest: c.digest }); await k.wait(3000)
    k.must((await good(k, 'GET', `${A}/records/artworks/${last.id}`)).published.context === WORDS, 'the words are not on the site')
  }, walk: async (k) => {
    // the maker has telephoned: first it is taken back, then taken off
    await k.press('Review', 'a'); await k.press('Stories', 'a'); await k.press('the cloth at the river'); if (await k.is('Take back for the maker')) { await k.press('Take back for the maker'); await k.press('Take it back and off') } else { await k.press('More about the story'); await k.press('Take back for the maker'); await k.press('Take it back'); await k.press('Today', 'a'); await k.press('Take it off the site now') } await k.wait(4000)
    k.must(!(await good(k, 'GET', A + '/stories/off')).items.length, 'the words are still on the site')
  } },
  // not one of the ten: who translates sees the first language beside the other and writes only the other
  { name: '11-translator-writes', from: '/m/hand-block/edit/artworks/' + works[0].id, before: async (k) => {
    await clear(k); const e = 'translator.two@example.org'; await good(k, 'POST', '/people/add', { entries: [{ pattern: e, name: 'Meera Sen', role: 'translator', museum: 'hand-block' }] }); await good(k, 'POST', '/auth/dev', { email: e })
  }, walk: async (k) => {
    if (await k.is('Words', 'tab')) await k.press('Words', 'tab')
    const of = () => k.page.evaluate(() => { const [a, b] = ['Description', 'Description, Hindi'].map((w) => window.__find(w, 'textarea')), x = a.getBoundingClientRect(), y = b.getBoundingClientRect(); return { first: a.readOnly || a.disabled, other: b.readOnly || b.disabled, beside: y.left >= x.right, lang: b.lang } })
    const o = await of(); k.must(o.first && !o.other && o.lang === 'hi', 'the wrong one can be written: ' + JSON.stringify(o)); k.must(k.W < 500 || o.beside, 'they do not stand side by side')
    await k.type('Description, Hindi', 'नील और मजीठ।')
    const d = await drafts(k); k.must(d.length === 1 && d[0].path === 'i18n.hi.description', 'it is not in the draft: ' + JSON.stringify(d.map((x) => x.path)))
    // somebody new here: the artworks, though there are more objects
    await k.go('/m/hand-block/content'); k.must((await k.page.evaluate(() => document.querySelector('h1')?.textContent)).startsWith('Artworks'), 'Hand Block does not open on its artworks')
  } },
]
