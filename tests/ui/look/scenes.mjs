import { createHash, createHmac, randomBytes } from 'node:crypto'
import fs from 'node:fs'
/**
 * What is photographed. `act` brings the page into a state; `test` proves that a control does what it says, on the real API.
 * `route`: only when the server has that address. `museum`: only when the server has that museum's manifest; otherwise the scene is named as not run.
 */
const M = '/m/hand-block', A = '/museums/hand-block'
const must = (ok, what) => { if (!ok) throw new Error(what) }
/** Real works of the bundled content: the local database is filled with them (SUTRADHAR_LOCAL_CONTENT=real). */
const works = JSON.parse(fs.readFileSync('museums/hand-block/content.json', 'utf8')).artworks
const ONE = works[0], TWO = works[1]
const ASKER = 'asker@example.org'
/** One waiting change on the first work, so that the screens of a draft have something true to show. */
const draft = async ({ api }, value = ONE.title + ', renamed') => {
  const r = await api('GET', `${A}/records/artworks/${ONE.id}`)
  must(r.status === 200, 'the sample cannot be read: ' + JSON.stringify(r.body))
  const w = await api('POST', `${A}/changes`, { edits: [{ type: 'artworks', id: ONE.id, path: 'title', value, base: r.body.base }] })
  must(w.status === 200, 'the change was refused: ' + JSON.stringify(w.body))
}
const see = async ({ page }, as) => page.evaluate((v) => localStorage.setItem('sutradhar.view:hand-block', v), as)
/** The dark look, as somebody chose it. */
const dark = async ({ page }) => page.evaluate(() => { document.documentElement.dataset.theme = 'dark' })
const clear = async ({ api }) => { const l = await api('GET', `${A}/changes?state=draft&limit=200`); for (const c of [...(l.body?.items ?? [])].reverse()) await api('DELETE', `${A}/changes/${c.id}`) }

/** What an agent's program does: it registers, and sends the person's browser with a question. */
let sample = '' // registered once: the address refuses a flood of new programs
const asks = async ({ page, quiet }) => {
  const to = await page.evaluate(async (known) => {
    const back = 'http://localhost:9/back'
    const c = known ? { client_id: known } : await (await fetch('/oauth/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ client_name: 'A sample agent', redirect_uris: [back] }) })).json()
    return '/oauth/authorize?' + new URLSearchParams({ client_id: c.client_id, redirect_uri: back, response_type: 'code', state: 's', code_challenge_method: 'S256', code_challenge: 'a'.repeat(43) })
  }, sample)
  sample = new URL(to, page.url()).searchParams.get('client_id')
  await page.goto(new URL(to, page.url()).href, { waitUntil: 'load' }); await quiet()
  must(page.url().includes('/connect/'), 'the question did not open: ' + page.url())
}

const less = async ({ page, wait }) => { await page.$eval('details > summary', (e) => e.click()); await page.waitForSelector('details .tick input'); await page.click('details .tick input'); await wait(300) }

// the museum has an agent of its own, as if a key were there
const OWN_AGENT = () => { const real = window.fetch; window.fetch = async (...a) => { const r = await real(...a); if (!/hand-block\/services$/.test(String(a[0]?.url ?? a[0])) || !r.ok) return r; const b = await r.json(); b.uses = [...b.uses.filter((x) => x.use !== 'agent'), { use: 'agent', name: 'The agent', usable: true, why: null, service: 'anthropic', model: 'example', voices: {}, chosen: true, allowed: null, offers: [] }]; return new Response(JSON.stringify(b), { status: 200, headers: { 'content-type': 'application/json' } }) } }
/** Two services that work, as if their keys were there: one speaks, one translates. What is asked of them is kept in `window.asked`. */
const SERVICES = () => {
  const real = window.fetch, say = (b) => new Response(JSON.stringify(b), { status: 200, headers: { 'content-type': 'application/json' } }), offers = [{ service: 'sarvam', name: 'Sarvam', models: [{ id: 'example', name: 'Example', price: null, usable: true, why: null }] }]
  const use = (use, name, voices) => ({ use, name, usable: true, why: null, service: 'sarvam', model: 'example', voices, chosen: true, allowed: null, offers }); window.asked = []
  window.fetch = async (...a) => {
    const u = String(a[0]?.url ?? a[0]), body = typeof a[1]?.body === 'string' ? JSON.parse(a[1].body) : null
    if (/hand-block\/services$/.test(u)) { const b = await (await real(...a)).json(); b.uses = [...b.uses.filter((x) => x.use !== 'translate' && x.use !== 'guide'), use('translate', 'Translations', {}), use('guide', 'The spoken guide', { hi: { service: 'sarvam', voice: 'one', name: 'An invented voice' } })]; return say(b) }
    // the first work has all its Hindi words, so that Hindi and Bengali are not lacking in the same works
    if (/hand-block\/records\?/.test(u) && u.includes('type=artworks')) { const b = await (await real(...a)).json(); for (const r of b.items.slice(0, 1)) { const w = {}; for (const k of ['title', 'tradition', 'artisan', 'region', 'material', 'technique', 'description', 'context', 'alt']) w[k] = 'शब्द'; r.item.i18n = { ...r.item.i18n, hi: w } } return say(b) }
    if (/\/make\/estimate$/.test(u)) { window.asked.push(body); return say({ rupees: 12.6, sounds: body.records.length * body.langs.length, records: body.records.length * body.langs.length, pieces: 3, by: [], sends: 'These texts are sent to Sarvam.', skipped: [], room: true, why: null }) }
    return real(...a)
  }
}
/** A look at the links that is over; begun again it is under way. The real one would call other sites, and no test leaves this machine. */
export const LINKS = () => {
  const real = window.fetch, at = '2026-12-25T05:00:00.000Z', place = (title, id) => ({ type: 'artworks', id, exhibition: null, title, path: 'context', draft: false }); window.links = []
  const none = { ok: 0, moved: 0, dead: 0, refused: 0, trouble: 0, none: 0, skipped: 0 }, one = (url, found, code, said, to, places) => ({ url, found, code, said, to, at, places })
  let check = { id: 'played', state: 'done', by: 'owner@example.org', at, endedAt: at, total: 42, looked: 42, leftOut: 0, counts: { ...none, ok: 39, dead: 1, moved: 1, none: 1 }, items: [
    one('https://example.org/an-old-page', 'dead', 404, 'The site says that this page is not there.', null, [place('Mihrab Arches', 'hero-01'), place('Indigo Abstraction', 'feature-04')]),
    one('https://example.org/moved', 'moved', 301, 'The site says that it has moved for good.', 'https://example.org/new', [place('Fragment', 'study-04')]),
    one('https://slow.example.org/', 'none', null, 'No answer within 5 seconds. That does not mean that it is gone.', null, [place('Panel', 'study-03')]) ] }
  window.fetch = async (...a) => {
    if (!/\/museums\/[^/]+\/links$/.test(String(a[0]?.url ?? a[0]))) return real(...a)
    const method = a[1]?.method ?? 'GET'
    if (method !== 'GET') { window.links.push(method); check = method === 'POST' ? { ...check, state: 'running', endedAt: null, looked: 3, counts: { ...none, ok: 3 }, items: [] } : { ...check, state: 'stopped', endedAt: at } }
    return new Response(JSON.stringify({ check }), { status: 200, headers: { 'content-type': 'application/json' } })
  }
}
/** One's own keys as the server keeps them, with an invented one: a word that is no key is refused, one beginning "invented-" is taken. Only the last four signs stay in `window.keys`. */
const MY_KEYS = () => {
  const real = window.fetch, at = '2027-01-01T05:00:00.000Z', say = (b, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'content-type': 'application/json' } }); window.keys = []
  const one = (id, name, uses, from) => ({ id, name, usable: true, why: null, uses, sends: `What you ask, and the records the work needs, are sent to ${name}.`, looks: 'one long word', from, key: null })
  const mine = { ready: true, items: [one('elevenlabs', 'ElevenLabs', ['guide', 'sounds', 'listen'], 'https://elevenlabs.io'), one('sarvam', 'Sarvam', ['translate', 'guide'], 'https://www.sarvam.ai'), one('google', 'Google', ['agent', 'translate', 'pictures'], 'https://aistudio.google.com'), one('openai', 'OpenAI', ['agent', 'translate', 'pictures'], 'https://platform.openai.com'), one('anthropic', 'Anthropic', ['agent', 'translate', 'pictures'], 'https://platform.claude.com')], money: { limit: null, spent: 0, held: 0, rupeesPerDollar: 90 } }
  window.fetch = async (...a) => {
    const on = /\/me\/services(?:\/(\w+))?$/.exec(String(a[0]?.url ?? a[0])), method = a[1]?.method ?? 'GET', body = typeof a[1]?.body === 'string' ? JSON.parse(a[1].body) : null
    if (!on) return real(...a)
    const x = mine.items.find((i) => i.id === on[1])
    if (method === 'DELETE') x.key = null
    else if (on[1] === 'money') mine.money.limit = body.limit
    else if (method === 'PUT') { if (!body.key.startsWith('invented-')) return say({ error: 'bad', message: `That does not look like a key from ${x.name}.`, field: 'key' }, 400); x.key = { last4: body.key.slice(-4), at }; window.keys.push(x.key.last4) }
    return say(mine)
  }
}
/** Three uses, each paid by another, as the server works it out for whoever asks; and what people paid themselves. */
const WHO_PAYS = () => {
  const real = window.fetch, say = (b) => new Response(JSON.stringify(b), { status: 200, headers: { 'content-type': 'application/json' } }), offers = [{ service: 'sarvam', name: 'Sarvam', models: [{ id: 'example', name: 'Example', price: null, usable: true, why: null }] }]
  const use = (use, name, pays, more) => ({ use, name, usable: true, why: null, service: 'sarvam', model: 'example', voices: {}, chosen: false, allowed: null, offers, pays, withheld: null, ...more })
  window.fetch = async (...a) => {
    const u = String(a[0]?.url ?? a[0]), r = await real(...a)
    if (!r.ok || !/hand-block\/(services|spending)$/.test(u)) return r
    const b = await r.json()
    if (u.endsWith('/spending')) return say({ ...b, byPeople: 1234.5 })
    return say({ ...b, uses: [use('agent', 'The museum’s own agent', 'me', { service: null, model: null, offers: [], allowed: false, withheld: 'What makers and visitors said is not sent, because an owner allowed it for another company.' }), use('translate', 'Translation', 'museum'), use('pictures', 'Describing pictures', 'all')] })
  }
}
const askedLast = (k) => k.page.evaluate(() => window.asked.at(-1))
/** Every change that waits was made by a machine, and the first work has a proposal of one: the screens must say so. */
const MACHINE = () => {
  const real = window.fetch, say = (b) => new Response(JSON.stringify(b), { status: 200, headers: { 'content-type': 'application/json' } }), at = '2026-12-25T05:00:00.000Z', made = { how: 'translation', service: 'sarvam', model: 'example', voice: null, at, taken: null }; window.asked = []
  const job = { id: 'played', museum: 'hand-block', request: 'Write the Hindi titles', where: null, by: 'owner@example.org', agent: null, own: true, kind: null, trial: false, state: 'proposed', steps: [], cost: 1.2, limit: null, at, updated: at }
  const offer = (id) => ({ id: 900001, museum: 'hand-block', exhibition: null, type: 'artworks', item: id, title: 'Mihrab Arches', path: 'i18n.hi.title', label: 'Title, Hindi', before: null, after: 'मेहराब', op: 'set', state: 'proposed', why: null, batch: null, stale: false, by: 'owner@example.org', agent: null, job: 'played', at, decidedBy: null, decidedAt: null, made })
  let open = true
  window.fetch = async (...a) => {
    const u = String(a[0]?.url ?? a[0]), method = a[1]?.method ?? 'GET', body = typeof a[1]?.body === 'string' ? JSON.parse(a[1].body) : null, one = /\/records\/artworks\/([^/?]+)(\?|$)/.exec(u)
    if (/\/changes\/decide$/.test(u)) { window.asked.push(body); open = false; return say({ changes: [], bases: {} }) }
    if (/\/jobs\/played/.test(u)) { if (method !== 'GET') { window.asked.push({ u: u.split('/played')[1], method, body }); if (body?.state) job.state = body.state } return say(method === 'PATCH' ? job : { ...job, talk: [{ by: 'agent', who: null, at, text: 'One title is ready.' }], plan: [], writing: null, changes: { proposed: open ? 1 : 0, draft: 0, published: 0 }, pausedBy: null }) }
    if (/\/hand-block\/jobs(\?|$)/.test(u)) { if (method === 'GET') return say({ items: [job], next: null, total: 1 }); window.asked.push(body); return say({ ...job, trial: !!body.trial }) }
    if (/\/hand-block\/changes\?/.test(u) && u.includes('job=played')) return say({ items: open ? [offer('hero-01')] : [], next: null, total: open ? 1 : 0 })
    if (method !== 'GET' || !(one || /\/hand-block\/changes\?/.test(u))) return real(...a)
    const r = await real(...a); if (!r.ok) return r
    const b = await r.json()
    if (one) b.changes = [...b.changes, ...(open ? [offer(decodeURIComponent(one[1]))] : [])]
    else b.items = b.items.map((c) => ({ ...c, made }))
    return say(b)
  }
}
const BY_MACHINE = 'Translated by a machine (example)'
/** The poster of a film described by a machine, as if a key were there; with the first film's own picture, as the museum has it. */
const DESCRIBED = () => {
  const real = window.fetch, say = (b) => new Response(JSON.stringify(b), { status: 200, headers: { 'content-type': 'application/json' } }), at = '2026-12-25T05:00:00.000Z'; window.asked = []
  const made = { how: 'description', service: 'google', model: 'example', voice: null, at, taken: null }
  const offer = { id: 900002, museum: 'hand-block', exhibition: null, type: 'videos', item: 'process-film-1', title: 'Process Film – Printing', path: 'alt', label: 'In words, for people who cannot see it', before: null, after: 'Two hands press a carved wooden block onto a white cloth that lies on a long table.', op: 'set', state: 'proposed', why: 'Described by a machine: Google, example. Look at the picture before you take it.', batch: null, stale: false, by: 'owner@example.org', agent: null, job: 'played', at, decidedBy: null, decidedAt: null, made }
  const job = { id: 'played', museum: 'hand-block', by: 'owner@example.org', agent: 'The describer of pictures', agentId: 'service', kind: 'describe', request: '1 picture described: Process Film – Printing', where: null, state: 'proposed', steps: [{ at, text: 'Begun' }, { at, text: 'Process Film – Printing: described' }], cost: 0.4, plan: [], trial: false, updatedAt: at, at }
  window.fetch = async (...a) => {
    const u = String(a[0]?.url ?? a[0]), method = a[1]?.method ?? 'GET', body = typeof a[1]?.body === 'string' ? JSON.parse(a[1].body) : null
    if (/hand-block\/services$/.test(u)) { const b = await (await real(...a)).json(); b.uses = [...b.uses.filter((x) => x.use !== 'pictures'), { use: 'pictures', name: 'What pictures show', usable: true, why: null, service: 'google', model: 'example', voices: {}, chosen: true, allowed: null, offers: [{ service: 'google', name: 'Google', models: [{ id: 'example', name: 'Example', price: null, usable: true, why: null }] }] }]; return say(b) }
    if (/\/make\/estimate$/.test(u)) { window.asked.push(body); return say({ rupees: 0.4, sounds: 0, pictures: body.records.length, records: 0, pieces: 1, by: [], sends: (body.records.length === 1 ? 'This picture, with the title of its record, is' : 'These pictures, each with the title of its record, are') + ' sent to Google.', skipped: [], room: true, why: null }) }
    if (/\/make$/.test(u) || /\/changes\/decide$/.test(u)) { window.asked.push(body); return say(/make$/.test(u) ? job : { changes: [], bases: {} }) }
    if (/\/changes\/900002$/.test(u)) return say(offer)
    if (/\/jobs\/played/.test(u)) return say({ ...job, talk: [], writing: null, changes: { proposed: 1, draft: 0, published: 0 }, pausedBy: null })
    if (/\/hand-block\/jobs(\?|$)/.test(u) && method === 'GET') return say({ items: [job], next: null, total: 1 })
    if (/\/hand-block\/changes\?/.test(u) && u.includes('job=played')) return say({ items: [offer], next: null, total: 1 })
    if (method === 'GET' && /\/records\/videos\/process-film-1(\?|$)/.test(u)) { const b = await (await real(...a)).json(); b.changes = [...b.changes, offer]; return say(b) }
    return real(...a)
  }
}
const priced = async (k) => {
  if (!(await k.page.evaluate(() => document.body.innerText.includes('Have the picture described')))) await k.click('Words', '.fold button'); await k.wait(300)
  await k.click('Have the picture described'); await k.wait(700); await k.quiet(); await k.has('at most ₹0.4'); await k.has('This picture, with the title of its record, is sent to Google')
}
const SEEN = (k, where) => k.page.waitForFunction((w) => { const i = document.querySelector(w + ' .pictured img'); return !!i && i.complete && i.naturalWidth > 0 }, { timeout: 20000 }, where)
export const DOOR = 'http://localhost:3401' // tests/ui/look/museum.mjs
/** A maker's link, made as the museum makes it. */
let secret = ''
/** What a person does right after signing in. */
const fresh = async (k) => must((await k.api('POST', '/auth/dev', { email: 'owner@example.org' })).status < 300, 'the owner cannot sign in')
/** An owner has read the English words of the maker's page, or shuts it again. */
const pageOpen = async (k, on = true, lang = 'en') => {
  await fresh(k)
  const { sum } = (await k.api('GET', A + '/tell-words')).body.items.find((x) => x.lang === lang), r = await k.api(on ? 'PUT' : 'DELETE', `${A}/tell-words/${lang}`, on ? { sum } : undefined)
  must(r.status < 300, 'the words were not allowed: ' + JSON.stringify(r))
}
const invited = async (k) => { await pageOpen(k); const r = await k.api('POST', A + '/invites', { title: 'this cloth', maker: 'A maker', lang: 'en', days: 30, ask: 'Asha, at the museum' }); must(r.status < 300, 'no link was made: ' + JSON.stringify(r)); secret = r.body.secret }
const toTell = async (k) => { if (!k.page.url().includes('/tell')) await k.go('/tell'); await k.page.evaluate((s) => { location.hash = s }, secret); await k.page.reload({ waitUntil: 'load' }); await k.quiet() }
const agrees = async (k) => { if ((await k.text()).includes('Before you speak')) { await k.click('My words may be shown', 'label'); await k.click('I agree'); await k.wait(500); await k.quiet() } }
const speaks = async (k) => { await toTell(k); await agrees(k); if (!(await k.text()).includes('Is this right?')) { await k.click('Speak'); await k.wait(1500); await k.click('Stop') } await k.has('Is this right?') }
/** The last work has no context yet: a story is put there, published, and taken back. */
const LAST = works.at(-1), WORDS = 'My grandmother printed this cloth beside the river, and she taught me to wait for the colour.'
const inContext = async (k) => { const b = (await k.api('GET', `${A}/records/artworks/${LAST.id}`)).body; return (b.draft ?? b.published).context }
const standing = async (k) => {
  await fresh(k); await clear(k)
  const good = async (...a) => { const r = await k.api(...a); must(r.status < 300, a.slice(0, 2).join(' ') + ': ' + JSON.stringify(r)); return r.body }
  const { invite } = await good('POST', A + '/invites', { title: 'the cloth at the river', maker: 'A maker', lang: 'en', link: false })
  await good('POST', `${A}/invites/${invite.id}/consent`, { uses: ['site'], how: 'told', said: 'Said so at the table, on Friday.' })
  const { id } = await good('POST', `${A}/invites/${invite.id}/stories?key=${crypto.randomUUID()}`, { text: WORDS })
  await good('POST', `${A}/stories/${id}/answer`, { yes: true, text: WORDS, how: 'told', said: 'Yes, on Friday.' })
  const { base } = await good('GET', `${A}/records/artworks/${LAST.id}`)
  await good('POST', `${A}/stories/${id}/put`, { type: 'artworks', id: LAST.id, path: 'context', base })
  await publish(k); must((await inContext(k)) === WORDS, 'the words are not on the site')
  await good('DELETE', `${A}/stories/${id}/consent`)
}
/** Opens the museum on Review, points once from the page and once from inside the museum: both must arrive with their true place. */
const walks = async (k, from) => {
  await k.go(from); await k.click('Walk in the museum'); await k.wait(1500); await k.has('The museum is connected')
  await k.page.screenshot({ path: k.out + (from.startsWith('http') ? '/walk-same-origin' : '/walk-two-origins') + '-open-1440.png' })
  // large, with the same museum in it, and small again with Escape
  const wide = () => k.page.$eval('iframe.walk', (e) => e.getBoundingClientRect().height), before = await wide(); await k.click('Large'); await k.wait(300); must((await wide()) > before + 60, 'the museum is not larger')
  await k.page.screenshot({ path: k.out + (from.startsWith('http') ? '/walk-same-origin' : '/walk-two-origins') + '-large-1440.png' }); await k.page.keyboard.press('Escape'); await k.wait(200); must(Math.abs((await wide()) - before) < 2, 'Escape does not make it small')
  // on a narrow page the points fold away, so that the museum gets wider too
  const across = () => k.page.$eval('iframe.walk', (e) => e.getBoundingClientRect().width); await k.page.setViewport({ width: 1000, height: 700 }); await k.wait(300); const was = await across()
  await k.click('Large'); await k.wait(300); must((await across()) > was, 'the large museum is narrower at 1000 px'); await k.page.screenshot({ path: k.out + (from.startsWith('http') ? '/walk-same-origin' : '/walk-two-origins') + '-large-1000.png' })
  await k.click('Show the points'); await k.wait(200); await k.has('Hide the points'); await k.click('Small again'); await k.page.setViewport({ width: 1440, height: 900 }); await k.wait(300)
  const f = k.page.frames().find((x) => x.url().startsWith(DOOR) && x.parentFrame()); must(f && new URL(f.url()).searchParams.has('review'), 'the museum is not in the page')
  must((await f.evaluate(() => document.body.innerText)).includes('with drafts'), 'the drafts are not asked for')
  for (const [words, press] of [['From the page', () => k.click('Point at this', '#page button')], ['From inside', () => f.evaluate(() => document.getElementById('point').click())]]) {
    await press(); await k.wait(700); await k.fill('In your words', words); await k.click('Hand over'); await k.wait(700)
    const p = (await k.api('GET', A + '/points')).body.items.find((q) => q.words === words)
    must(p?.hour === '18:00' && p.look?.yawDeg === 90 && p.record?.id === ONE.id, words + ': the point came without its place: ' + JSON.stringify(p))
  }
}

const OWN = 'http://localhost:3400'
/** A program that asked for access as programs do, was let in by the person, and proposes: the word it works with. */
async function agent(k) {
  const back = 'http://localhost:9/back', secret = randomBytes(32).toString('base64url')
  const c = await (await fetch(OWN + '/oauth/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ client_name: 'A test agent', redirect_uris: [back] }) })).json()
  const to = await fetch(OWN + '/oauth/authorize?' + new URLSearchParams({ client_id: c.client_id, redirect_uri: back, response_type: 'code', state: 's', code_challenge_method: 'S256', code_challenge: createHash('sha256').update(secret).digest('base64url') }), { redirect: 'manual' })
  const yes = await k.api('POST', '/connect/' + to.headers.get('location').split('/connect/')[1], { allow: true, scopes: ['read', 'propose'] }); must(yes.status < 300, 'the agent was not let in: ' + JSON.stringify(yes))
  const t = await (await fetch(OWN + '/oauth/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'authorization_code', client_id: c.client_id, redirect_uri: back, code: new URL(yes.body.to).searchParams.get('code'), code_verifier: secret }) })).json()
  must(t.access_token, 'the agent has no word: ' + JSON.stringify(t)); return t.access_token
}
/** A museum in which something has happened, all in this run's own database: a draft, a fault, two tasks, a proposal by an agent. */
let busy = false
async function worked(k) {
  await draft(k); if (busy) return; busy = true
  for (const [title, who, column] of [['Read the Hindi labels of the Craft Court', 'translator@example.org', 'work'], ['Photograph the indigo cloths again', 'owner@example.org', 'todo']]) must((await k.api('POST', A + '/tasks', { title, who, column })).status < 300, 'no task')
  const p = await k.api('POST', A + '/points', { room: 'gallery-a', verdict: 'wrong', kind: 'Light', words: 'The lamp over this cloth is too weak', mends: 'agent', place: [-4, 0, -8], look: null, hour: null, quality: null, picture: null }); must(p.status < 300, 'no fault: ' + JSON.stringify(p))
  const word = await agent(k), w = works[3], r = (await k.api('GET', A + '/records/artworks/' + w.id)).body
  const q = await fetch(OWN + '/sutradhar/api' + A + '/changes', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + word }, body: JSON.stringify({ edits: [{ type: 'artworks', id: w.id, path: 'title', value: w.title + ', resist-printed cotton', base: r.base }] }) })
  must(q.status < 300, 'the agent could not propose: ' + (await q.text()))
}

/** The museum's address becomes the stand-in's, for the pages that are opened from now on. */
const atDoor = (k) => k.page.evaluateOnNewDocument((door) => { const real = window.fetch; window.fetch = async (u, i) => { const r = await real(u, i); return String(u).endsWith('/museums/hand-block/manifest') && r.ok ? Response.json({ ...(await r.json()), address: door }) : r } }, DOOR)

/** Publish as a person does: when the museum warns, read it and press again. */
const publish = async (k) => {
  await k.go(M + '/publishing'); await k.click('Publish now', '#page button'); await k.wait(2500); await k.quiet()
  if ((await k.text()).includes('Press again to publish')) { console.log('     warned, pressed again'); await k.click('Publish now', '#page button'); await k.wait(2500); await k.quiet() }
}

/** A few people, so that the page is as it will be. */
async function roster(k) {
  await k.api('POST', '/people/add', { entries: [['asha@example.org', 'Asha Rao', 'editor'], ['guest@example.org', 'A guest', 'viewer', '2031-03-31'], ['rests@example.org', 'Somebody who rests', 'curator'], ['@school.example.org', '', 'viewer']].map(([pattern, name, role, ends]) => ({ pattern, name, role, ends, museum: '*' })) })
  await k.api('POST', '/people/suspend', { pattern: 'rests@example.org', on: true, note: 'Until the new contract is signed' })
}
/** The page a link in a letter opens; the link is another one each time. */
const SETS = { name: 'set-password', at: '/set-password', before: async (k) => {
  await k.go('/account'); await k.api('POST', '/people/add', { entries: [{ pattern: 'new.one@example.org', museum: 'hand-block', role: 'viewer' }] })
  const r = await k.api('POST', '/people/link', { pattern: 'new.one@example.org' }); must(r.body?.link, 'no link: ' + JSON.stringify(r.body)); SETS.at = '/set-password#' + r.body.link.split('#')[1]
}, act: async (k) => { await k.fill('New password', 'marble lantern river seven') }, test: async (k) => {
  await k.fill('New password', 'marble lantern river seven'); await k.click('Keep it and come in'); await k.wait(1500); await k.quiet(); must((await k.api('GET', '/me')).body.person?.email === 'new.one@example.org', 'they did not come in')
  await k.api('POST', '/auth/signout', {}); await k.go('/signin'); await k.fill('E-mail address', 'new.one@example.org'); await k.fill('Password', 'marble lantern river seven'); await k.click('Sign in', 'form button'); await k.wait(1500); await k.quiet()
  must((await k.api('GET', '/me')).body.person?.email === 'new.one@example.org', 'the password does not open')
}, after: async (k) => { await k.go('/signin'); await k.api('POST', '/auth/dev', { email: 'owner@example.org' }) } }
/** The second step, by somebody of its own, so that the owner of the other scenes is never asked for a code. */
const PHONE = { who: 'phone@example.org', codes: [] }
const codeNow = (key) => {
  const bits = [...key.replace(/ /g, '')].map((c) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5, '0')).join(''), n = Buffer.alloc(8)
  n.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)))
  const h = createHmac('sha1', Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)))).update(n).digest()
  return String((h.readUInt32BE(h[19] & 15) & 0x7fffffff) % 1e6).padStart(6, '0')
}
const toCode = async (k) => { await k.fill('Work on this computer', PHONE.who); await k.click('Sign in without a password', 'form button'); await k.wait(800); await k.quiet(); await k.has('One more step') }
export const scenes = [
  // what a maker reads before anything is recorded; what is kept is exactly what stood there
  { name: 'tell-before', at: '/tell', before: invited, act: async (k) => { await toTell(k); await k.has('Before you speak'); await k.has('Asha, at the museum') }, test: async (k) => {
    await toTell(k); await k.click('My words may be shown', 'label'); await k.click('My words may be read aloud', 'label'); await k.click('I agree'); await k.wait(700); await k.quiet(); await k.has('Tell us about this cloth')
    const c = (await k.api('GET', A + '/invites')).body.items[0].consent; must(c?.uses.join() === 'site,voice' && c.said.includes('☑ My words may be shown') && c.said.includes('☐ My words may be translated'), 'something else was kept: ' + JSON.stringify(c))
    await k.page.click('details > summary'); await k.wait(200); await k.has('☑ My words may be shown'); await k.page.screenshot({ path: k.out + '/tell-agreed-1440.png', fullPage: true })
    await k.click('Take everything back'); await k.click('Take everything back', '[role=group] button'); await k.wait(700); await k.quiet(); await k.has('Before you speak'); must(!(await k.api('GET', A + '/invites')).body.items[0].consent, 'the consent still stands')
    // shut again: nothing is asked, and nobody is led to another language
    await pageOpen(k, false); await toTell(k); await k.has('This page is closed just now'); must(!(await k.text()).includes('Before you speak'), 'a shut page asks for a consent')
  } },
  { name: 'tell', at: '/tell', before: async (k) => { await invited(k); await toTell(k); await agrees(k) }, act: async (k) => { await toTell(k); await k.has('Tell us about this cloth') } },
  { name: 'tell-check', at: '/tell', before: invited, act: speaks, test: async (k) => {
    await speaks(k); await k.page.setOfflineMode(true); await k.click('Send to the museum'); await k.wait(800); await k.has('There is no connection'); await k.page.setOfflineMode(false)
    await toTell(k); await k.has('Is this right?') // still there after a reload
    await k.click('Send to the museum'); await k.has('Thank you')
    const st = (await k.api('GET', A + '/stories')).body.items[0]; must(st?.state === 'sent', 'no story arrived')
    await k.api('PATCH', A + '/stories/' + st.id, { text: 'I print this cloth by hand.', state: 'shown' })
    await toTell(k); await k.has('I print this cloth by hand.'); await k.page.screenshot({ path: k.out + '/tell-answer-1440.png', fullPage: true })
    await k.click('Yes'); await k.wait(800); must((await k.api('GET', A + '/stories')).body.items.find((x) => x.id === st.id).state === 'yes', 'the yes did not arrive')
    // the link has ended, and what was told can still be taken back
    await k.api('DELETE', A + '/invites/' + st.invite); await toTell(k); await k.has('This link has ended'); await k.has('You can still take back what you told'); await k.page.screenshot({ path: k.out + '/tell-ended-1440.png', fullPage: true })
    await k.click('Take it back'); await k.click('Take it back', '[role=group] button'); await k.wait(700); await k.quiet(); must(!(await k.api('GET', A + '/stories')).body.items.some((x) => x.id === st.id), 'the story is still there')
  } },
  { name: 'tell-no-link', at: '/tell' },
  { name: 'stories', at: M + '/stories' },
  // an owner reads all of the page's words, and only then it opens
  { name: 'stories-words', museum: 'hand-block', at: M + '/stories', before: (k) => pageOpen(k, false, 'hi'), act: async (k) => { await k.click('Read the words in Hindi'); await k.has('बोलने से पहले') }, test: async (k) => {
    await k.click('Ask a maker'); await k.choose('Language', 'Hindi'); await k.has('An owner has not allowed the words of the maker’s page in Hindi yet'); await k.choose('Language', 'Tamil').then(() => k.has('There is no page in Tamil yet'), () => {}); await k.page.screenshot({ path: k.out + '/stories-ask-shut-1440.png' }); await k.page.keyboard.press('Escape'); await k.wait(300)
    await fresh(k); await k.click('Read the words in Hindi'); await k.click('These words may be used'); await k.wait(700); await k.quiet(); must((await k.api('GET', A + '/tell-words')).body.items.find((x) => x.lang === 'hi').allowed?.by === 'owner@example.org', 'the page is still shut')
    await k.click('Ask a maker'); await k.choose('Language', 'Hindi'); await k.has('Whom the maker can ask'); await k.page.screenshot({ path: k.out + '/stories-ask-1440.png' })
  } },
  // told in person, from the asking to the draft, without any link
  { name: 'stories-person', museum: 'hand-block', at: M + '/stories', act: async (k) => { await k.click('Ask a maker'); await k.wait(200); await k.click('In person', 'dialog label') }, test: async (k) => {
    await clear(k); await k.click('Ask a maker'); await k.fill('About', 'the blue border'); await k.fill('Who is asked', 'Somebody at the table'); await k.choose('Language', 'English'); await k.click('In person', 'dialog label'); await k.click('Go on'); await k.wait(600); await k.quiet()
    await k.has('What Somebody at the table allows'); await k.click('Shown on the website', 'dialog label'); await k.fill('What they said, when', 'Yes, on Friday, at the table'); await k.page.screenshot({ path: k.out + '/stories-consent-1440.png' }); await k.click('Write it down', 'dialog button'); await k.wait(600); await k.quiet()
    await k.fill('In words', 'The blue border comes last, when the river is low and the cloth is dry.'); await k.page.screenshot({ path: k.out + '/stories-told-1440.png' }); await k.click('Keep the story', 'dialog button'); await k.wait(800); await k.quiet()
    await k.click('the blue border', 'summary'); await k.wait(300); await k.page.screenshot({ path: k.out + '/stories-open-1440.png', fullPage: true })
    await k.click('Note the answer'); await k.click('The maker said yes', 'dialog label'); await k.fill('What they said, when', 'Yes, read aloud to them'); await k.page.screenshot({ path: k.out + '/stories-answer-1440.png' }); await k.click('Write it down', 'dialog button'); await k.wait(800); await k.quiet()
    await k.click('Put it into a work'); await k.fill('Work', LAST.title); await k.wait(700); await k.click(LAST.title, '[role=option]'); await k.wait(500); await k.choose('Where', 'Context'); await k.page.screenshot({ path: k.out + '/stories-put-1440.png' }); await k.click('Put them there', 'dialog button'); await k.wait(900); await k.quiet()
    const l = (await k.api('GET', A + '/changes?state=draft')).body.items; must(l.length === 1 && l[0].path === 'context' && l[0].after.startsWith('The blue border comes last'), 'the words are not in the draft: ' + JSON.stringify(l.map((c) => [c.item, c.path])))
    await k.click('Take back for the maker', '.btn'); await k.wait(200); await k.page.screenshot({ path: k.out + '/stories-back-1440.png' }); await k.click('Take it back and off the site'); await k.wait(900); await k.quiet()
    must(!(await k.api('GET', A + '/changes?state=draft')).body.items.length, 'the draft still has the words')
  } },
  // on the site already, and taken back: first on Today, one press, and the site is empty there
  { name: 'takeoff', museum: 'hand-block', at: M + '/today', before: standing, act: async (k) => { await k.has('Words that a maker took back are still on the site'); await k.has(LAST.title) }, test: async (k) => {
    await k.go('/'); await k.quiet(); await k.has('A maker took a story back. The site still needs somebody.'); await k.page.screenshot({ path: k.out + '/takeoff-museums-1440.png' })
    await k.go(M + '/today'); await fresh(k); await k.click('Take it off the site now'); await k.wait(4000); await k.quiet()
    must((await inContext(k)) !== WORDS, 'the words are still there'); must(!(await k.text()).includes('are still on the site'), 'Today still asks for it'); await k.page.screenshot({ path: k.out + '/takeoff-done-1440.png' })
    must(!(await k.api('GET', A + '/stories/off')).body.items.some((x) => x.places.length), 'the server still knows a place')
    // an older version says to everybody only that a story stood here, and cannot be put back
    await k.go(M + '/edit/artworks/' + LAST.id); await k.click('Earlier versions'); await k.wait(500); const said = await k.text(); must(said.includes('A story stood here') && !said.includes(WORDS), 'the words stand in an earlier version'); const with1 = await k.page.evaluate(() => [...document.querySelectorAll('dialog li')].filter((l) => l.textContent.includes('Put back')).length); must(with1 < (await k.page.evaluate(() => document.querySelectorAll('dialog li').length)) - 1, 'a version with the note can be put back'); await k.page.screenshot({ path: k.out + '/takeoff-history-1440.png' })
  } },
  // a museum that can only be looked at: the task stays until a person has looked at the site (played: no test has such a museum)
  { name: 'takeoff-confirm', museum: 'hand-block', at: M + '/stories', before: (k) => k.play(() => {
    const real = window.fetch, look = (state, at, said = null) => ({ at, state, found: state === 'found' ? [{ url: 'https://museum.example.org/api/content?exhibition=ajrakh', path: 'artworks[0].context' }] : [], said }); window.asked = []
    let items = [{ story: 's1', title: 'the cloth at the river', at: '2026-12-25T05:00:00.000Z', by: null, places: [], stood: [{ type: 'artworks', id: 'feature-11', exhibition: null, path: 'context', label: 'Context', title: 'Textile' }], drops: [], maybe: [], confirm: true, look: look('found', '2026-12-25T05:01:00.000Z') }, { story: 's2', title: 'the blue border', at: '2026-12-25T05:00:00.000Z', by: 'asha@example.org', places: [], stood: [{ type: 'artworks', id: 'hero-01', exhibition: null, path: 'context', label: 'Context', title: 'Mihrab Arches' }, { type: 'artworks', id: 'hero-01', exhibition: null, path: 'i18n.hi.context', label: 'Context, Hindi', title: 'Mihrab Arches' }], drops: [], maybe: [], confirm: true, look: null }]
    const say = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'content-type': 'application/json' } })
    window.fetch = async (...a) => {
      const m = /\/stories\/(?:(off)|(s\d)\/(look|confirm))$/.exec(String(a[0]?.url ?? a[0])); if (!m) return real(...a)
      if (m[1]) return say({ items })
      window.asked.push(m[2] + ' ' + m[3] + ' ' + a[1]?.method + (a[1]?.body ? ' with a body' : ''))
      if (m[3] === 'confirm') { items = items.filter((x) => x.story !== m[2]); return say({ ok: true }) }
      const l = m[2] === 's1' ? look('gone', '2026-12-25T05:03:00.000Z') : look('unread', '2026-12-25T05:03:00.000Z', 'Not everything could be read there: “Textile”. Please look yourself.')
      items = items.map((x) => (x.story === m[2] ? { ...x, look: l } : x)); return say(l)
    }
  }), act: async (k) => { await k.has('Look whether the words of a maker are gone'); await k.has('still found them on the site'); await k.has('has not looked at the site itself yet'); await k.has('They stood here:'); await k.has('Textile, Context') }, test: async (k) => {
    must(!(await k.text()).includes('Take it off the site now'), 'it asks to take off what is off')
    // while Sutradhar still finds them it asks once more, and closing the question confirms nothing
    await k.click('I have looked, the words are gone'); await k.has('Are the words really gone?'); await k.page.screenshot({ path: k.out + '/takeoff-confirm-sure-1440.png' }); await k.page.keyboard.press('Escape'); await k.wait(200)
    must(!(await k.page.evaluate(() => window.asked.length)), 'it was confirmed without an answer')
    await k.click('Let Sutradhar look now'); await k.wait(400); await k.has('did not find them on the site any more')
    await k.page.evaluate(() => [...document.querySelectorAll('.urgent button')].filter((b) => b.textContent === 'Let Sutradhar look now')[1].click()); await k.wait(400); await k.has('Not everything could be read there'); await k.page.screenshot({ path: k.out + '/takeoff-confirm-looked-1440.png' })
    // Sutradhar found nothing more: one press. It could not read all: it asks first
    await k.click('I have looked, the words are gone'); await k.wait(400); await k.click('I have looked, the words are gone'); await k.has('only your own look counts'); await k.click('They are gone', 'dialog button'); await k.wait(400)
    must((await k.page.evaluate(() => window.asked.join())) === 's1 look POST,s2 look POST,s1 confirm POST,s2 confirm POST', 'asked: ' + (await k.page.evaluate(() => window.asked.join()))); must(!(await k.text()).includes('Look whether the words'), 'the task stays')
    // and while Sutradhar still finds them, a person's own look decides
    await k.go(M + '/stories'); await k.click('I have looked, the words are gone'); await k.has('Sutradhar still found them'); await k.click('They are gone', 'dialog button'); await k.wait(400); must((await k.page.evaluate(() => window.asked.join())) === 's1 confirm POST', 'it was not confirmed')
  } },
  { name: 'signin', at: '/signin' },
  // turned away with an address that is on no list, and asking for access
  { name: 'signin-refused', at: '/signin', before: async (k) => {
    await k.go('/signin'); const r = await k.api('POST', '/auth/dev', { email: 'asks@example.org' }); must(r.status === 403 && r.body.ask, 'it was let in: ' + JSON.stringify(r.body))
    await k.page.evaluate((v) => sessionStorage.setItem('sutradhar.refused', v), JSON.stringify({ address: r.body.address, ask: r.body.ask }))
  }, test: async (k) => { await k.fill('Who are you', 'I photograph the cloths of the hand block museum'); await k.click('Ask for access'); await k.has('Your request was sent'); await k.page.screenshot({ path: k.out + '/signin-asked-1440.png' }) }, after: async (k) => { await k.page.evaluate(() => sessionStorage.removeItem('sutradhar.refused')) } },
  // a machine for tests never sends a letter, and its page says so (forgot-no-mail); here it is told that letters go out
  { name: 'forgot-no-mail', at: '/forgot' },
  { name: 'forgot', at: '/forgot', before: async (k) => { k.mail = await k.page.evaluateOnNewDocument(() => { const real = window.fetch; window.fetch = async (u, i) => { const r = await real(u, i); return String(u).endsWith('/auth/options') ? Response.json({ ...(await r.json()), mail: true }) : r } }) }, after: (k) => k.page.removeScriptToEvaluateOnNewDocument(k.mail.identifier), test: async (k) => { await k.fill('E-mail address', 'nobody@example.org'); await k.click('Send the link'); await k.has('a letter is on its way'); await k.page.screenshot({ path: k.out + '/forgot-sent-1440.png' }) } },
  { name: 'set-password-over', at: '/set-password' },
  SETS,
  // through the museum's own site: its own museum opens, its name is in the header, the list stays one press away
  { name: 'door', at: DOOR + '/sutradhar', test: async (k) => {
    await k.wait(1500); must(k.page.url() === DOOR + '/sutradhar' + M + '/today', 'it did not open the museum: ' + k.page.url()); await k.has('Back to the museum')
    await k.click('Museum: ', '.head-bar button'); await k.click('All museums'); await k.wait(800); await k.has('4 of 4.'); must(k.page.url().startsWith(DOOR), 'another door: ' + k.page.url())
    if (!k.base.startsWith(DOOR)) { await k.go('/?all=1'); must(!(await k.text()).includes('Back to the museum'), 'a door on the own address') }
  } },
  { name: 'museums', at: '/?all=1', before: async (k) => { await worked(k); await k.go('/?all=1'); await k.click('Hand Block Printing', '.pick button') }, test: async (k) => {
    const FOUR = ['The Great Bell', 'The Carved Mountain', 'Clay Traditions', 'Hand Block Printing'], shown = async () => (await k.page.$$eval('.pick button .t', (l) => l.map((e) => e.textContent))).filter((t) => FOUR.includes(t)).join(), is = async (l, what) => { const s = await shown(); must(s === l.join(), what + ': ' + s) }
    await is(FOUR, 'not the newest first'); await k.fill('Find a museum', 'zzz'); await k.wait(400); await k.has('0 of'); await k.click('As usual', '.filters button'); await is(FOUR, 'not as usual again')
    await k.choose('Sort', 'Name, A to Z'); await is([FOUR[2], FOUR[3], FOUR[1], FOUR[0]], 'not by name'); must(/[?&]sort=name/.test(k.page.url()) && k.page.url().includes('all=1'), 'not in the address: ' + k.page.url())
    await k.choose('Craft', 'Metal'); await is([FOUR[0]], 'not one craft'); await k.wait(400); must((await k.api('GET', '/me')).body.prefs.lists.museums === 'craft=Metal&sort=name', 'it was not kept')
    await k.go('/?all=1'); await is([FOUR[0]], 'not as it was left'); must(k.page.url().includes('craft=Metal'), 'what is shown does not stand in the address: ' + k.page.url())
    await k.go('/?all=1'); await k.page.evaluate(() => document.querySelector('.filters .pillmain').click()); await k.page.waitForSelector('.float [role=option]'); await k.page.screenshot({ path: k.out + '/museums-sort-1440.png' }); await k.page.keyboard.press('Escape')
    await k.go('/?all=1&sort=name&down=1'); await is([FOUR[0], FOUR[1], FOUR[3], FOUR[2]], 'a link does not show what it says')
    await k.choose('Sort', 'Own order'); await k.click('Clay Traditions', '.pick button'); await k.click('Up', '#page button'); await k.wait(1200); await is([FOUR[0], FOUR[2], FOUR[1], FOUR[3]], 'not one place up'); await k.page.screenshot({ path: k.out + '/museums-own-1440.png' })
    await k.click('As usual', '.filters button'); await k.wait(400); await is(FOUR, 'the usual order is not the usual one'); must(!k.page.url().includes('sort') && !(await k.api('GET', '/me')).body.prefs.lists.museums, 'one press did not take it back')
  }, after: async (k) => { await k.api('PATCH', '/me', { prefs: { lists: { museums: '' } } }); for (const m of ['stone', 'clay', 'hand-block', 'metal']) await k.api('PATCH', '/museums/' + m, { place: null }) } },
  { name: 'museums-sorted', at: '/?all=1&sort=changed&down=1&state=live' },
  { name: 'search', at: '/?all=1', act: async ({ page, wait }) => { await page.keyboard.down('Control'); await page.keyboard.press('k'); await page.keyboard.up('Control'); await wait(400) } },
  { name: 'account', at: '/account', test: async (k) => {
    await k.click('Larger text', 'label')
    must((await k.api('GET', '/me')).body.prefs.largerText === true, 'larger text was not kept')
    await k.click('Larger text', 'label')
  } },
  { name: 'account-password', at: '/account', act: async (k) => { await k.click('Choose a password', 'button').catch(() => k.click('Change password', 'button')); await k.fill('New password', 'marble lantern river seven')
    const free = await k.page.evaluate(() => document.activeElement.getBoundingClientRect().top - document.querySelector('.head-bar').getBoundingClientRect().bottom); must(free >= 0, 'the field one writes in lies under the bar at the top: ' + free) } },
  { name: 'account-second', at: '/account', before: async (k) => {
    await k.go('/account'); await k.api('POST', '/people/add', { entries: [{ pattern: PHONE.who, museum: 'hand-block', role: 'viewer' }] })
    must((await k.api('POST', '/auth/dev', { email: PHONE.who })).status === 200, 'they cannot sign in')
  }, act: async (k) => { await k.click('Add a second step', 'button'); await k.wait(500); await k.has('Or write this key') }, test: async (k) => {
    await k.click('Add a second step', 'button'); await k.wait(500)
    const key = await k.page.evaluate(() => [...document.querySelectorAll('label')].find((l) => l.textContent.startsWith('Or write this key')).control.value)
    await k.fill('Code from the app', codeNow(key)); await k.click('Turn it on', 'button'); await k.wait(800); await k.quiet(); await k.has('Keep these ten recovery codes now')
    PHONE.codes = await k.page.evaluate(() => [...document.querySelectorAll('.codes li')].map((e) => e.textContent)); must(PHONE.codes.length === 10, 'not ten codes')
    await k.page.screenshot({ path: k.out + '/account-second-codes-1440.png', fullPage: true })
    await k.click('I have kept them', 'button'); await k.has('10 of 10 recovery codes are left')
  } },
  // one's own keys: the three that people know first, a key refused and taken, the limit asked for at once, the focus never lost
  { name: 'own-keys', at: '/account', before: (k) => k.play(MY_KEYS), act: async (k) => k.has('Anthropic (Claude)'), test: async (k) => {
    const on = () => k.page.evaluate(() => { const e = document.activeElement; return e.getAttribute('aria-label') ?? (e.tagName === 'INPUT' ? 'the field' : e.tagName) })
    const field = () => k.page.evaluate(() => document.querySelector('dialog input').value)
    const names = await k.page.evaluate(() => [...document.querySelectorAll('#own-keys h3')].map((e) => e.textContent)); must(names.join() === 'Anthropic (Claude),OpenAI (ChatGPT),Google (Gemini),ElevenLabs,Sarvam', 'not in this order: ' + names)
    for (const w of ['Only you see these keys', 'nothing is charged to the museum instead', 'It works for the museum’s own agent, translation and describing pictures.', 'a ChatGPT subscription alone is not one', 'are sent to OpenAI']) await k.has(w)
    await k.click('Add a key of OpenAI'); must((await on()) === 'the field' && (await k.page.evaluate(() => document.activeElement.type)) === 'password', 'the focus is not in the field for the key')
    await k.fill('Key', 'not-a-key'); await k.click('Try it and keep it', 'dialog button'); await k.wait(400); await k.has('does not look like a key')
    must((await field()) === '' && (await on()) === 'the field', 'the refused key is still there, or the focus is lost')
    await k.fill('Key', 'invented-for-this-test-wxyz'); await k.click('Try it and keep it', 'dialog button'); await k.wait(500)
    await k.has('At most in a month'); await k.has('Until it is set, nothing is done with them'); await k.page.screenshot({ path: k.out + '/own-keys-limit-1440.png' })
    await k.fill('Rupees', '500'); await k.click('Save', 'dialog button'); await k.wait(500)
    must((await on()) === 'Change the key of OpenAI (ChatGPT)', 'after the limit the focus is on ' + (await on())); await k.has('of ₹500 this month'); await k.has('Your key ends in wxyz')
    const left = await k.page.evaluate(() => document.documentElement.outerHTML + location.href + JSON.stringify(localStorage) + JSON.stringify(sessionStorage)); must(!left.includes('invented-for-this-test'), 'the key is still somewhere in the page')
    for (const [w, h] of [[1440, 900], [768, 1024], [390, 844]]) { await k.page.setViewport({ width: w, height: h }); await k.wait(300); await k.page.screenshot({ path: `${k.out}/own-keys-with-one-${w}.png`, fullPage: true }) }
    await k.page.setViewport({ width: 1440, height: 900 }); await k.wait(300)
    await k.click('Take the key of OpenAI'); await k.has('What you start is then paid with the museum’s key'); await k.click('Take it away', 'dialog .foot button'); await k.wait(500)
    must((await on()) === 'Add a key of OpenAI (ChatGPT)', 'after taking it away the focus is on ' + (await on())); await k.has('No key of yours yet')
  } },
  { name: 'own-keys-dark', at: '/account', before: (k) => k.play(MY_KEYS), act: dark },
  { name: 'own-keys-add', at: '/account', before: (k) => k.play(MY_KEYS), act: async (k) => { await k.click('Add a key of Google'); await k.has('a Google AI subscription for Gemini alone is not one') } },
  { name: 'signin-second', at: '/signin', act: toCode, test: async (k) => {
    await toCode(k); await k.click('Use a recovery code', 'button'); await k.fill('Recovery code', PHONE.codes[0]); await k.click('Come in', 'button'); await k.wait(1500); await k.quiet()
    must((await k.api('GET', '/me')).body.person?.email === PHONE.who, 'the recovery code does not open')
    must((await k.api('POST', '/me/second/off', { code: PHONE.codes[1] })).status === 200, 'it cannot be turned off')
  }, after: async (k) => { await k.go('/signin'); await k.api('POST', '/auth/dev', { email: 'owner@example.org' }) } },
  { name: 'people', route: '/people', at: M + '/people', before: roster, test: async (k) => {
    await k.click('Add people', '#page button'); await k.fill('Addresses', 'New Person <new.person@example.org>'); await k.click('Check the list'); await k.has('Will be added'); await k.click('Add 1', 'dialog button'); await k.has('1 person was added')
    must((await k.api('GET', '/people')).body.people.some((p) => p.pattern === 'new.person@example.org' && p.name === 'New Person'), 'the person was not kept')
    await k.click('Let them in: asks@example.org'); await k.click('Hand Block Printing', 'dialog label')
    await k.fill('Until, for a guest', 'sometime'); await k.click('Let them in', 'dialog button'); await k.wait(700); must((await k.api('GET', '/people')).body.people.find((p) => p.pattern === 'asks@example.org')?.state === 'waiting', 'they were let in with a last day that cannot be read')
    await k.fill('Until, for a guest', ''); await k.click('Let them in', 'dialog button'); await k.has('asks@example.org can come in now')
  } },
  { name: 'people-one', route: '/people', at: M + '/people', act: async (k) => { await k.click('Asha Rao', '.roster button') }, test: async (k) => {
    await k.click('Asha Rao', '.roster button'); await k.choose('Hand Block Printing', 'Editor'); await k.has('The role was changed')
    await k.fill('A note for the other owners', 'a guest'); await k.fill('Access until', 'sometime'); await k.click('Save', '.onperson button'); await k.wait(700)
    must((await k.api('GET', '/people')).body.people.find((p) => p.pattern === 'asha@example.org')?.note === '', 'it was saved with a last day that cannot be read')
    await k.fill('Access until', '31 Mar 2031'); await k.click('Save', '.onperson button'); await k.has('Saved.')
    must(String((await k.api('GET', '/people')).body.people.find((p) => p.pattern === 'asha@example.org')?.ends).startsWith('2031-03-31'), 'the last day was not kept')
    await k.click('Suspend', '.onperson button'); await k.click('Suspend', 'dialog button.main'); await k.has('is suspended'); await k.click('Bring them back', '.onperson button'); await k.has('can come in again')
  } },
  { name: 'people-add', route: '/people', at: M + '/people', act: async (k) => { await k.click('Add people', '#page button'); await k.fill('Addresses', 'one@example.org\nasha@example.org\n@gmail.com\nnonsense'); await k.click('Check the list') }, test: async (k) => {
    const listed = () => k.page.evaluate(() => !!document.querySelector('dialog .verdicts'))
    await k.click('Add people', '#page button'); await k.fill('Addresses', 'until@example.org')
    for (const day of ['sometime', '1 Jan 2020']) { await k.fill('Until, for guests', day); await k.click('Check the list'); await k.wait(700); must(!(await listed()), `with "${day}" as the last day the list went out, without an end`) }
    await k.fill('Until, for guests', '31 Mar 2031'); await k.click('Check the list'); await k.wait(700); await k.has('Will be added'); await k.click('Add 1', 'dialog button'); await k.has('1 person was added')
    must(String((await k.api('GET', '/people')).body.people.find((p) => p.pattern === 'until@example.org')?.ends).startsWith('2031-03-31'), 'the last day was not kept')
  } },
  { name: 'today', museum: 'hand-block', at: M + '/today', fold: true, before: async (k) => { await clear(k); await draft(k) }, test: async (k) => { await k.has('Go on where you were'); await k.click(ONE.title, '.today-cols a'); await k.wait(800); must(k.page.url().includes('open=') && (await k.page.$('.sidepanel h3')), 'the work did not open beside the list') } },
  { name: 'today-dark', museum: 'hand-block', at: M + '/today', fold: true, act: dark },
  { name: 'content', museum: 'hand-block', at: M + '/content?type=artworks', fold: true, before: async (k) => { await see(k, 'pictures'); await clear(k) }, test: async (k) => {
    await k.has(ONE.title); await k.page.type('.find input', TWO.title); await k.wait(400); await k.quiet(); await k.has(TWO.title); must(!(await k.text()).includes(ONE.title), 'the search does not narrow the list')
    must(await k.page.evaluate(() => [...document.querySelectorAll('.shot img')].some((i) => i.complete && i.naturalWidth > 0)), 'no picture in the list')
  } },
  { name: 'content-chosen', museum: 'hand-block', at: M + '/content?type=artworks', fold: true, before: clear, act: async (k) => { await k.click('Table'); await k.page.click('thead input[type=checkbox]'); await k.quiet() } },
  { name: 'content-dark', museum: 'hand-block', at: M + '/content?type=artworks', fold: true, before: async (k) => see(k, 'pictures'), act: dark },
  { name: 'content-table', museum: 'hand-block', at: M + '/content?type=artworks', fold: true, act: async (k) => k.click('Table') },
  { name: 'content-plan', museum: 'hand-block', at: M + '/content?type=artworks', fold: true, act: async (k) => k.click('Plan') },
  // a press opens the work beside the list; it is changed there, the tray says so, and takes it back
  { name: 'content-open', museum: 'hand-block', at: M + '/content?open=%2F' + ONE.id, fold: true, before: async (k) => { await see(k, 'pictures'); await clear(k); await draft(k) }, test: async (k) => {
    await clear(k); await k.go(M + '/content?type=artworks'); await k.page.click('.work .cover'); await k.wait(600); must(await k.page.$('.sidepanel h3'), 'nothing opened beside the list')
    await k.fill('Title', 'Typed beside the list'); await k.wait(2500); await k.quiet(); await k.has('Saved'); await k.has('1 change')
    await k.page.click('.tray-face'); await k.page.screenshot({ path: k.out + '/content-open-see-1440.png' })
    await k.click('Undo the last change'); await k.wait(1500); await k.quiet(); must((await k.api('GET', A + '/changes?state=draft')).body.items.length === 0, 'the change was not taken back')
    await k.page.focus('.sidepanel h2'); await k.page.keyboard.press('ArrowDown'); await k.wait(600); must(!decodeURIComponent(k.page.url()).endsWith('/' + ONE.id), 'the arrow does not go to the next')
    await k.page.keyboard.press('Escape'); await k.wait(300); must(!(await k.page.$('.sidepanel')), 'Escape does not close it')
  } },
  { name: 'content-open-dark', museum: 'hand-block', at: M + '/content?open=%2F' + ONE.id, fold: true, before: async (k) => { await clear(k); await draft(k) }, act: dark, test: clear },
  { name: 'content-tray', museum: 'hand-block', at: M + '/content?type=artworks', fold: true, before: async (k) => { await see(k, 'pictures'); await clear(k); await draft(k) }, act: async (k) => { await k.page.click('.tray-face'); await k.click('Check', '.tray button') } },
  { name: 'content-tray-dark', museum: 'hand-block', at: M + '/content?type=artworks', fold: true, before: async (k) => { await see(k, 'pictures'); await clear(k); await draft(k) }, act: async (k) => { await dark(k); await k.page.click('.tray-face') } },
  { name: 'content-agent', museum: 'hand-block', at: M + '/content?open=%2F' + ONE.id, fold: true, act: async (k, w) => (w > 480 ? k.click('Agent', '.head-bar button') : k.click('Ask the agent', '.sheet button')) },
  { name: 'content-new', museum: 'hand-block', at: M + '/content?type=artworks', act: async ({ click }) => click('New ', 'button.new') },
  { name: 'editor', museum: 'hand-block', at: M + '/edit/artworks/' + ONE.id, before: clear, test: async (k) => {
    await k.fill('Title', 'Typed in the editor'); await k.wait(2500)
    const r = (await k.api('GET', `${A}/records/artworks/${ONE.id}`)).body
    must(r.draft.title === 'Typed in the editor' && r.published.title !== r.draft.title, 'what was typed is not in the draft')
    await k.page.reload(); await k.quiet(); await k.has('Typed in the editor')
  } },
  // the list of changes opens over the page, the picture keeps its size; what the check said stands on Publishing too
  { name: 'editor-tray', museum: 'hand-block', at: M + '/edit/artworks/' + ONE.id, before: async (k) => { await clear(k); await draft(k) }, test: async (k) => {
    const tall = () => k.page.$eval('.stage .view', (e) => Math.round(e.getBoundingClientRect().height)), was = await tall()
    await k.page.click('.tray-face'); await k.wait(400); await k.page.screenshot({ path: k.out + '/editor-tray-open-1440.png' })
    const now = await tall(), box = await k.page.$eval('.tray-list', (e) => { const r = e.getBoundingClientRect(); return [r.top, r.height] }); must(was > 200 && now === was && box[0] >= 0 && box[1] > 40, 'the picture was ' + was + ' high, is ' + now + ', the list ' + box)
    await k.click('Check', '.tray button'); await k.wait(1500); await k.quiet(); must(await tall() === was, 'the check makes the picture smaller')
    await k.page.click('.tray-bar a.btn'); await k.page.waitForFunction(() => location.pathname.endsWith('/publishing')); await k.wait(800); await k.quiet()
    must(!(await k.text()).includes('Not checked yet'), 'what was checked in the tray is not checked on Publishing'); await k.page.screenshot({ path: k.out + '/publishing-carried-1440.png' }); await clear(k)
  } },
  { name: 'editor-place', museum: 'hand-block', at: M + '/edit/artworks/' + ONE.id, act: async ({ click }) => click('Place', '[role=tab]') },
  { name: 'editor-museum', museum: 'hand-block', at: M + '/edit/artworks/' + ONE.id, before: async (k) => { k.held = await atDoor(k) }, after: async (k) => { await k.page.removeScriptToEvaluateOnNewDocument(k.held.identifier); k.held = null }, act: async ({ click }) => click('In the museum'), test: async (k) => {
    await k.click('In the museum'); await k.wait(800); const f = () => k.page.frames().find((x) => x.url().startsWith(DOOR) && x.parentFrame())
    must(f() && f().url().includes('#artwork=' + ONE.id) && (await f().evaluate(() => document.body.innerText)).includes('with drafts'), 'the work is not shown in its museum with the drafts: ' + k.page.frames().map((x) => x.url()).join(' '))
    await k.click('Show what visitors see now', 'label'); await k.wait(800); must(!f().url().includes('preview='), 'the drafts are shown as what visitors see')
  } },
  { name: 'publishing', museum: 'hand-block', at: M + '/publishing', before: async (k) => { await clear(k); await draft(k) }, act: async ({ click }) => click('Check', '#page button') },
  // an old sign-in: the page asks for a new one, then publishes what was chosen, under the name that was written. The first refusal is the test's own
  { name: 'publishing-again', museum: 'hand-block', at: M + '/publishing', test: async (k) => {
    await clear(k); await draft(k, ONE.title + ', again'); await k.go(M + '/publishing')
    await k.page.evaluate(() => { const real = window.fetch; let told = false; window.fetch = (u, i) => { if (told || !String(u).endsWith('/publish') || i?.method !== 'POST') return real(u, i); told = true; return Promise.resolve(Response.json({ error: 'sign_in_again', message: 'Sign in again.' }, { status: 401 })) } })
    await k.fill('What it is called', 'After a new sign-in'); await k.click('Publish now', '#page button'); await k.wait(1500); await k.quiet()
    if ((await k.text()).includes('Press again to publish')) { await k.click('Publish now', '#page button'); await k.wait(1500); await k.quiet() }
    await k.has('Sign in once more'); await k.page.screenshot({ path: k.out + '/publishing-again-open-1440.png' })
    await k.fill('Work on this computer', 'owner@example.org'); await k.click('Sign in without a password', 'dialog button'); await k.wait(2000); await k.quiet()
    const b = (await k.api('GET', A + '/batches')).body.items[0]; must(b?.note === 'After a new sign-in', 'it was not published under its name: ' + JSON.stringify(b).slice(0, 300))
  } },
  // a day that cannot be read must never go out as the day before it
  { name: 'publishing-later', museum: 'hand-block', at: M + '/publishing', before: async (k) => { await clear(k); await draft(k) }, act: async (k) => { await k.click('Later', '#page button') }, test: async (k) => {
    const sent = []; k.page.on('request', (r) => { if (r.method() === 'POST' && r.url().endsWith('/publish')) sent.push(r.url()) })
    await k.click('Later', '#page button'); await k.fill('On show from', 'sometime'); await k.click('Publish then', '#page button'); await k.wait(1500); await k.quiet()
    if ((await k.text()).includes('Press again to publish')) { await k.click('Publish then', '#page button'); await k.wait(1500); await k.quiet() }
    await k.has('The day or the hour cannot be read'); must(!sent.length, 'it was sent all the same'); await clear(k)
  } },
  { name: 'publishing-empty', museum: 'hand-block', at: M + '/publishing', before: clear, test: async (k) => { await k.click('To Content'); await k.wait(800); must(k.page.url().includes(M + '/content'), 'To Content leads elsewhere: ' + k.page.url()) } },
  { name: 'languages', museum: 'hand-block', at: M + '/languages', before: clear, test: async (k) => {
    await k.fill('Title, Hindi', 'नमूना कपड़ा'); await k.wait(2500)
    must((await k.api('GET', `${A}/records/artworks/${ONE.id}`)).body.draft.i18n?.hi?.title === 'नमूना कपड़ा', 'the Hindi title is not in the draft')
  } },
  { name: 'everything', museum: 'hand-block', route: A + '/controls', at: M + '/everything' },
  { name: 'everything-dark', museum: 'hand-block', route: A + '/controls', at: M + '/everything?area=home', act: dark },
  { name: 'everything-list', museum: 'hand-block', route: A + '/controls', at: M + '/everything?show=all&beside=clay' },
  { name: 'everything-fixed', museum: 'hand-block', route: A + '/controls', at: M + '/everything?show=not&id=walking.speed', fold: true },
  // a value is changed where all of them stand, waits as a draft on its record, and is taken back
  { name: 'everything-open', museum: 'hand-block', route: A + '/controls', at: M + '/everything?q=introduction&id=introduction.title&beside=clay', fold: true, before: clear, test: async (k) => {
    const waits = async () => (await k.api('GET', A + '/changes?state=draft')).body.items
    await k.page.waitForSelector('.sidepanel h3'); const box = '.sidepanel input[type=text], .sidepanel textarea'
    await k.page.click(box, { count: 3 }); await k.page.keyboard.type('Typed among everything'); await k.wait(2500); await k.quiet()
    const l = await waits(); must(l.length === 1 && l[0].type === 'introduction' && l[0].path === 'title' && l[0].after === 'Typed among everything', 'the value is not in the draft: ' + JSON.stringify(l)); await k.has('In your draft')
    await k.page.screenshot({ path: k.out + '/everything-open-draft-1440.png' })
    await k.click('Use it here', '.sidepanel button'); await k.wait(2500); await k.quiet(); must((await waits())[0]?.after === 'Clay Traditions', 'the value of the other museum was not taken')
    await clear(k)
  } },
  // the proposal of the sample agent, as its person opens it from the conversation
  { name: 'decide', museum: 'hand-block', route: A + '/changes', at: '/', before: worked, act: async (k) => { const l = (await k.api('GET', A + '/changes?state=proposed')).body.items; must(l.length, 'no proposal among the samples'); await k.go('/decide/hand-block?ids=' + l[0].id); await k.quiet(); await k.has('Take 1 proposal') } },
  // a number is changed in its line; a field of every work leads to the table of the works with this column in it
  { name: 'everything-line', museum: 'hand-block', route: A + '/controls', at: M + '/everything?area=home', before: clear, test: async (k) => {
    // more lines than a page is told at once: the headings stand folded, and a press opens one
    const under = async (head) => { await k.go(M + '/everything?area=home'); await k.quiet(); await k.page.evaluate((head) => document.querySelector(`section[aria-label="${head}"] .vhead[aria-expanded=false]`)?.click(), head); await k.wait(400) }
    must(!(await k.text()).includes('In general'), 'lines without a heading of their own'); await under('How to visit'); await k.has('Plan your visit'); await k.page.screenshot({ path: k.out + '/everything-line-section-1440.png', fullPage: true })
    await under('Exhibition'); await k.page.screenshot({ path: k.out + '/everything-line-unfolded-1440.png', fullPage: true }); await k.fill('Order in lists', '3'); await k.wait(2500); await k.quiet()
    const l = (await k.api('GET', A + '/changes?state=draft')).body.items; must(l.length === 1 && l[0].type === 'exhibitions' && l[0].after === 3, 'the number is not in the draft: ' + JSON.stringify(l)); must(!(await k.page.$('.sidepanel')), 'the panel opened by itself'); await clear(k)
    await under('Introduction'); await k.fill('Line above the title', 'Typed in its line'); await k.wait(2500); await k.quiet(); await k.has('Changed')
    const w = (await k.api('GET', A + '/changes?state=draft')).body.items; must(w.length === 1 && w[0].after === 'Typed in its line', 'the text is not in the draft: ' + JSON.stringify(w)); await clear(k)
    // a long text is a field of three lines, typed in its line like the others, and the focus stays in it
    await under('Introduction'); await k.fill('Introduction', 'A long text typed in its line.'); must((await k.page.evaluate(() => `${document.activeElement?.tagName} ${document.activeElement?.rows}`)) === 'TEXTAREA 3', 'the long text is no field of three lines'); await k.wait(2500); await k.quiet()
    const g = (await k.api('GET', A + '/changes?state=draft')).body.items; must(g.length === 1 && g[0].after === 'A long text typed in its line.', 'the long text is not in the draft: ' + JSON.stringify(g)); await clear(k)
    await k.go(M + '/everything?q=frame'); await k.wait(600); await k.quiet(); await k.page.screenshot({ path: k.out + '/everything-each-1440.png' }); await k.click('In the table: '); await k.wait(800); await k.quiet(); await k.has('Frame')
    must(k.page.url().includes('col=') && (await k.page.$('.table, table')), 'not the table of the works: ' + k.page.url()); await k.page.screenshot({ path: k.out + '/everything-table-1440.png' })
  } },
  // more than a hundred lines under one heading: a hundred at a time, a press brings the next, and the open line is there at once
  { name: 'everything-more', museum: 'clay', fold: true, route: '/museums/clay/controls', at: '/m/clay/everything?area=languages&show=all', test: async (k) => {
    const lines = () => k.page.evaluate(() => document.querySelectorAll('.vrow').length), more = () => k.page.evaluate(() => [...document.querySelectorAll('.btn.more')].filter((b) => b.checkVisibility()).length)
    await k.page.click('section[aria-label="Experiences"] .vhead[aria-expanded=false]'); await k.wait(400)
    const n = await lines(), all = await k.page.evaluate(() => Number(document.querySelector('section[aria-label="Experiences"] .vhead .num').textContent)); must(n === 100 && all > n && (await more()) > 0, `${n} lines and no "Show more"`)
    const t = Date.now(); await k.click('Show more'); await k.page.waitForFunction((n) => document.querySelectorAll('.vrow').length > n, { timeout: 5000 }, n); console.log(`works everything-more ${n} lines, then ${await lines()}, in ${Date.now() - t} ms`)
    must((await lines()) === Math.min(all, n + 100), `not the next ones: ${n} of ${all}, then ${await lines()}`); await k.page.evaluate(() => [...document.querySelectorAll('.btn.more')].at(-1)?.scrollIntoView({ block: 'center' })); await k.wait(300); await k.page.screenshot({ path: k.out + '/everything-more-pressed-1440.png' })
  } },
  // the stone museum's own lines of its parts, as a curator reads them
  { name: 'everything-stone', museum: 'stone', fold: true, route: '/museums/stone/controls', at: '/m/stone/everything?area=sky&show=all', test: async (k) => {
    for (const area of ['sky', 'sound', 'walks', 'rooms']) {
      await k.go(`/m/stone/everything?area=${area}&show=all`); await k.wait(600)
      const shut = await k.page.evaluate(() => { const h = [...document.querySelectorAll('.vhead')]; return h.length > 0 && !h.some((b) => b.getAttribute('aria-expanded') === 'true') }); if (shut) { await k.page.click('.vhead'); await k.wait(400) }
      must((await k.page.evaluate(() => document.querySelectorAll('.vrow').length)) > 0, 'no lines in ' + area); await k.quiet(); must(!(await k.text()).includes('{"'), 'a value as it is stored, in ' + area); await k.page.screenshot({ path: `${k.out}/everything-stone-${area}-1440.png`, fullPage: true })
    }
    await k.go('/m/stone/everything?q=lightning&show=all'); await k.wait(600); await k.quiet(); await k.has('Lightning in the storm'); await k.has('Shortest time between two flashes'); await k.page.screenshot({ path: k.out + '/everything-stone-lightning-1440.png', fullPage: true })
    for (const [id, words] of [['lightning', 'cannot be set: its light'], ['stormChance', 'only when a visitor asks for it']]) { await k.go('/m/stone/everything?area=sky&show=all&id=sky.' + id); await k.wait(600); await k.quiet(); must((await k.text()).toLowerCase().includes(words), 'not said at ' + id); await k.page.screenshot({ path: `${k.out}/everything-stone-${id}-open-1440.png` }) }
  } },
  { name: 'files', museum: 'hand-block', route: A + '/files', at: M + '/files', test: async (k) => {
    const names = () => k.page.evaluate(() => [...document.querySelectorAll('.file .t')].map((x) => x.textContent)), should = async (q) => (await k.api('GET', A + '/files?limit=60&' + q)).body.items.map((x) => x.name)
    await k.choose('Sort', 'Name, Z to A'); await k.wait(600); await k.quiet(); must(/sort=name&down=1/.test(k.page.url()), 'the order is not in the address: ' + k.page.url()); must(JSON.stringify(await names()) === JSON.stringify(await should('sort=name&down=1')), 'the files are not by name')
    await k.page.screenshot({ path: k.out + '/files-by-name-1440.png' }); await k.go(M + '/files'); await k.wait(600); must(/sort=name/.test(k.page.url()), 'it does not open as it was left')
    await k.click('As usual', '.filters button'); await k.wait(600); await k.quiet(); must(!/sort=/.test(k.page.url()) && JSON.stringify(await names()) === JSON.stringify(await should('')), 'one press did not take it back')
  } },
  { name: 'content-changed', museum: 'hand-block', at: M + '/content?type=artworks&sort=changed&down=1', test: async (k) => {
    await k.choose('Sort', 'Name, A to Z'); await k.wait(800); await k.quiet(); must(/sort=title/.test(k.page.url()), 'the order is not in the address: ' + k.page.url())
    await k.go(M + '/content?type=artworks'); await k.wait(800); const p = (await k.api('GET', '/me')).body.prefs.lists; must(p['content.hand-block.artworks'] === 'sort=title', 'it was not kept: ' + JSON.stringify(p))
    await k.click('As usual', '.filters button'); await k.wait(800); must(!(await k.api('GET', '/me')).body.prefs.lists['content.hand-block.artworks'], 'one press did not take it back')
  } },
  { name: 'files-idle', museum: 'hand-block', route: A + '/files?unused=1', at: M + '/files', before: async (k) => {
    // a small real picture nobody uses, sent up in the three steps of the API
    const sent = await k.page.evaluate(async (A) => {
      const c = document.createElement('canvas'); c.width = 320; c.height = 240; const g = c.getContext('2d'); g.fillStyle = '#28308c'; g.fillRect(0, 0, 320, 240); g.fillStyle = '#f0b429'; g.fillRect(80, 60, 160, 120)
      const file = await new Promise((r) => c.toBlob(r, 'image/png')), ask = (p, body) => fetch('/sutradhar/api' + A + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      const t = await (await ask('/files', { name: 'nobody-uses-this.png', size: file.size })).json(); if (!t.url) return JSON.stringify(t)
      const put = await fetch(t.url, { method: t.method, headers: t.headers, body: file }); if (!put.ok) return 'not taken: ' + put.status
      const done = await ask('/files/done', { key: t.key, name: 'nobody-uses-this.png' }); return done.ok ? '' : JSON.stringify(await done.json())
    }, A)
    must(!sent, 'the picture was not taken: ' + sent)
  }, act: async (k) => k.choose('Use', 'Only what nobody uses'), test: async (k) => { await k.choose('Use', 'Only what nobody uses'); await k.wait(400); await k.quiet(); await k.has('look before you put one in the bin'); await k.has('nobody-uses-this') } },
  { name: 'files-open', museum: 'hand-block', at: M + '/files', act: async (k) => { await k.page.click('.file'); await k.quiet() } },
  // one work changed, published, found in its history and put back: the whole way through the screens
  { name: 'history', museum: 'hand-block', at: M + '/edit/artworks/' + TWO.id, test: async (k) => {
    const R = A + '/records/artworks/' + TWO.id, now = async () => (await k.api('GET', R)).body.published.title, was = await now()
    await k.fill('Title', 'Named otherwise'); await k.wait(1500); await k.quiet(); must((await now()) === was, 'visitors see the draft already')
    await publish(k); must((await now()) === 'Named otherwise', 'it was not published: ' + (await k.text()).slice(0, 500))
    await k.go(M + '/edit/artworks/' + TWO.id); await k.click('Earlier versions'); await k.wait(500); await k.page.screenshot({ path: k.out + '/history-open-1440.png' })
    await k.click('Compare two versions', 'dialog button'); await k.wait(500)
    const side = await k.page.evaluate(() => document.querySelector('dialog .beside')?.innerText ?? ''); must(side.includes('Title') && side.includes('Named otherwise') && side.includes(was), 'the two titles do not stand side by side: ' + side.slice(0, 300))
    await k.page.screenshot({ path: k.out + '/history-beside-1440.png' })
    await k.click('Put back the version', 'dialog button'); await k.wait(1500); await k.quiet()
    must((await k.api('GET', R)).body.draft?.title === was, 'the old words did not come back into the draft')
    await k.go(M + '/publishing'); await k.page.screenshot({ path: k.out + '/history-back-1440.png' }); await publish(k); must((await now()) === was, 'it was not put back')
  } },
  { name: 'rules', route: A + '/rules', at: M + '/tasks', test: async (k) => {
    const on = async () => (await k.api('GET', A + '/rules')).body.items.find((x) => x.id === 'described').on
    await k.click('It has a description', 'label.tick'); await k.wait(500); must(await on(), 'the rule was not kept'); await k.click('It has a description', 'label.tick'); await k.wait(500); must(!(await on()), 'the rule stays on')
  } },
  { name: 'tasks', route: A + '/tasks', at: M + '/tasks', test: async (k) => {
    await k.page.evaluate(() => document.activeElement?.blur()); await k.page.keyboard.press('n'); await k.wait(300); must(await k.page.$('dialog[open]'), 'the letter n opens no new task'); await k.fill('What is to be done', 'Look at the lamps'); await k.click('Save', 'dialog button')
    const t = (await k.api('GET', A + '/tasks')).body.items.find((x) => x.title === 'Look at the lamps'); must(t, 'the task was not kept')
    await k.click('Begin: Look at the lamps'); must((await k.api('GET', A + '/tasks')).body.items.find((x) => x.id === t.id).column === 'work', 'the task did not move')
    await k.choose('Sort', 'Name, Z to A'); await k.wait(500); const l = await k.page.evaluate(() => [...document.querySelectorAll('.board section')].map((s) => [...s.querySelectorAll('article .cover')].map((x) => x.textContent.trim()))); for (const c of l) must(JSON.stringify(c) === JSON.stringify([...c].sort((a, b) => b.localeCompare(a, 'en', { numeric: true, sensitivity: 'base' }))), 'a column is not by name: ' + c); await k.page.screenshot({ path: k.out + '/tasks-by-name-1440.png' }); await k.click('As usual', '.filters button')
  } },
  { name: 'agents', route: A + '/jobs', at: M + '/agents', test: async (k) => {
    await k.fill('What should be done', 'Make the labels shorter'); await k.click('Start', 'form button')
    must((await k.api('GET', A + '/jobs')).body.items.some((j) => j.request === 'Make the labels shorter'), 'the request was not kept')
  } },
  // which of a few, and in what order: a line that moves keeps the focus, and at the end it has the other way
  { name: 'everything-some', museum: 'hand-block', at: M + '/everything?area=sky&id=sky.hours', before: clear, test: async (k) => {
    const order = () => k.page.evaluate(() => [...document.querySelectorAll('.some ol li')].map((x) => x.dataset.some).join()), at = () => k.page.evaluate(() => document.activeElement?.getAttribute('aria-label'))
    must((await order()) === 'morning,midday,golden,dusk,night', 'the order at first: ' + (await order()))
    // also in between, while it is saved and read again: the old order never comes back
    await k.page.evaluate(() => { const now = () => [...document.querySelectorAll('.some ol li')].map((x) => x.dataset.some).join(); window.__orders = [now()]; new MutationObserver(() => { if (now() !== window.__orders.at(-1)) window.__orders.push(now()) }).observe(document.body, { childList: true, subtree: true, attributes: true }) })
    await k.click('Move Dusk down', '.some button'); await k.page.waitForFunction(() => [...document.querySelectorAll('.some ol li')].at(-1)?.dataset.some === 'dusk', { timeout: 5000 }).catch(() => {}); await k.wait(100); must((await order()) === 'morning,midday,golden,night,dusk', 'it did not move: ' + (await order())); must((await at()) === 'Move Dusk up', 'the focus is at ' + (await at()))
    await k.wait(1500); await k.quiet(); const orders = await k.page.evaluate(() => window.__orders); must(orders.length === 2, 'it jumped back while it was saved: ' + orders.join(' | '))
    await k.click('Midday', '.some label'); await k.wait(1500); await k.quiet(); must((await order()) === 'morning,golden,night,dusk', 'it was not left out: ' + (await order()))
    const l = (await k.api('GET', A + '/changes?state=draft')).body.items; must(l.length === 1 && JSON.stringify(l[0].after) === '["morning","golden","night","dusk"]', 'the draft: ' + JSON.stringify(l)); await k.page.screenshot({ path: k.out + '/everything-some-moved-1440.png' }); await clear(k)
  } },
  // where it is narrow, the list or one task, never both; the way back brings the focus to its line
  { name: 'agents-one', route: A + '/jobs', at: M + '/agents', before: async (k) => { if (!(await k.api('GET', A + '/jobs')).body.items.length) await k.api('POST', A + '/jobs', { request: 'Make the labels shorter', where: null }) }, act: async (k, w) => {
    const seen = () => k.page.evaluate(() => ['.agent-tasks > .pick', '.agent-tasks > .its-task'].map((x) => !!document.querySelector(x)?.offsetParent).join())
    const narrow = w <= 768; must((await seen()) === (narrow ? 'true,false' : 'true,true'), `at ${w} the list and the task show as ${await seen()}`)
    if (!narrow) return
    await k.page.click('.agent-tasks [data-job]'); await k.wait(300); must((await seen()) === 'false,true', 'a task that was pressed does not open in place of the list')
    await k.click('All tasks'); await k.wait(300); must(await k.page.evaluate(() => !!document.activeElement?.dataset.job), 'the way back does not lead to the line'); await k.page.click('.agent-tasks [data-job]'); await k.wait(300)
  } },
  // the talk with the museum's own agent: no key is here, so its answers are played; what is sent to the server is read
  { name: 'agents-talk', museum: 'hand-block', route: A + '/jobs', at: M + '/agents?job=played', before: async (k) => {
    await k.play(() => {
      const real = window.fetch, say = (b) => new Response(JSON.stringify(b), { status: 200, headers: { 'content-type': 'application/json' } }), at = '2026-12-25T05:00:00.000Z'; window.asked = []
      const job = { id: 'played', museum: 'hand-block', request: 'Make the labels of the first room shorter', where: null, by: 'owner@example.org', agent: null, own: true, kind: null, trial: true, state: 'proposed', steps: [], cost: 1.2, limit: null, at, updated: at }
      const talk = [{ by: 'person', who: 'owner@example.org', at, text: job.request }, { by: 'agent', who: null, at, text: 'I would shorten three labels. Shall I?' }], plan = [{ text: 'Read the labels', done: true }, { text: 'Write shorter ones', done: false }]
      const answer = () => say({ ...job, talk, plan, writing: job.state === 'running' ? 'I read the second label. It could' : null, changes: { proposed: 3, draft: 0, published: 0 }, pausedBy: null })
      window.fetch = async (...a) => {
        const u = String(a[0]?.url ?? a[0]), method = a[1]?.method ?? 'GET', body = typeof a[1]?.body === 'string' ? JSON.parse(a[1].body) : null
        if (/\/jobs\/played/.test(u) && method !== 'GET') window.asked.push({ u: u.split('/played')[1], method, body })
        if (/\/played\/say$/.test(u)) { talk.push({ by: 'person', who: 'owner@example.org', at, text: body.text }); if (body.trial === false) job.trial = false; job.state = 'running'; return answer() }
        if (/\/played\/undo$/.test(u)) { job.state = 'stopped'; return say({ back: 2, left: [{ title: 'Fragment', path: 'title', why: 'It went out with publication 4. Put that back if it shall go.' }] }) }
        if (/\/jobs\/played$/.test(u)) { if (body) Object.assign(job, body); return answer() }
        if (/\/hand-block\/jobs(\?|$)/.test(u) && method === 'GET') return say({ items: [job], next: null, total: 1 })
        return real(...a)
      }
    })
  }, test: async (k) => {
    const last = () => k.page.evaluate(() => window.asked.at(-1))
      await k.has('Only a trial'); await k.has('Shall I?'); await k.has('Write shorter ones');
      await k.click('Do it for real'); await k.wait(400); must((await last()).body.trial === false, 'the trial did not become a real job')
      await k.has('It could'); await k.has('The agent is writing'); await k.page.screenshot({ path: k.out + '/agents-talk-writing-1440.png' })
      await k.click('Pause'); await k.wait(400); must((await last()).body.state === 'paused', 'it was not paused'); await k.click('Go on'); await k.wait(400); must((await last()).body.state === 'waiting', 'it does not go on')
      await k.fill('Say more', 'Only two of them'); await k.click('Say it'); await k.wait(400); must((await last()).body.text === 'Only two of them', 'it was not said'); await k.has('Only two of them')
      await k.click('Take back all'); await k.click('Take it back', 'dialog button'); await k.wait(500); must((await last()).u === '/undo', 'nothing was taken back'); await k.has('It went out with publication 4')
  } },
  // people write to one another on a record; whom it concerns is named, and one's own can be deleted
  { name: 'remarks', museum: 'hand-block', route: '/me/named', at: M + '/content?open=%2F' + ONE.id, before: async (k) => {
    const on = `${A}/remarks?kind=record&type=artworks&id=${ONE.id}`
    await k.api('POST', '/people/add', { entries: [{ pattern: 'asha@example.org', name: 'Asha Rao', museum: 'hand-block', role: 'editor' }] })
    for (const r of (await k.api('GET', on)).body.items) await k.api('DELETE', `${A}/remarks/${r.id}`)
    const r = await k.api('POST', on, { text: 'The date on the label is the year of the block, not of the cloth. Please look.', people: ['asha@example.org'] }); must(r.status === 201, 'no remark was kept: ' + JSON.stringify(r))
  }, act: async (k, w) => { await k.has('the year of the block'); await k.has('For Asha Rao'); await k.page.evaluate(() => document.querySelector('.remarks').scrollIntoView({ block: 'center' })); await k.wait(200); await k.page.screenshot({ path: `${k.out}/remarks-seen-${w}.png` }); await k.page.evaluate(() => { for (let e = document.querySelector('.remarks'); e; e = e.parentElement) e.scrollTop = 0 }) }, test: async (k) => {
      const on = `${A}/remarks?kind=record&type=artworks&id=${ONE.id}`, all = async () => (await k.api('GET', on)).body.items
      await k.click('Asha Rao: say', '.remarks button'); await k.wait(200); await k.has('(asha@example.org)')
      // the field grows with its text, and has no corner of the browser's to pull
      const tall = () => k.page.evaluate(() => { const e = document.querySelector('.remarks textarea'); return [e.offsetHeight, getComputedStyle(e).resize] }), was = await tall()
      await k.fill('Write a remark', Array(9).fill('A long remark that goes on and on, over the end of its line.').join(' ')); const now = await tall(); must(now[0] > was[0] + 40 && now[1] === 'none', `the field does not grow: ${was} ${now}`)
      await k.fill('Write a remark', 'Done, @asha@example.org.'); await k.click('Write it'); await k.wait(700); await k.quiet(); let l = await all(); must(l.length === 2 && l[1].people[0]?.address === 'asha@example.org', 'the second is not there, or names nobody: ' + JSON.stringify(l))
      await k.fill('Write a remark', 'For a stranger'); await k.fill('Who should know', 'nobody@example.net'); await k.click('Write it'); await k.wait(700); await k.quiet(); await k.has('cannot see this museum'); must((await all()).length === 2, 'it was kept all the same')
      await k.page.reload({ waitUntil: 'load' }); await k.quiet(); must(await k.page.evaluate(() => [...document.querySelectorAll('.remarks textarea')].some((x) => x.value === 'For a stranger')), 'what was not sent is lost after a reload'); await k.fill('Write a remark', '')
      await k.click('Delete the remark', '.remarks button'); await k.click('Delete it', 'dialog button'); await k.wait(700); must((await all()).length === 1, 'it is still there')
      // the same on a task, and on a point
      const t = (await k.api('POST', A + '/tasks', { title: 'Look at the date on the label' })).body, p = (await k.api('POST', A + '/points', { words: 'The label hangs too low', kind: 'Label' })).body; must(t.id && p.id, 'no task or no point was made')
      for (const [kind, id, at] of [['task', t.id, '/tasks?id='], ['point', p.id, '/review?point=']]) {
        const its = async () => (await k.api('GET', `${A}/remarks?kind=${kind}&id=${id}`)).body.items, n = (await its()).length
        await k.go(M + at + id); await k.wait(400); await k.quiet(); await k.fill('Write a remark', 'I see to it'); await k.click('Write it'); await k.wait(700); await k.quiet(); must((await its()).length === n + 1, 'no remark was kept on a ' + kind)
        await k.page.screenshot({ path: `${k.out}/remarks-${kind}-1440.png` })
      }
      await k.api('DELETE', `${A}/tasks/${t.id}`); await k.api('PATCH', `${A}/points/${p.id}`, { state: 'done' })
  } },
  // a browser that cannot let a field grow by itself is helped: also here it grows, keeps its place, and is right when it was hidden at first
  { name: 'long-fields', museum: 'hand-block', at: M + '/edit/artworks/' + ONE.id, before: (k) => k.play(() => {
    const real = CSS.supports.bind(CSS); CSS.supports = (...a) => (a[0] === 'field-sizing' ? false : real(...a))
    document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = 'textarea { field-sizing: fixed !important }'; document.head.append(s) })
  }), test: async (k) => {
      const of = () => k.page.evaluate(() => { const e = document.querySelector('.remarks textarea'), box = e.closest('.details'); return { h: e.offsetHeight, need: e.scrollHeight, top: e.scrollTop, y: scrollY, box: box?.scrollTop ?? 0 } })
      const least = await of(); await k.fill('Write a remark', Array(12).fill('A long remark that goes on and on, over the end of its line.').join(' ')); const much = await of(); must(much.h > least.h + 60 && much.need <= much.h, 'it does not grow: ' + JSON.stringify([least, much]))
      const was = await of(); await k.page.keyboard.type(' x'); await k.wait(200); const now = await of(); must(Math.abs(now.y - was.y) < 3 && Math.abs(now.box - was.box) < 3, 'the page jumps as one types: ' + JSON.stringify([was, now]))
      await k.page.setViewport({ width: 390, height: 844 }); await k.wait(400); const thin = await of(); must(thin.need <= thin.h + 2 || thin.h >= 844 * 0.59, 'narrower, it is too low: ' + JSON.stringify(thin)); await k.page.setViewport({ width: 1440, height: 900 }); await k.fill('Write a remark', '')
  } },
  // who is named sees it at once: the answer is played, for one's own remarks never stand here
  { name: 'remarks-named', museum: 'hand-block', route: '/me/named', at: M, before: (k) => k.play(() => {
    const real = window.fetch, at = '2026-12-25T05:00:00.000Z', one = (id, kind, type, id_of, title, read) => ({ id, museum: 'hand-block', kind, type, id_of, exhibition: null, title, by: 'asha@example.org', at, read }); window.asked = []
    let items = [one('r1', 'record', 'artworks', 'hero-01', 'Mihrab Arches', false), one('r2', 'task', null, 't', 'Photograph the indigo cloths again', false), one('r3', 'point', null, 'p', 'The lamp over this cloth is too weak', true)]
    window.fetch = async (...a) => {
      if (!/\/me\/named$/.test(String(a[0]?.url ?? a[0]))) return real(...a)
      if (a[1]?.method === 'PATCH') { const { read } = JSON.parse(a[1].body); window.asked.push(read); items = items.map((x) => ({ ...x, read: x.read || read === 'all' || read.includes(x.id) })) }
      return new Response(JSON.stringify({ items, unread: items.filter((x) => !x.read).length }), { status: 200, headers: { 'content-type': 'application/json' } })
    }
  }), act: async (k) => { await k.has('Remarks for you'); must(await k.page.evaluate(() => document.querySelector('.you .num')?.dataset.n === '2'), 'the head does not say how many') }, test: async (k) => {
      await k.click('You:'); await k.wait(200); await k.has('A remark for you'); await k.page.screenshot({ path: k.out + '/remarks-named-menu-1440.png' }); await k.page.keyboard.press('Escape'); await k.wait(200)
      await k.click('All of them are read'); await k.wait(400); must((await askedLast(k)).join() === 'r1,r2', 'they were not marked'); must(await k.page.evaluate(() => !document.querySelector('.you .num')), 'the number stays')
  } },
  // a record is taken over from the agents and let go again, by the real server
  { name: 'take-over', museum: 'hand-block', route: A + '/holds', at: M + '/content?open=%2F' + ONE.id, before: async (k) => { await k.api('PUT', `${A}/holds/artworks/${ONE.id}`, {}) }, act: (k) => k.has('You have taken this over'), test: async (k) => {
      const all = async () => (await k.api('GET', A + '/holds')).body.items
      await k.go(M + '/agents'); await k.has('Taken over by people'); await k.page.screenshot({ path: k.out + '/take-over-agents-1440.png' }); await k.click('Let it go'); await k.wait(700); must(!(await all()).length, 'it was not let go')
      await k.go(M + '/content?open=%2F' + ONE.id); await k.wait(400); await k.quiet(); await k.click('Take over', '.side-acts button'); await k.wait(700); await k.quiet(); must((await all()).length === 1, 'it was not taken over'); await k.has('You have taken this over')
      await k.click('Let it go'); await k.wait(700); must(!(await all()).length, 'it is still taken over')
  } },
  // the day's limits of the museum's own agent: kept by the real server
  { name: 'day-limits', museum: 'hand-block', route: A + '/agent/limits', at: M + '/connections', before: (k) => k.play(OWN_AGENT), act: async (k) => { await k.click('Change the limits'); await k.wait(300) }, test: async (k) => {
      const now = async () => (await k.api('GET', A + '/agent/limits')).body
      await k.click('Change the limits'); await k.wait(300); await k.fill('Money in a day', '50'); await k.fill('Acts in a day', '200'); await k.click('Artworks', 'dialog label'); await k.click('Save', 'dialog button'); await k.wait(900); await k.quiet()
      const l = await now(); must(l.money === 50 && l.acts === 200 && l.types?.join() === 'artworks' && l.langs === null, 'they were not kept: ' + JSON.stringify(l)); await k.has('of ₹50'); await k.has('Changes only: Artworks'); await k.page.screenshot({ path: k.out + '/day-limits-kept-1440.png' })
      await k.click('Change the limits'); await k.wait(300); await k.fill('Money in a day', ''); await k.fill('Acts in a day', ''); await k.click('Artworks', 'dialog label'); await k.click('Save', 'dialog button'); await k.wait(900); const e = await now(); must(e.money === null && e.acts === null && e.types === null, 'they were not taken away: ' + JSON.stringify(e))
  } },
  // a translator asks the museum's own agent only when an owner has allowed it by name: kept by the real server
  { name: 'agent-askers', museum: 'hand-block', route: A + '/agent/people', at: M + '/connections', before: async (k) => { await k.play(OWN_AGENT); await k.api('POST', '/people', { pattern: ASKER, museum: 'hand-block', role: 'translator' }); await k.api('PUT', A + '/agent/people', { address: ASKER, limit: null }) }, act: async (k) => { await k.has('Who may use what the museum pays for'); await k.has('Not allowed'); }, test: async (k) => {
      const now = async () => (await k.api('GET', A + '/agent/people')).body.people.find((x) => x.address === ASKER)
      await k.click('Allow ' + ASKER); await k.wait(300); await k.has('At most in a month'); await k.page.screenshot({ path: k.out + '/agent-askers-allow-1440.png' }); await k.fill('At most in a month', '250'); await k.click('Save', 'dialog button'); await k.wait(900); await k.quiet(); must((await now()).limit === 250, 'it was not kept: ' + JSON.stringify(await now())); await k.has('Up to ₹250 a month'); await k.page.screenshot({ path: k.out + '/agent-askers-allowed-1440.png', fullPage: true }); await k.page.setViewport({ width: 390, height: 844 }); await k.wait(400); await k.page.screenshot({ path: k.out + '/agent-askers-allowed-390.png', fullPage: true }); await k.click('Change the limit of ' + ASKER); await k.wait(300); await k.page.screenshot({ path: k.out + '/agent-askers-allow-390.png' }); await k.click('Save', 'dialog button'); await k.wait(700); await k.page.setViewport({ width: 1440, height: 900 }); await k.wait(400)
      await k.click('No longer allow ' + ASKER); await k.wait(700); must((await now()).limit === null, 'it was not taken away'); await k.page.evaluate(() => [...document.querySelectorAll('.toast')].find((t) => t.innerText.includes('can no longer use it')).querySelector('button').click()); await k.wait(700); must((await now()).limit === 250, 'the way back does nothing'); await k.api('PATCH', '/people', { pattern: ASKER, museum: 'hand-block', role: null })
  } },
  // about all museums: an owner of every one asks, and is told who reads the answer
  { name: 'agents-all', museum: 'hand-block', route: A + '/agent/people', at: M + '/agents', before: async (k) => { await k.play(OWN_AGENT); await k.play(MACHINE) }, act: async (k) => { await k.fill('What should be done', 'Which museums have works without a maker?'); await k.choose('Where', 'All museums'); await k.has('Only owners of every museum see it') }, test: async (k) => {
      await k.fill('What should be done', 'Which museums have works without a maker?'); await k.choose('Where', 'All museums'); must(!(await k.page.evaluate(() => [...document.querySelectorAll('button')].some((b) => b.innerText === 'Try it first'))), 'a trial is offered where nothing is changed'); await k.click('Start', 'form button'); await k.wait(500)
      const a = await k.page.evaluate(() => window.asked.find((x) => x.request)); must(a?.own === true && a.wide === true && a.where === null && !a.trial, 'something else was asked: ' + JSON.stringify(a))
  } },
  // whom no owner has allowed: said, and an agent connected to them is asked as before
  { name: 'agents-may-not', museum: 'hand-block', route: A + '/agent/people', at: M + '/agents', before: async (k) => { await k.play(OWN_AGENT); await k.play(() => { const real = window.fetch; window.fetch = async (...a) => (/hand-block\/agent\/people$/.test(String(a[0]?.url ?? a[0])) ? new Response(JSON.stringify({ you: { may: false, why: 'This is paid by the museum, so a translator can use it only when an owner has allowed it by name, under Connections.', limit: null, spent: null, all: false }, people: [] }), { status: 200, headers: { 'content-type': 'application/json' } }) : real(...a)) }) }, act: async (k) => { await k.has('only when an owner has allowed it by name'); must(!(await k.page.evaluate(() => document.body.innerText.includes('Try it first'))), 'a button is offered that only refuses') } },
  { name: 'links', museum: 'hand-block', route: A + '/links', at: M + '/checks', before: (k) => k.play(LINKS), act: async (k) => { await k.has('39 of 42 links lead somewhere'); await k.has('The page is gone') }, test: async (k) => {
      await k.click('Look at the links again'); await k.wait(400); await k.has('3 of 42 links looked at'); await k.click('Stop looking'); await k.wait(400); await k.has('Stopped'); must((await k.page.evaluate(() => window.links.join())) === 'POST,PATCH', 'something else was sent')
  } },
  // a planned look at the links needs no agent and no money
  { name: 'links-planned', museum: 'hand-block', route: A + '/routines', at: M + '/agents', act: async (k) => { await k.click('Planned jobs'); await k.wait(400); await k.quiet(); await k.click('New planned job', 'dialog button'); await k.wait(300) }, test: async (k) => {
      const all = async () => (await k.api('GET', A + '/routines')).body.items; for (const r of await all()) await k.api('DELETE', A + '/routines/' + r.id)
      await k.click('Planned jobs'); await k.wait(400); await k.quiet(); await k.click('New planned job', 'dialog button'); await k.wait(300); await k.fill('Name', 'Links, every week'); await k.click('Save', 'dialog button'); await k.wait(900); await k.quiet()
      const l = await all(); must(l.length === 1 && l[0].does === 'links' && l[0].limit === 0, 'it was not kept: ' + JSON.stringify(l)); await k.has('Looks at the links'); await k.api('DELETE', A + '/routines/' + l[0].id)
  } },
  // the same talk beside a page: what a machine made says so in the panel and on the record; a refusal opens the talk
  { name: 'agents-panel', museum: 'hand-block', route: A + '/jobs', at: M + '/content?open=%2F' + ONE.id, before: (k) => k.play(MACHINE), act: async (k, w) => {
    await k.has(BY_MACHINE); await (w > 480 ? k.click('Agent', '.head-bar button') : k.click('Ask the agent', '.sheet button')); await k.wait(400)
    must(await k.page.evaluate((t) => document.querySelector('aside.agent').innerText.includes(t), BY_MACHINE), 'the panel does not say that a machine made it')
    await k.click('Talk about', 'aside.agent button'); await k.wait(300); await k.quiet(); await k.has('One title is ready.')
  }, test: async (k) => {
      await k.wait(400); await k.click('Agent', '.head-bar button'); await k.wait(400); await k.click('Refuse', 'aside.agent button'); await k.wait(600); await k.quiet()
      must((await k.page.evaluate(() => window.asked.find((x) => x.ids)))?.take === false, 'it was not refused'); await k.has('Say more')
      await k.fill('Say more', 'Shorter'); await k.click('Say it', 'aside.agent button'); await k.wait(400); const a = await askedLast(k); must(a.u === '/say' && a.body.text === 'Shorter', 'it was not said: ' + JSON.stringify(a))
  } },
  // a trial is asked for as one
  { name: 'agents-try', museum: 'hand-block', route: A + '/jobs', at: M + '/agents', before: async (k) => { await k.play(OWN_AGENT); await k.play(MACHINE) }, act: (k) => k.fill('What should be done', 'Shorten the labels'), test: async (k) => {
      await k.fill('What should be done', 'Shorten the labels'); await k.click('Try it first'); await k.wait(500)
      const a = await k.page.evaluate(() => window.asked.find((x) => x.request)); must(a?.own === true && a.trial === true && a.request === 'Shorten the labels', 'no trial was asked for: ' + JSON.stringify(a))
  } },
  // a picture without words: the way to have it described says the price and who gets the picture, and the words are judged beside the picture
  { name: 'describe', museum: 'hand-block', route: A + '/jobs', at: M + '/content?type=videos&open=' + encodeURIComponent('/welcome-film'), before: (k) => k.play(DESCRIBED), act: priced, test: async (k) => {
      await priced(k)
      await k.click('Begin', 'dialog button'); await k.wait(400); const l = await k.page.evaluate(() => window.asked), last = l.at(-1)
      must(last.kind === 'describe' && last.most === 0.4 && last.records[0].id === 'welcome-film' && !('langs' in last), 'something else was asked for: ' + JSON.stringify(last))
      await see(k, 'table'); await k.go(M + '/content?type=videos'); await k.quiet(); await k.page.click('thead input[type=checkbox]'); await k.quiet(); await k.click('Have pictures described'); await k.wait(700); await k.quiet(); await k.page.screenshot({ path: k.out + '/describe-many-1440.png' }); await see(k, 'pictures')
  } },
  { name: 'described', museum: 'hand-block', route: A + '/jobs', at: M + '/content?type=videos&open=' + encodeURIComponent('/process-film-1'), before: (k) => k.play(DESCRIBED), act: async (k) => { await k.has('Described by a machine (example)'); await SEEN(k, '.offers') }, test: async (k) => {
      await k.go(M + '/agents?job=played'); await k.quiet(); await SEEN(k, 'table'); await k.page.screenshot({ path: k.out + '/described-job-1440.png', fullPage: true })
      await k.go('/decide/hand-block?ids=900002'); await k.quiet(); await SEEN(k, 'main'); await k.page.screenshot({ path: k.out + '/described-decide-1440.png', fullPage: true })
  } },
  { name: 'publishing-made', museum: 'hand-block', at: M + '/publishing', before: async (k) => { await clear(k); await draft(k); await k.play(MACHINE) }, act: async (k) => { await k.has(BY_MACHINE) } },
  { name: 'tray-made', museum: 'hand-block', at: M + '/content?type=artworks', before: async (k) => { await see(k, 'pictures'); await clear(k); await draft(k); await k.play(MACHINE) }, act: async (k) => { await k.page.click('.tray-face'); await k.wait(300); must(await k.page.evaluate((t) => document.querySelector('.tray').innerText.includes(t), BY_MACHINE), 'the tray does not say that a machine made it') }, test: clear },
  // jobs that begin by themselves: kept by the real server, switched off, taken away and brought back
  { name: 'agents-planned', museum: 'hand-block', route: A + '/routines', at: M + '/agents', before: async (k) => { await k.play(OWN_AGENT); for (const r of (await k.api('GET', A + '/routines')).body.items) await k.api('DELETE', A + '/routines/' + r.id) }, act: async (k, w) => {
    // the list with one of them, and the form
    if (!(await k.api('GET', A + '/routines')).body.items.length) await k.api('POST', A + '/routines', { name: 'Labels without Hindi', request: 'Say which labels have no Hindi.', when: { every: 'week', day: 1, at: '21:30' }, limit: 20 })
    await k.click('Planned jobs'); await k.wait(400); await k.quiet(); await k.has('Every Monday at 9:30 pm')
  }, test: async (k) => {
    const all = async () => (await k.api('GET', A + '/routines')).body.items
    for (const r of await all()) await k.api('DELETE', A + '/routines/' + r.id)
      await k.go(M + '/agents'); await k.click('Planned jobs'); await k.wait(400); await k.quiet(); await k.click('New planned job', 'dialog button'); await k.wait(300)
      await k.fill('Name', 'Labels without Hindi'); await k.fill('What should be done', 'Say which labels have no Hindi.'); await k.fill('Time in India', '9:30 pm'); await k.fill('At most, each time', '20');
      await k.click('Save', 'dialog button'); await k.wait(900); await k.quiet(); let l = await all(); must(l.length === 1 && l[0].when.at === '21:30' && l[0].when.day === 1 && l[0].limit === 20, 'it was not kept: ' + JSON.stringify(l))
      await k.has('Every Monday at 9:30 pm')
      await k.click('On', 'dialog label'); await k.wait(700); await k.quiet(); must((await all())[0].on === false, 'it is not off'); await k.click('Take away Labels', 'dialog button'); await k.wait(700); must(!(await all()).length, 'it is still there')
  } },
  { name: 'agents-planned-new', museum: 'hand-block', route: A + '/routines', at: M + '/agents', before: (k) => k.play(OWN_AGENT), act: async (k) => { await k.click('Planned jobs'); await k.wait(400); await k.quiet(); await k.click('New planned job', 'dialog button'); await k.wait(300) } },
  { name: 'connections-how', route: '/connections', at: M + '/connections', act: async (k) => { await k.click('Connect Claude'); await k.wait(300); await k.has('Address for Claude') } },
  { name: 'connections', route: '/connections', at: M + '/connections' },
  { name: 'connect', route: '/connections', at: M + '/connections', act: asks, test: async (k) => {
    await asks(k); await k.has('a program on this computer'); await k.has('A sample agent')
    // nothing listens there: what counts is where the browser is sent
    const sent = k.page.waitForRequest((r) => r.url().startsWith('http://localhost:9/back'), { timeout: 15000 })
    await k.click('Connect', 'main button'); const u = new URL((await sent).url())
    must(u.searchParams.get('code') && u.searchParams.get('state') === 's', 'the program got no answer: ' + u)
    await k.wait(500)
  } },
  // a connection kept to less: what is ticked is what the program gets
  { name: 'connect-less', route: '/connections', at: M + '/connections', act: async (k) => { await asks(k); await less(k) }, test: async (k) => {
    await asks(k); await less(k); const id = k.page.url().split('/connect/')[1].split(/[?#]/)[0]
    const sent = k.page.waitForRequest((r) => r.method() === 'POST' && r.url().endsWith('/connect/' + id), { timeout: 15000 }); await k.click('Connect', 'main button')
    const b = JSON.parse((await sent).postData()); must(b.limits.museums?.length === 1 && b.limits.types === null, 'the limits were not sent: ' + JSON.stringify(b)); await k.wait(500) // what becomes of them: tests/server/helpers.test.ts
  } },
  { name: 'helper', museum: 'hand-block', route: A + '/helpers', at: M + '/connections', act: async (k) => k.click('Make a helper'), test: async (k) => {
    await k.click('Make a helper'); await k.fill('Name', 'Night reader'); await k.click('Make it', 'dialog button'); await k.wait(800); await k.has('Night reader is made')
    const word = await k.page.$$eval('dialog input', (l) => l.map((e) => e.value).find((v) => v.startsWith('sdh_'))); must(word, 'the word is not shown'); await k.page.screenshot({ path: k.out + '/helper-made-1440.png' })
    await k.click('I have kept it', 'dialog button'); await k.wait(500); must(!(await k.page.content()).includes(word), 'the word is still in the page'); await k.has('Never used')
    await k.click('End Night reader'); await k.click('End it', 'dialog button'); await k.wait(500); must(!(await k.api('GET', A + '/helpers')).body.items.length, 'the helper has not ended')
  } },
  { name: 'review', museum: 'hand-block', route: A + '/points', at: M + '/review', act: async ({ click }) => click('Point at the middle'), test: async (k) => {
    await k.click('Point at the middle'); await k.fill('In your words', 'Too dark here'); await k.page.reload(); await k.quiet()
    await k.click('Hand over'); must((await k.api('GET', A + '/points')).body.items.some((p) => p.words === 'Too dark here'), 'the point was not handed over')
  } },
  { name: 'walk-same-origin', museum: 'hand-block', at: DOOR + '/sutradhar' + M + '/review', test: (k) => walks(k, DOOR + '/sutradhar' + M + '/review') },
  // two origins: the museum's address in its description is turned to the stand-in, in this browser only
  { name: 'walk-two-origins', museum: 'hand-block', at: M + '/review', test: async (k) => {
    const id = await atDoor(k)
    try { await walks(k, M + '/review') } finally { await k.page.removeScriptToEvaluateOnNewDocument(id.identifier) }
  } },
  { name: 'checks', museum: 'hand-block', at: M + '/checks', act: async ({ click }) => click('Check everything'), before: async (k) => {
    // what a museum's page sends; here the test does it
    const room = (await k.api('GET', A + '/manifest')).body.rooms[0].id; for (let i = 0; i < 24; i++) await k.api('POST', '/v1/museums/hand-block/pace', { room, tier: 'high', ms: 16 + (i % 5) })
  }, test: (k) => k.has('Time for one picture, by room') },
  { name: 'plan', museum: 'hand-block', at: M + '/plan', act: async ({ page, choose }) => { await choose('Room', 'Grand Atrium').catch(() => {}); await page.waitForSelector('svg[role=img]') } },
  { name: 'plan-dark', museum: 'hand-block', at: M + '/plan', fold: true, act: async (k) => { await k.choose('Room', 'Grand Atrium'); await dark(k) } },
  { name: 'plan-stone', museum: 'stone', at: '/m/stone/plan', test: async (k) => {
    const seen = () => k.page.$eval('.planframe svg', (e) => e.getAttribute('viewBox').split(' ').map(Number)), shot = (n) => k.page.screenshot({ path: k.out + '/' + n + '-1440.png' })
    const whole = await seen(); await k.has('An empty stand')
    await k.choose('Room', 'The White Gallery'); await k.wait(500); const room = await seen(); must(room[2] < whole[2] / 2, 'the room does not fill the plan: ' + room); await k.has('Works in this room'); await shot('plan-stone-room')
    // the values of a room come late: what stands below them stays where it is
    await k.page.evaluate(() => {
      const f = window.fetch; window.fetch = async (...a) => { if (String(a[0]?.url ?? a[0]).includes('/controls?')) await new Promise((go) => setTimeout(go, 1500)); return f(...a) }
      window.__tops = []; const look = () => { const b = document.querySelector('.side-body'), h = [...(b?.querySelectorAll('h4') ?? [])].find((e) => e.textContent === 'Works in this room'); if (h && b.querySelector('h3')?.textContent === 'Court of the Monolith') window.__tops.push([Math.round(h.getBoundingClientRect().top - b.getBoundingClientRect().top), !!b.querySelector('[aria-busy]')]); if (window.__tops) requestAnimationFrame(look) }; look()
    })
    await k.choose('Room', 'Court of the Monolith'); await k.wait(2500); await k.quiet(); await shot('plan-stone-values')
    const tops = await k.page.evaluate(() => { const t = window.__tops; window.__tops = null; return t }), waits = tops.filter((x) => x[1]).map((x) => x[0]), there = tops.filter((x) => !x[1]).map((x) => x[0])
    must(waits.length && there.length, 'the values were not seen to come late: ' + waits.length + ', ' + there.length); must(Math.max(...waits, ...there) - Math.min(...waits, ...there) <= 2, 'the works jump when the values come: ' + [...new Set(tops.map(String))].join(' | '))
    await k.choose('Room', 'The White Gallery'); await k.wait(500)
    // no mark lies on another: each can be hit
    const near = await k.page.$$eval('.planframe svg circle:nth-of-type(2)', (l) => { const p = l.map((e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width] }); let n = 0; p.forEach((a, i) => p.slice(i + 1).forEach((b) => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) < a[2] * 0.95) n++ })); return [p.length, n] })
    must(near[0] > 20 && near[1] === 0, near + ' marks lie on others')
    await k.page.focus('.planframe'); await k.page.keyboard.press('+'); await k.wait(100); const nearer = await seen(); must(nearer[2] < room[2], 'plus comes no closer'); await k.page.keyboard.press('ArrowRight'); await k.wait(100); must((await seen())[0] > nearer[0], 'the arrow moves nothing')
    const box = await (await k.page.$('.planframe')).boundingBox(), x = box.x + box.width / 2, y = box.y + Math.min(box.height, 500) / 2
    const a = await seen(); await k.page.mouse.move(x, y); await k.page.mouse.down(); await k.page.mouse.move(x + 60, y + 30, { steps: 5 }); await k.page.mouse.up(); await k.wait(100); const b = await seen(); must(b[0] < a[0] && b[2] === a[2], 'it cannot be drawn along by hand')
    await k.page.mouse.wheel({ deltaY: -200 }); await k.wait(200); must((await seen())[2] < b[2], 'the wheel comes no closer')
    await k.click('Fit this room'); await k.wait(100); must((await seen()).join() === room.join(), 'the room does not fit again'); await k.click('Whole plan'); await k.wait(100); must((await seen()).join() === whole.join(), 'the whole plan is not back'); await shot('plan-stone-chosen')
  } },
  // every language India has a schedule for, in a museum made here: three of them run from right to left
  { name: 'languages-22', at: '/', test: async (k) => {
    const L = [['as', 'Assamese', 'অসমীয়া'], ['bn', 'Bengali', 'বাংলা'], ['brx', 'Bodo', 'बर’'], ['doi', 'Dogri', 'डोगरी'], ['gu', 'Gujarati', 'ગુજરાતી'], ['hi', 'Hindi', 'हिन्दी'], ['kn', 'Kannada', 'ಕನ್ನಡ'], ['ks', 'Kashmiri', 'کٲشُر'], ['kok', 'Konkani', 'कोंकणी'], ['mai', 'Maithili', 'मैथिली'], ['ml', 'Malayalam', 'മലയാളം'], ['mni', 'Manipuri', 'ꯃꯩꯇꯩꯂꯣꯟ'], ['mr', 'Marathi', 'मराठी'], ['ne', 'Nepali', 'नेपाली'], ['or', 'Odia', 'ଓଡ଼ିଆ'], ['pa', 'Punjabi', 'ਪੰਜਾਬੀ'], ['sa', 'Sanskrit', 'संस्कृतम्'], ['sat', 'Santali', 'ᱥᱟᱱᱛᱟᱲᱤ'], ['sd', 'Sindhi', 'سنڌي'], ['ta', 'Tamil', 'தமிழ்'], ['te', 'Telugu', 'తెలుగు'], ['ur', 'Urdu', 'اردو']].map(([id, name, native]) => ({ id, name, native, dir: ['ks', 'sd', 'ur'].includes(id) ? 'rtl' : 'ltr', shown: true }))
    const W = '/museums/all-languages', V = '/m/all-languages', made = await k.api('POST', '/museums', { id: 'all-languages', name: 'Every language', craft: 'weaving', start: 'hand-block' }); must(made.status < 300, 'no museum: ' + JSON.stringify(made.body))
    const was = (await k.api('GET', W + '/manifest')).body, manifest = structuredClone(was); manifest.languages = [...was.languages.filter((l) => l.id === 'en'), ...L]
    const kind = manifest.types.find((t) => t.many && t.fields.some((f) => f.path === t.titlePath && f.translations)); must(kind, 'no kind of record has words in other languages')
    for (const t of manifest.types) for (const f of t.fields) if (f.translations) f.translations.languages = L.map((l) => l.id)
    const saved = await k.api('PATCH', W, { manifest, was }); must(saved.status < 300, 'the languages were refused: ' + JSON.stringify(saved.body).slice(0, 500))
    const words = { ur: 'سرخ ساڑی', ks: 'ؤزٕج سٲر', sd: 'ڳاڙهي ساڙي', hi: 'लाल साड़ी', ta: 'சிவப்பு சேலை' }, place = (l) => kind.fields.find((f) => f.path === kind.titlePath).translations.path.replace('{lang}', l)
    const put = await k.api('POST', W + '/changes', { edits: [{ type: kind.id, id: 'red-sari', path: '', op: 'create', base: 'new', value: { [kind.titlePath]: 'Red sari' } }] }); must(put.status < 300, 'no record: ' + JSON.stringify(put.body).slice(0, 400))
    await k.go(V + '/languages?type=' + kind.id + '&id=red-sari&lang=ur'); await k.has('Find a language')
    for (const [l, w] of Object.entries(words)) { await k.fill('Find a language', L.find((x) => x.id === l).name); await k.wait(150); await k.click(L.find((x) => x.id === l).native, '.langs button'); await k.wait(300); await k.fill('Title, ' + L.find((x) => x.id === l).name, w); await k.wait(1200); await k.quiet() }
    await k.click('Mark as read and right'); await k.wait(600); await k.fill('Find a language', 'اردو'); await k.wait(200); must((await k.page.$$('.langs button')).length === 1, 'a language is not found by its own name')
    await k.click('اردو', '.langs button'); await k.wait(400); await k.fill('Find a language', ''); await k.wait(200)
    const got = await k.page.evaluate((w) => { const e = [...document.querySelectorAll('input, textarea')].find((x) => x.value === w); return e && { dir: getComputedStyle(e).direction, tiles: document.querySelectorAll('.langs button').length, unread: document.querySelectorAll('.langs .toread').length } }, words.ur)
    must(got?.dir === 'rtl' && got.tiles === 22 && got.unread === 4, 'Urdu does not stand from right to left, or the marks are wrong: ' + JSON.stringify(got))
    const draft = (await k.api('GET', W + '/records/' + kind.id + '/red-sari')).body.draft; must(JSON.stringify(draft).includes(words.sd) && JSON.stringify(draft).includes(words.ks), 'words are lost')
    for (const [n, w] of [['1440', 1440], ['390', 390]]) { await k.page.setViewport({ width: w, height: 900 }); await k.wait(300); await k.page.screenshot({ path: k.out + '/languages-22-ur-' + n + '.png', fullPage: true }) }
    await k.page.setViewport({ width: 1440, height: 900 })
  } },
  // the point is drawn to another place on the plan, and the numbers follow
  { name: 'films', museum: 'hand-block', at: M + '/films', before: clear, test: async (k) => {
    const c = await (await k.page.waitForSelector('.standpoint')).boundingBox(), x = c.x + c.width / 2, y = c.y + c.height / 2
    await k.page.mouse.move(x, y); await k.page.mouse.down(); await k.page.mouse.move(x + 30, y - 20, { steps: 6 }); await k.page.mouse.up(); await k.wait(2500); await k.quiet()
    const l = (await k.api('GET', A + '/changes?state=draft')).body.items, was = l[0]?.before?.[0]?.view, now = l[0]?.after?.[0]?.view
    must(l.length === 1 && now && now.x !== (was?.x ?? 0) && now.z !== (was?.z ?? 17.8), 'the stop did not move: ' + JSON.stringify(l).slice(0, 400)); await k.has('What it is about')
    await k.page.screenshot({ path: k.out + '/films-moved-1440.png' }); await clear(k)
    // opened inside a line, the fields look as they do beside the list: small buttons in one row, nothing wider than the window
    for (const w of [390, 768]) {
      await k.page.setViewport({ width: w, height: 844 }); await k.wait(400)
      const l = await k.page.$$eval('.pick .side .ib', (all) => all.map((e) => { const r = e.getBoundingClientRect(); return [e.getAttribute('aria-label'), Math.round(r.top), Math.round(r.width), Math.round(r.right)] })), row = l.filter((x) => ['Earlier', 'Later', 'Remove it'].includes(x[0]))
      must(row.length === 3 && row.every((x) => x[1] === row[0][1]) && l.every((x) => x[2] < 64 && x[3] <= w), w + ': the buttons in the line are not as they should be: ' + JSON.stringify(l))
    }
    await k.page.setViewport({ width: 1440, height: 900 })
  } },
  { name: 'films-stone', museum: 'stone', at: '/m/stone/films' },
  // the longest film there is: every stop is in the list, and one that jumps shows it
  { name: 'films-metal', museum: 'metal', at: '/m/metal/films', test: async (k) => {
    const film = (await k.api('GET', '/museums/metal/manifest')).body.walks.find((w) => w.kind === 'film').stops, rows = await k.page.$$('ol.pick > li > button'), n = film.findIndex((s) => s.cut)
    must(rows.length === film.length && film.length > 100, rows.length + ' rows for ' + film.length + ' stops'); must(n > 0, 'no stop jumps')
    await rows[n].click(); await k.wait(300); await k.has('Jumps here, without a way'); await k.has('The gong stands at'); await k.page.screenshot({ path: k.out + '/films-metal-jump-1440.png' })
    const slider = await k.page.$eval('.shots .side input[type=range]', (e) => [e.max, e.step]); must(Math.abs(slider[0] - film.at(-1).t) < 0.1 && slider[1] === '0.1', 'the slider of the moment goes to ' + slider + ', the film to ' + film.at(-1).t)
    // stop 150, far down: its fields are in the window and can be reached, on a wide screen and on a telephone
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      await k.page.setViewport({ width: w, height: h }); await k.wait(400)
      await (await k.page.$$('ol.pick > li > button'))[149].click(); await k.wait(400)
      const seen = await k.page.evaluate(() => {
        const s = document.querySelector('.shots section'), all = [s.querySelector('h2'), ...[...s.querySelectorAll('input')].slice(0, 2)]
        return { title: all[0].textContent, focus: s.contains(document.activeElement), seen: all.map((e) => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.top >= 0 && r.bottom <= innerHeight && s.contains(at) }) }
      })
      await k.page.screenshot({ path: k.out + '/films-metal-far-' + w + '.png' })
      must(seen.title.startsWith('150.') && seen.focus && seen.seen.length === 3 && seen.seen.every(Boolean), w + ': the fields of stop 150 are not in the window: ' + JSON.stringify(seen))
      await k.page.keyboard.press('Escape')
      must(await k.page.evaluate(() => document.activeElement === document.querySelectorAll('ol.pick > li > button')[149]), w + ': Escape does not go back to the line')
    }
    await k.page.setViewport({ width: 1440, height: 900 })
  } },
  { name: 'behaviour', museum: 'clay', at: '/m/clay/behaviour' },
  { name: 'look', museum: 'hand-block', at: M + '/look' },
  // values of a room: set in their line, kept as a preset, used in another room, and the same in another museum
  { name: 'everything-room', museum: 'hand-block', route: A + '/presets', at: M + '/everything?area=sky', before: clear, act: async (k) => { await k.click('Copy values'); await k.click('The whole museum', 'dialog label').catch(() => {}); await k.wait(300) }, test: async (k) => {
    const rooms = (await k.api('GET', A + '/manifest')).body.rooms, shot = (n) => k.page.screenshot({ path: k.out + `/everything-${n}-1440.png` }), waits = async () => (await k.api('GET', A + '/changes?state=draft')).body.items
    await k.go(M + '/everything?area=sky&for=room:' + rooms[0].id); await k.fill('Brightness of the picture', '0.8'); await k.wait(2500); await k.quiet(); must((await waits()).length === 1, 'the brightness of the room is not in the draft')
    await k.click('Presets'); await k.wait(300); await k.fill('Keep what is set for', 'Evening with lamps'); await k.click('Keep', 'dialog button'); await k.wait(800); await k.quiet(); await k.has('Evening with lamps'); await shot('presets')
    await k.click('Use: Evening with lamps', 'dialog button'); await k.click(rooms[1].name, 'dialog label'); await k.wait(1200); await k.quiet(); await k.has('1 value would change'); await shot('copy')
    await k.click('Copy 1 value', 'dialog button'); await k.wait(1200); await k.quiet(); const l = await waits(); must(l.length === 2 && l.every((c) => c.after === 0.8), 'it is not in both rooms: ' + JSON.stringify(l))
    await k.go(M + '/everything?area=sky&id=light.warmth'); await k.click('The same in other museums'); await k.click('Clay Traditions', 'dialog label'); await k.click('Put it in their drafts', 'dialog button'); await k.wait(1500); await k.quiet(); await shot('museums')
    await k.api('DELETE', A + '/presets/evening-with-lamps'); await clear(k)
  } },
  // the spoken guide. No company is asked here: its voices, the price and the choice are told to the page in the server's place
  // how the museum writes: kept, and what is written and not saved outlives a reload
  { name: 'house', museum: 'hand-block', route: A + '/house', at: M + '/languages', before: async (k) => { const h = (await k.api('GET', A + '/house')).body; await k.api('PUT', A + '/house', { style: 'Short sentences. The maker’s name comes before the work.', glossary: [{ word: 'dabu', about: 'A paste of mud that keeps the dye away', never: true, in: {} }, { word: 'block', about: 'The carved wood one prints with', never: false, in: { hi: 'ठप्पा' } }], base: h.base }) }, act: async (k) => { await k.click('How this museum writes'); await k.wait(500); await k.quiet() }, test: async (k) => {
    await k.click('How this museum writes'); await k.wait(500); await k.quiet(); await k.has('What it means'); await k.fill('Its manner', 'Plain words.'); await k.wait(300)
    await k.page.reload(); await k.quiet(); await k.click('How this museum writes'); await k.wait(500); await k.quiet(); await k.has('not saved yet'); await k.click('Save', 'dialog button'); await k.wait(800); await k.quiet()
    const h = (await k.api('GET', A + '/house')).body; must(h.style === 'Plain words.' && h.glossary.length === 2, 'it was not kept: ' + JSON.stringify(h).slice(0, 300))
  } },
  // a translator whom no owner has allowed: told who can, no button that only refuses, and their own words are written as before
  { name: 'translate-may-not', museum: 'hand-block', route: A + '/agent/people', at: M + '/languages?type=artworks&lang=hi', before: async (k) => {
      await k.play(SERVICES); await k.api('POST', '/people', { pattern: ASKER, museum: 'hand-block', role: 'translator' }); await k.api('PUT', A + '/agent/people', { address: ASKER, limit: null }); must((await k.api('POST', '/auth/dev', { email: ASKER })).status < 300, 'they cannot sign in')
    }, act: async (k) => { await k.has('only when an owner has allowed it by name'); must(!(await k.page.evaluate(() => [...document.querySelectorAll('button')].some((b) => /^(Have it translated|Translate many)$/.test(b.innerText.trim())))), 'a button is offered that only refuses') }, test: async (k) => {
      // an object that is not published yet says it too, and offers nothing once they may
      await fresh(k); const of = (await k.api('GET', A + '/records?type=artworks&limit=1')).body.items[0].item, put = await k.api('POST', A + '/changes', { edits: [{ type: 'artworks', id: 'not-yet-shown', path: '', op: 'create', base: 'new', value: { ...of, id: 'not-yet-shown', slug: 'not-yet-shown', title: 'Not yet shown' } }] }); must(put.status < 300, 'no object: ' + JSON.stringify(put.body).slice(0, 200))
      const NEW = M + '/languages?type=artworks&lang=hi&id=not-yet-shown'; await k.api('POST', '/auth/dev', { email: ASKER }); await k.go(NEW); await k.has('Not yet shown'); await k.has('only when an owner has allowed it by name'); await k.page.screenshot({ path: k.out + '/translate-may-not-new-1440.png', fullPage: true })
      await fresh(k); await k.api('PUT', A + '/agent/people', { address: ASKER, limit: 100 }); await k.api('POST', '/auth/dev', { email: ASKER }); await k.go(M + '/languages?type=artworks&lang=hi'); await k.click('Have it translated'); await k.wait(300); await k.click('Close', 'dialog button')
    }, after: async (k) => { await fresh(k); await clear(k); await k.api('PATCH', '/people', { pattern: ASKER, museum: 'hand-block', role: null }) } },
  // a service that translates is played; the price is said first, and what is asked for is what was ticked
  { name: 'translate', museum: 'hand-block', route: A + '/house', at: M + '/languages?type=artworks&lang=hi', before: (k) => k.play(SERVICES), act: async (k) => { await k.wait(400); await k.click('Translate many'); await k.wait(1500); await k.quiet(); await k.has('at most ₹12.6') }, test: async (k) => {
      await k.wait(400); await k.click('Translate many'); await k.wait(1500); await k.quiet(); await k.has('at most ₹12.6')
      const hi = await askedLast(k); must(hi.kind === 'translate' && hi.langs.join() === 'hi' && hi.records.length > 0 && hi.records.length <= 100, 'something else was asked for: ' + JSON.stringify(hi).slice(0, 300)); await k.has('something in Hindi')
      // another language: the works that lack that one
      await k.click('Hindi', 'dialog label'); await k.click('Bengali', 'dialog label'); await k.wait(900); await k.quiet(); await k.has('something in Bengali')
      const bn = await askedLast(k); must(bn.langs.join() === 'bn' && bn.records.length === hi.records.length + 1, `Bengali only: ${bn.langs} and ${bn.records.length} works, Hindi had ${hi.records.length}`)
      await k.click('Bengali', 'dialog label'); await k.wait(300); await k.has('Choose a language'); await k.click('Close', 'dialog button'); await k.wait(300)
      // one work, from its own page
      await k.click('Have it translated'); await k.wait(900); await k.quiet(); const one = await askedLast(k); must(one.records.length === 1 && one.langs.join() === 'hi', 'not this one work: ' + JSON.stringify(one)); await k.click('Close', 'dialog button'); await k.wait(300)
      // those that are chosen in the table
      await k.go(M + '/content?type=artworks'); await k.click('Table'); await k.page.click('tbody input[type=checkbox]'); await k.wait(300)
      for (const [press, kind] of [['Have them translated', 'translate'], ['Have them spoken', 'guide']]) {
        await k.click(press); await k.wait(300); await k.click('Hindi', 'dialog label'); await k.wait(900); await k.quiet(); const a = await askedLast(k)
        must(a.kind === kind && a.records.length === 1 && a.langs.join() === 'hi', `${press}: ${JSON.stringify(a)}`); await k.click('Close', 'dialog button'); await k.wait(300)
      }
  } },
  { name: 'guide', museum: 'hand-block', route: A + '/guide?type=artworks&id=' + ONE.id, at: M + '/connections', test: async (k) => {
    const told = await k.page.evaluateOnNewDocument(() => {
      const real = window.fetch, say = (b) => new Response(JSON.stringify(b), { status: 200, headers: { 'content-type': 'application/json' } }), chosen = {}
      window.asked = []
      window.fetch = async (...a) => {
        const u = String(a[0]?.url ?? a[0]), body = typeof a[1]?.body === 'string' ? JSON.parse(a[1].body) : null
        const all = async () => { const b = await (await real(u.replace(/\/uses\/guide$/, '/services'), { credentials: 'same-origin' })).json(); b.uses = [...b.uses.filter((x) => x.use !== 'guide'), { use: 'guide', name: 'The spoken guide', usable: true, why: null, service: 'sarvam', model: 'example', voices: chosen, chosen: true, allowed: null, offers: [{ service: 'sarvam', name: 'Sarvam', models: [{ id: 'example', name: 'Example', price: null, usable: true, why: null }] }] }]; b.items = b.items.map((x) => (x.id === 'sarvam' ? { ...x, usable: true, shared: true } : x)); return say(b) }
        if (/hand-block\/uses\/guide$/.test(u)) { Object.assign(chosen, body.voices); sessionStorage.setItem('voices', JSON.stringify(chosen)); return real(u.replace(/\/uses\/guide$/, '/services'), { credentials: 'same-origin' }).then(async (r) => { const b = await r.json(); b.uses = JSON.parse(await (await all()).text()).uses; return say(b) }) }
        if (/hand-block\/services$/.test(u)) { Object.assign(chosen, JSON.parse(sessionStorage.getItem('voices') ?? '{}')); return all() }
        if (/\/voices\?/.test(u)) return say({ items: [{ id: 'one', name: 'An invented voice', service: 'sarvam', models: ['example'], langs: ['en', 'hi'], about: 'Calm and slow', sample: null }] })
        if (/\/make\/estimate$/.test(u)) { window.asked.push(body); return say({ rupees: 3.4, sounds: body.records.length, pieces: 1, by: [], sends: 'The text goes to Sarvam.', skipped: [], room: true, why: null }) }
        return real(...a)
      }
    })
    try {
      await k.go(M + '/connections'); await k.quiet(); await k.click('Choose a voice for Hindi'); await k.wait(600); await k.quiet(); await k.has('An invented voice'); await k.page.screenshot({ path: k.out + '/guide-voices-1440.png' })
      await k.click('Take An invented voice', 'dialog button'); await k.wait(600); await k.quiet(); await k.has('An invented voice, Sarvam')
      await k.go(M + '/content?type=artworks&open=' + encodeURIComponent('/' + ONE.id)); await k.wait(600); await k.quiet(); if (!(await k.page.evaluate(() => document.body.innerText.includes('Nothing is spoken yet')))) await k.click('Spoken guide', '.fold button'); await k.wait(500); await k.quiet(); await k.has('Nothing is spoken yet')
      await k.click('Have it spoken'); await k.click('Hindi', 'dialog label'); await k.wait(900); await k.quiet(); await k.has('at most ₹3.4'); await k.page.screenshot({ path: k.out + '/guide-price-1440.png' })
      const l = await k.page.evaluate(() => window.asked); must(l.length === 1 && l[0].records[0].id === ONE.id && l[0].langs.join() === 'hi', 'the price was asked for something else: ' + JSON.stringify(l))
    } finally { await k.page.removeScriptToEvaluateOnNewDocument(told.identifier) }
  } },
  // every agent of the museum is held with one press, and let go on again
  { name: 'agents-held', museum: 'hand-block', route: A + '/stop', at: M + '/agents', act: async (k) => { await k.api('PUT', A + '/stop', { on: false }); await k.page.reload({ waitUntil: 'networkidle2' }); await k.click('Stop all'); await k.wait(500); await k.quiet(); await k.has('Every agent of this museum is held') }, test: async (k) => {
    must((await k.api('GET', A + '/stop')).body.on === true, 'they are not held'); await k.click('Let them go on'); await k.wait(800); await k.quiet(); must((await k.api('GET', A + '/stop')).body.on === false, 'they were not let go')
  }, after: async (k) => { await k.api('PUT', A + '/stop', { on: false }) } },
  // typed in the table: Enter keeps it and goes on below; many at once with words replaced; a line of a file makes a new record
  // a kept view brings its own order, columns and way of looking
  { name: 'content-view', museum: 'hand-block', at: M + '/content?type=artworks', before: async (k) => { await clear(k); await k.api('PATCH', '/me', { prefs: { views: [{ id: 'v1', name: 'By region', museum: 'hand-block', type: 'artworks', query: { as: 'table', cols: 'region year', sort: 'region' } }] } }) }, act: async (k) => { await k.page.evaluate(() => { localStorage.setItem('sutradhar.view:hand-block', 'table'); localStorage.setItem('sutradhar.columns:hand-block:artworks', '["region","year"]') }); await k.page.goto(k.page.url() + '&sort=region', { waitUntil: 'networkidle2' }); await k.wait(400) }, test: async (k) => {
    // from pictures without an order: choosing the view brings the table, its order and its columns
    await k.page.evaluate(() => { localStorage.setItem('sutradhar.view:hand-block', 'pictures'); localStorage.setItem('sutradhar.columns:hand-block:artworks', '["tradition"]') }); await k.go(M + '/content?type=artworks')
    await k.choose('View', 'By region'); await k.wait(800); await k.quiet(); await k.has('By region'); must(/sort=region/.test(k.page.url()), 'the order did not come: ' + k.page.url())
    const heads = await k.page.evaluate(() => [...document.querySelectorAll('thead th')].map((x) => x.textContent.trim())); must(heads.includes('Region') && heads.includes('Year') && !heads.includes('Tradition'), 'the columns did not come: ' + heads)
  }, after: async (k) => { await k.page.evaluate(() => { localStorage.removeItem('sutradhar.view:hand-block'); localStorage.removeItem('sutradhar.columns:hand-block:artworks') }); await k.api('PATCH', '/me', { prefs: { views: [] } }) } },
  { name: 'content-type', museum: 'hand-block', at: M + '/content?type=artworks&col=region', before: clear, act: async (k) => { await k.click('Type in the table'); await k.wait(300) }, test: async (k) => {
    const waits = async () => (await k.api('GET', A + '/changes?state=draft')).body.items
    // a sheet: press a cell, write, Enter goes down, Ctrl Z takes it back; two lines from a spreadsheet fill two cells
    const cell = async (row) => { const h = await k.page.evaluateHandle((n) => { const c = [...document.querySelectorAll('thead th')].findIndex((x) => x.textContent.trim().startsWith('Region')); return document.querySelector(`tr[data-row="${n}"]`).children[c] }, row); await h.click(); await k.wait(200) }
    await k.click('Type in the table'); await k.wait(300); await cell(0); await k.page.keyboard.type('Typed in the table'); await k.page.screenshot({ path: k.out + '/content-type-cell-1440.png' }); await k.page.keyboard.press('Enter'); await k.wait(1500); await k.quiet()
    const l = await waits(); must(l.length === 1 && l[0].path === 'region' && l[0].after === 'Typed in the table', 'the cell is not in the draft: ' + JSON.stringify(l))
    must(await k.page.evaluate(() => { const t = document.querySelector('[role=grid]'); return document.activeElement === t && /1-\d+$/.test(t.getAttribute('aria-activedescendant') ?? '') }), 'Enter does not go to the line below')
    await k.page.keyboard.down('Control'); await k.page.keyboard.press('z'); await k.page.keyboard.up('Control'); await k.wait(1500); await k.quiet(); must(!(await waits()).length, 'Ctrl Z does not take it back')
    await cell(0); await k.page.evaluate(() => { const d = new DataTransfer(); d.setData('text/plain', 'North\nSouth'); document.querySelector('[role=grid]').dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })) }); await k.wait(1500); await k.quiet()
    const two = (await waits()).map((x) => x.after).sort(); must(two.join() === 'North,South', 'two lines were not pasted into two cells: ' + two); await k.has('2 cells changed'); await k.page.screenshot({ path: k.out + '/content-type-pasted-1440.png' })
    await clear(k); await k.go(M + '/content?type=artworks&col=region')
    await k.click('Type in the table'); await k.page.click('thead input[type=checkbox]'); await k.wait(300); await k.choose('How', 'Find and replace'); await k.fill('Find', 'India'); await k.fill('Put instead', 'Bharat'); await k.wait(400); await k.has('For example'); await k.page.screenshot({ path: k.out + '/content-replace-1440.png' })
    await clear(k)
    const file = k.out + '/new-lines.csv', type = JSON.parse(fs.readFileSync('museums/hand-block/manifest.json', 'utf8')).types.find((t) => t.id === 'artworks'), must1 = type.fields.filter((f) => f.required && f.path !== 'title' && f.path !== 'id' && !f.path.includes('[]')), get = (p) => p.split('.').reduce((o, x) => o?.[x], ONE)
    fs.writeFileSync(file, ['id', 'title', ...must1.map((f) => f.path)].join(',') + '\n' + ['', 'A new one from a file', ...must1.map((f) => '"' + String(get(f.path)).replace(/"/g, '""') + '"')].join(',') + '\n' + ['no-such-one', '', ...must1.map(() => '')].join(',') + '\n')
    await k.go(M + '/content?type=artworks&do=import'); await k.wait(500); const box = await k.page.$('dialog input[type=file]'); await box.uploadFile(file); await k.wait(1500); await k.quiet(); await k.has('Make 1 new record'); await k.has('2 lines read'); await k.has('it has no title'); await k.page.screenshot({ path: k.out + '/content-import-new-1440.png' })
    await k.click('Take 1 change', 'dialog button'); await k.wait(1500); await k.quiet(); const n = await waits(); must(n.length === 1 && n[0].op === 'create' && n[0].item === 'a-new-one-from-a-file', 'no new record: ' + JSON.stringify(n)); await clear(k)
  } },
  // a task with a day stands in the month of what is planned
  { name: 'planned', museum: 'hand-block', at: M + '/publishing', before: async (k) => { await clear(k); const due = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10); k.due = (await k.api('POST', A + '/tasks', { title: 'Read the new labels aloud', due })).body.id }, act: async (k) => { await k.page.evaluate(() => document.getElementById('planned')?.scrollIntoView()) }, test: async (k) => { await k.has('What is planned'); await k.has('Read the new labels aloud'); await k.click('Read the new labels aloud', '.planitem'); await k.has('To be done by'); await k.click('To the tasks', 'dialog button'); await k.wait(800); must(k.page.url().includes(M + '/tasks'), 'the way to the tasks leads elsewhere: ' + k.page.url()) }, after: async (k) => { await k.api('DELETE', A + '/tasks/' + k.due) } },
  // the colour is found with sliders of our own, and is in the draft
  { name: 'colour', museum: 'hand-block', at: M + '/look', before: clear, test: async (k) => {
    const b = await k.page.$('.colourbox .colourdot'); must(b, 'no colour on this page'); await b.click(); await k.wait(300)
    const s = await k.page.$('.colourfloat input[type=range]'); must(s, 'no slider'); await s.focus(); for (let i = 0; i < 12; i++) await k.page.keyboard.press('ArrowRight')
    await k.page.screenshot({ path: k.out + '/colour-open-1440.png' }); await k.wait(2500); await k.quiet()
    const l = (await k.api('GET', A + '/changes?state=draft')).body.items; must(l.length === 1 && /^#[0-9a-f]{6}$/.test(l[0].after) && l[0].after !== l[0].before, 'the colour is not in the draft: ' + JSON.stringify(l)); await clear(k)
  } },
  { name: 'settings', museum: 'clay', at: '/m/clay/settings', test: async (k) => { await k.fill('Find a setting', 'flicker'); await k.has('found') } },
  { name: 'types', museum: 'hand-block', at: M + '/types' },
  { name: 'visitors', museum: 'hand-block', route: A + '/figures', at: M + '/visitors' },
  { name: 'comments', museum: 'hand-block', route: A + '/comments', at: M + '/visitors', act: async ({ click }) => click('Comments', '[role=tab]') },
  // two sculptures change places: one request, both drafts, and the museum's own check has nothing against them
  { name: 'plan-swap', museum: 'stone', at: '/m/stone/plan', test: async (k) => {
    const S = '/museums/stone', rows = async () => (await k.api('GET', S + '/records?type=sculptures&limit=200')).body.items.filter((r) => r.stand), m = (await k.api('GET', S + '/manifest')).body
    const free = (r) => m.stands.find((s) => s.id === r.stand && !s.reserved), [a, b] = (await rows()).filter((r, i, all) => free(r) && all.filter((x) => x.title === r.title).length === 1 && r.title.length > 6)
    await k.go('/m/stone/plan?stand=' + encodeURIComponent(b.stand)); await k.has('The stands are built into the rooms'); await k.fill('Put here', a.title); await k.wait(700); await k.click(a.title, '[role=option]'); await k.wait(1200); await k.quiet()
    await k.page.screenshot({ path: k.out + '/plan-swap-done-1440.png' }); const now = await rows(), at = (id) => now.find((r) => r.id === id).stand
    must(at(a.id) === b.stand && at(b.id) === a.stand, 'they did not change places: ' + [at(a.id), at(b.id), a.stand, b.stand].join(', ') + ' ' + (await k.text()).slice(-300))
    const open = (await k.api('GET', S + '/changes?state=draft&limit=200')).body.items, check = await k.api('POST', S + '/check', { ids: open.map((c) => c.id) }); must(check.body.ok, 'the museum refuses it: ' + JSON.stringify(check.body.problems.filter((p) => p.level === 'block')).slice(0, 400))
    for (const c of open.reverse()) await k.api('DELETE', S + '/changes/' + c.id)
  } },
  // an invented visitor asks to be forgotten; what another one wrote stays
  // the same for a museum with comments, enquiries and a bin: here the page is told the sentence in the server's place, since this server's lock is on clay
  { name: 'look-only-visitors', museum: 'hand-block', at: M + '/visitors', test: async (k) => {
    const says = 'Hand Block Printing can be looked at and drafted in. Nothing goes to its visitors from here yet: publishing has not been opened for it.'
    const gone = (await k.api('POST', A + '/tasks', { title: 'In the bin of a closed museum' })).body; await k.api('DELETE', A + '/tasks/' + gone.id)
    const told = await k.page.evaluateOnNewDocument((says) => {
      const real = window.fetch
      window.fetch = async (...a) => { const r = await real(...a); if (!/\/api\/museums$/.test(new URL(r.url).pathname) || !r.ok) return r; const b = await r.json(); for (const m of b.items) if (m.id === 'hand-block') m.lookOnly = says; return new Response(JSON.stringify(b), { status: 200, headers: { 'content-type': 'application/json' } }) }
    }, says)
    const off = /^(Hide|Show|Delete|Put on the wall|Do not show|Keep the note|Put back|Remove for good)$/, clean = async (where) => { await k.has(says); const l = (await k.page.$$eval('main button:not([role=combobox]), dialog button', (l) => l.map((e) => e.textContent.trim()))).filter((x) => off.test(x)); must(!l.length, where + ' still offers ' + l.join(', ')) }
    try {
      await k.go(M + '/visitors'); await k.click('Comments', '[role=tab]'); await k.quiet(); await k.has('An invented visitor'); await clean('Comments'); await k.page.screenshot({ path: k.out + '/look-only-comments-1440.png' })
      await k.click('Their prints', '[role=tab]'); await k.quiet(); await clean('Prints')
      await k.click('Orders', '[role=tab]'); await k.quiet(); await k.page.$eval('details.entry summary', (e) => e.click()); await k.wait(300); await k.has('Note for the team'); await clean('Enquiries'); await k.page.screenshot({ path: k.out + '/look-only-enquiries-1440.png' })
      await k.go(M + '/system'); await k.click('Bin'); await k.quiet(); await k.has('In the bin of a closed museum'); await k.has('Put back') /* a task is Sutradhar's own: the lock on the museum's visitors does not hold it */; await k.page.screenshot({ path: k.out + '/look-only-bin-1440.png' })
    } finally { await k.page.removeScriptToEvaluateOnNewDocument(told.identifier) }
  } },
  { name: 'erase', museum: 'hand-block', at: M + '/system', test: async (k) => {
    const all = async () => JSON.stringify((await k.api('GET', A + '/comments')).body) + JSON.stringify((await k.api('GET', A + '/enquiries')).body), other = async () => (await k.api('POST', A + '/visitors/person', { email: 'second.visitor@example.org' })).body.comments.length
    must((await all()).includes('An invented visitor') && (await other()) === 1, 'the invented visitors are not there')
    await k.click('Export or erase'); await k.fill('Their address', 'visitor@example.org'); await k.click('Look', 'dialog button'); await k.wait(500); await k.has('2 comments'); await k.has('1 enquiry'); await k.page.screenshot({ path: k.out + '/erase-found-1440.png' })
    await k.click('Erase it'); await k.wait(200); await k.page.screenshot({ path: k.out + '/erase-sure-1440.png' }); await k.click('Erase for good'); await k.wait(800); await k.quiet(); await k.has('Erased'); await k.page.screenshot({ path: k.out + '/erase-done-1440.png' })
    must(!(await all()).includes('An invented visitor') && (await other()) === 1, 'something of them is left, or the other one lost something')
  } },
  // a museum that can only be looked at and drafted in: the sentence stands there first, and what the server refuses is not offered
  { name: 'look-only', museum: 'clay', at: '/m/clay/publishing', before: async (k) => {
    const says = (await k.api('GET', '/museums')).body.items.find((m) => m.id === 'clay').lookOnly; must(typeof says === 'string' && says.length > 20, 'the server gives no sentence: ' + says)
    const r = (await k.api('GET', '/museums/clay/records?type=objects&limit=1')).body.items[0], t = (await k.api('GET', '/museums/clay/manifest')).body.types.find((x) => x.id === 'objects').titlePath
    const e = await k.api('POST', '/museums/clay/changes', { edits: [{ type: 'objects', id: r.id, path: t, value: 'Drafted, not published', base: r.base, ...(r.exhibition ? { exhibition: r.exhibition } : {}) }] }); must(e.status < 300 || e.status === 409, 'no draft can be written: ' + JSON.stringify(e.body).slice(0, 300))
  }, test: async (k) => {
    const says = (await k.api('GET', '/museums')).body.items.find((m) => m.id === 'clay').lookOnly, off = ['Publish now', 'Later', 'Upload', 'New folder', 'Export or erase one person’s data']
    for (const p of ['publishing', 'content', 'files', 'visitors', 'system']) {
      await k.go('/m/clay/' + p); await k.quiet(); await k.has(says)
      const there = await k.page.$$eval('button', (l) => l.map((e) => e.textContent.trim())); for (const o of off) must(!there.includes(o), p + ' still offers "' + o + '"')
      await k.page.screenshot({ path: k.out + '/look-only-' + p + '-1440.png' })
    }
    await k.go('/?all=1'); await k.click('Clay Traditions'); await k.wait(400); await k.has(says); await k.page.screenshot({ path: k.out + '/look-only-museums-1440.png' })
  } },
  // a task into the bin, back, and for good
  { name: 'bin', museum: 'hand-block', route: A + '/bin', at: M + '/system', before: async (k) => {
    const made = await k.api('POST', A + '/tasks', { title: 'Sweep the court' }); must(made.status < 300, 'no task: ' + JSON.stringify(made)); await k.api('DELETE', A + '/tasks/' + made.body.id)
  }, act: async ({ click }) => click('Bin'), test: async (k) => {
    const tasks = async () => (await k.api('GET', A + '/tasks')).body.items.filter((x) => x.title === 'Sweep the court'), bin = async () => (await k.api('GET', A + '/bin')).body.items.filter((x) => x.title === 'Sweep the court')
    must((await bin()).length === 1 && !(await tasks()).length, 'the deleted task is not in the bin')
    await k.click('Bin'); await k.click('Put back Sweep the court', 'dialog button'); must((await tasks()).length === 1 && !(await bin()).length, 'it was not put back')
    await k.api('DELETE', A + '/tasks/' + (await tasks())[0].id); await k.go(M + '/tasks'); await k.click('Bin'); await k.click('Remove for good: Sweep the court', 'dialog button')
    await k.page.screenshot({ path: k.out + '/bin-for-good-1440.png' }); must((await bin()).length === 1, 'it went without being asked about')
    await k.click('Remove for good', 'dialog .foot button'); await k.wait(500); must(!(await bin()).length && !(await tasks()).length, 'it is still there')
  } },
  { name: 'key', at: M + '/connections', act: async ({ click }) => click('Add a key of OpenAI') },
  { name: 'services', museum: 'hand-block', route: A + '/services', at: M + '/connections', test: async (k) => {
    for (const w of ['Services paid with a key', 'Anthropic', 'Google', 'are sent to']) await k.has(w)
    // a word that is no key is refused beside the field, and nothing leaves this server
    await k.click('Add a key of Anthropic'); await k.fill('Key', 'not-a-key'); await k.click('Try it and keep it'); await k.wait(500); await k.has('does not look like a key')
  } },
  // somebody who may change no key of the museum still sees who pays for what they start, and the way to their own
  { name: 'who-pays', museum: 'hand-block', route: A + '/services', at: M + '/connections', before: async (k) => {
    await k.play(WHO_PAYS); await k.api('POST', '/people', { pattern: ASKER, museum: 'hand-block', role: 'translator' }); must((await k.api('POST', '/auth/dev', { email: ASKER })).status < 300, 'they cannot sign in')
  }, act: async (k) => k.has('you pay, with your own key'), test: async (k) => {
    for (const w of ['the museum pays, with its key', 'paid with the key for all museums', 'an owner allowed it for another company', 'Paid by people with their own keys: ₹1,234.5 this month', 'For what you start, one of your own is enough']) await k.has(w)
    must(!(await k.page.evaluate(() => [...document.querySelectorAll('.companies button')].length)), 'a translator is offered the museum’s keys')
    await k.play(MY_KEYS); await k.go(M + '/connections'); await k.click('Your own keys', 'a'); await k.page.waitForSelector('#own-keys h3'); await k.wait(600)
    must(k.page.url().endsWith('/account#own-keys'), 'it leads to ' + k.page.url()); const top = await k.page.evaluate(() => document.querySelector('#own-keys').getBoundingClientRect().top); must(top >= 0 && top < 900, 'the part is out of sight: ' + top)
  }, after: async (k) => { await fresh(k); await k.api('PATCH', '/people', { pattern: ASKER, museum: 'hand-block', role: null }) } },
  { name: 'system', route: '/log', at: M + '/system', test: async (k) => {
    await k.click('Make one now'); await k.wait(800); must((await k.api('GET', A + '/copies')).body.items.length, 'no copy was made')
    await k.click('Make a key'); await k.fill('What is it for', 'A test'); await k.click('Make it', 'dialog .foot button'); await k.has('It is shown only now'); await k.click('Close', 'dialog button')
    must((await k.api('GET', A + '/read-keys')).body.items.some((x) => x.name === 'A test'), 'no key was made')
    const was = (await k.api('GET', A)).body.name
    await k.fill('Name', 'Hand Block, tried'); await k.click('Save'); must((await k.api('GET', A)).body.name === 'Hand Block, tried', 'the name was not kept')
    await k.api('PATCH', A, { name: was })
  } },
  { name: 'new', at: '/new' },
  // a museum made here, from its name to a published work: every step through the screens
  { name: 'made-here', at: '/new', test: async (k) => {
    await k.fill('Name', 'Weaving, tried'); await k.click('Create as a draft'); await k.wait(1500); await k.quiet()
    const W = '/museums/weaving-tried', V = '/m/weaving-tried'
    must((await k.api('GET', W)).status === 200, 'the museum was not made')
    await k.go(V + '/types'); await k.click('New type'); await k.fill('Name of one', 'Sari'); await k.fill('Name of many', 'Saris'); await k.click('Make it')
    await k.click('Add a field'); await k.fill('Name', 'Weave'); await k.choose('Kind', 'Choice from a list'); await k.fill('What can be chosen', 'Plain'); await k.click('Add', 'dialog .foot button')
    let m = (await k.api('GET', W + '/manifest')).body; must(m.types[0]?.fields.some((f) => f.path === 'weave' && f.options[0].value === 'plain'), 'the field is not there: ' + JSON.stringify(m.types))
    await k.go(V + '/languages'); await k.click('Add a language'); await k.choose('Language', 'Hindi'); await k.click('Add', 'dialog .foot button')
    await k.go(V + '/plan'); await k.click('Add a room'); await k.fill('Name', 'Hall'); await k.click('Add', 'dialog .foot button')
    await k.click('Add', 'button.new'); await k.click('A stand', '[role=menuitem]'); await k.fill('Name', 'By the door'); await k.click('Add', 'dialog .foot button')
    m = (await k.api('GET', W + '/manifest')).body
    must(m.stands[0]?.fits[0] === 'sari' && m.languages.length === 2 && m.types[0].fields[0].translations?.languages[0] === 'hi', 'room, stand or language is missing: ' + JSON.stringify([m.stands, m.languages]))
    await k.go(V + '/content'); await k.click('New ', 'button.new'); await k.fill('Title', 'Red sari'); await k.click('Make it as a draft'); await k.wait(1000); await k.quiet(); await k.has('Red sari')
    must((await k.api('GET', W + '/records/sari/red-sari')).body.published === null, 'visitors see the draft already')
    await k.go(V + '/publishing'); await k.click('Publish now', '#page button'); await k.wait(1500); await k.quiet()
    const r = (await k.api('GET', W + '/records/sari/red-sari')).body
    must(r.published?.title === 'Red sari', 'it was not published: ' + (await k.text()).slice(0, 600))
    for (const s of ['types', 'plan', 'languages', 'edit/sari/red-sari']) { await k.go(V + '/' + s); await k.page.screenshot({ path: k.out + '/made-here-' + s.replaceAll('/', '-') + '-1440.png', fullPage: true }) }
  } },
]

/** The seven screens that are judged first, and the ways between them. */
const FIRST = ['signin', 'signin-refused', 'door', 'museums', 'museums-sorted', 'today', 'today-dark', 'content', 'content-dark', 'content-table', 'content-changed', 'content-plan', 'content-open', 'content-open-dark', 'content-tray', 'content-tray-dark', 'content-agent', 'content-chosen', 'content-new', 'everything', 'everything-dark', 'everything-list', 'everything-fixed', 'everything-open', 'everything-line', 'colour', 'editor', 'editor-place', 'editor-museum', 'publishing', 'publishing-again', 'publishing-later', 'publishing-empty', 'history', 'people', 'people-one', 'people-add', 'walk-two-origins', 'walk-same-origin', 'review']
/** PART=core: those; PART=rest and PART=rest-2: all others, in two halves of about the same time. */
const HALF = scenes.findIndex((s) => s.name === 'links-planned')
export const inPart = (name, part) => !part || (FIRST.includes(name) ? 'core' : scenes.findIndex((s) => s.name === name) < HALF ? 'rest' : 'rest-2') === part
