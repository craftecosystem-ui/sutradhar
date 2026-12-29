/** Makers' stories: nothing without a consent, and when it is taken back the words leave everything: the site, what waits, old versions, agents. */
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { hashOf } from '../../src/server/auth/session'
import type { Db } from '../../src/server/db'
import { publishDue } from '../../src/server/museum/publish'
import { barred, printsOf } from '../../src/server/museum/consent'
import { findMuseum } from '../../src/server/museum/registry'
import { setReader } from '../../src/server/museum/site'
import { doWhatIsDue } from '../../src/server/museum/clock'
import { filesOf } from '../../src/server/museum/storage'
import type { Change, ConsentUse, MuseumCard, RecordAnswer, StoriesOff, Story } from '../../src/shared/types'
import { allowPage, base, grant, HOME, photograph, publish, realWorld, saidYes, settled, theirs } from './museums'
import { ask, OWNER, signIn } from './world'

const M = '/museums/hand-block', H = 'hand-block', EX = HOME[H]
const WORDS = 'My grandmother carved her first block from a broken door, and the whole street laughed at the crooked bird until it was printed.'
const HINDI = 'मेरी दादी ने अपना पहला ठप्पा एक टूटे दरवाज़े से तराशा था और पूरी गली उस टेढ़ी चिड़िया पर हँसी थी', SHORT = 'A grandmother, a door and a bird: how one block began in this street.'
let db: Db, me: string, curator: string, token: string, ids: string[] = [], n = 0
before(async () => {
  db = await realWorld(); me = await signIn(db, OWNER); await grant(db, 'curator@example.org', H, 'editor'); curator = await signIn(db, 'curator@example.org'); token = randomBytes(32).toString('base64url')
  await db.run(`INSERT INTO sd_tokens (id, person, email, client, app, hash, scopes, expires_at) SELECT $1, id, email, 'Test agent', 'x', $2, '["read","propose"]', now() + interval '1 hour' FROM users WHERE email = $3`, [randomUUID(), hashOf(token), OWNER])
  await allowPage(me, H, 'en')
  ids = (await ask('GET', `${M}/records?type=artworks&limit=8`, me)).body.items.map((x: { id: string }) => x.id)
})
after(() => db.close())
const agent = (method: string, path: string, body?: unknown) => ask(method, path, null, body, { authorization: `Bearer ${token}` })
const tell = (secret: string, method: string, path = '', body?: unknown, extra: Record<string, string> = {}) => ask(method, `/tell${path}`, null, body, { 'x-tell': secret, 'x-forwarded-for': `10.0.0.${++n}`, ...extra })
const send = (secret: string, key = `key-${++n}-aaaa`) => tell(secret, 'POST', `/stories?key=${key}&seconds=4`, Buffer.from('sound'), { 'content-type': 'audio/webm' })
const invite = async () => (await ask('POST', `${M}/invites`, me, { title: 'The first block', maker: 'Asha', lang: 'en', days: 7, ask: 'Asha at the museum, telephone 100' })).body as { invite: { id: string }; secret: string }
const yes = async (secret: string, uses: ConsentUse[]) => tell(secret, 'POST', '/consent', saidYes((await tell(secret, 'GET')).body, uses))
async function agreed(text = WORDS, uses: ConsentUse[] = ['site', 'agents']) {
  const i = await invite(); assert.equal((await yes(i.secret, uses)).status, 200); const { id } = (await send(i.secret)).body
  await ask('PATCH', `${M}/stories/${id}`, me, { text, state: 'shown' }); assert.equal((await tell(i.secret, 'POST', `/stories/${id}`, { yes: true, text })).status, 200); return { id: id as string, secret: i.secret, invite: i.invite.id }
}
const put = async (story: string, id: string, path = 'context') => ask('POST', `${M}/stories/${story}/put`, me, { type: 'artworks', id, path, base: await base(me, H, 'artworks', id) })
const out = async (r: { status: number; body: { changes: Change[] } }) => { assert.equal(r.status, 200, JSON.stringify(r.body)); const p = await publish(me, H, r.body.changes.map((c) => c.id)); assert.equal(p.status, 200, JSON.stringify(p.body)); return p.body.number as number }
const set = async (id: string, path: string, value: unknown, more: object = {}) => ask('POST', `${M}/changes`, me, { edits: [{ type: 'artworks', id, path, value, base: await base(me, H, 'artworks', id) }], ...more })
const now = async (id: string) => (await ask<RecordAnswer>('GET', `${M}/records/artworks/${id}`, me)).body.published as unknown as Record<string, unknown>
const off = async () => (await ask<StoriesOff>('GET', `${M}/stories/off`, me)).body.items
/** The museum's own rows but for its history of records, which is cleaned at once. */
const standing = (rows: string[]) => theirs(rows).filter((r) => !/^(content|market)_revisions /.test(r))
/** What visitors read: the stored records, and what is on show. */
const site = async () => JSON.stringify([await db.query('SELECT * FROM exhibitions'), await db.query('SELECT json FROM content_items'), await db.query('SELECT r.* FROM exhibition_releases r WHERE r.id = (SELECT max(x.id) FROM exhibition_releases x WHERE x.exhibition_id = r.exhibition_id)').catch(() => [])])
const has = (v: unknown, ...w: string[]) => w.some((x) => JSON.stringify(v).includes(x.slice(5, 45)))

test('without a consent nothing is kept; with one it is written down who agreed, when, to what, and who noted it', async () => {
  const i = await invite(), rows = async () => Number((await db.one<{ n: number }>('SELECT count(*) AS n FROM sd_stories'))!.n), was = await rows()
  assert.equal((await tell(i.secret, 'GET')).body.consent, null); let r = await send(i.secret); assert.deepEqual([r.status, r.body.error, await rows()], [409, 'no_consent', was])
  for (const b of [{}, { uses: ['all'], said: 'x' }, { uses: [], said: ' ' }]) assert.equal((await tell(i.secret, 'POST', '/consent', b)).status, 400); assert.equal((await tell(i.secret, 'POST', '/consent', { uses: ['site'], said: 'You may show it.' })).body.error, 'conflict'); assert.equal((await tell(i.secret, 'GET')).body.consent, null); const page = (await tell(i.secret, 'GET')).body; assert.equal((await tell(i.secret, 'POST', '/consent', { ...saidYes(page, ['site']), uses: ['site', 'voice'] })).body.error, 'conflict', 'other ticks than the words say'); assert.equal((await yes(i.secret, ['site'])).status, 200)
  const c = (await tell(i.secret, 'GET')).body.consent; assert.deepEqual([c.who, c.uses, c.how, c.said, c.by], ['Asha', ['site'], 'link', saidYes(page, ['site']).said, null]); assert.match(c.said, /☑ My words may be shown[^]*☐ My words may be translated[^]*telephone 100/); assert.ok(Date.now() - Date.parse(c.at) < 60_000); r = await send(i.secret); assert.equal(r.status, 201)
  // told to a person, who notes it
  const j = await invite(), P = `${M}/invites/${j.invite.id}/consent`; assert.equal((await ask('POST', P, me, { uses: [], said: 'By telephone' })).status, 400); assert.equal((await agent('POST', P, { uses: [], how: 'told', said: 'x' })).status, 403)
  const d = await ask('POST', P, me, { uses: ['voice'], how: 'told', said: 'By telephone, on Monday' }); assert.deepEqual([d.status, d.body.by, d.body.how], [200, OWNER, 'told']); assert.equal((await ask('POST', `/museums/stone/invites/${j.invite.id}/consent`, me, { uses: [], how: 'told', said: 'x' })).status, 404)
  const { id } = (await send(j.secret)).body; await ask('PATCH', `${M}/stories/${id}`, me, { text: WORDS, state: 'shown' }); await tell(j.secret, 'POST', `/stories/${id}`, { yes: true, text: WORDS }); r = await put(id, ids[0]); assert.deepEqual([r.status, r.body.error], [409, 'no_consent'])
  // one from before: kept, heard by people, and not touched
  await db.run('UPDATE sd_consents SET ended_at = now() WHERE invite = $1', [j.invite.id]); assert.equal((await ask('PATCH', `${M}/stories/${id}`, me, { text: 'Other' })).body.error, 'no_consent'); assert.equal((await put(id, ids[0])).body.error, 'no_consent')
  const mine = (await ask('GET', `${M}/stories`, me)).body.items as Story[]; assert.equal(mine.find((x) => x.id === id)!.consent, null); assert.equal((await agent('GET', `${M}/stories`)).body.items.length, 0)
})

test('the page is shut in a language until an owner has read its very words; taking back works in every state', async () => {
  const P = `${M}/tell-words`, all = async () => (await ask('GET', P, me)).body.items as { lang: string; sum: string; allowed: { by: string } | null }[], ask1 = (lang: string) => ask('POST', `${M}/invites`, me, { title: 'x', maker: 'y', lang, days: 7, ask: 'z' })
  assert.equal((await all()).find((x) => x.lang === 'hi')!.allowed, null); for (const l of ['hi', 'ta']) assert.deepEqual([(await ask1(l)).status, (await ask1(l)).body.error], [409, 'words_unread'], l)
  const { sum } = (await all()).find((x) => x.lang === 'hi')!; assert.equal((await ask('PUT', `${P}/hi`, curator, { sum })).status, 403); assert.equal((await agent('PUT', `${P}/hi`, { sum })).status, 403); assert.equal((await ask('PUT', `${P}/hi`, me, { sum: 'old' })).status, 409); assert.equal((await ask('PUT', `${P}/ta`, me, { sum })).status, 404)
  await allowPage(me, H, 'hi'); assert.equal((await all()).find((x) => x.lang === 'hi')!.allowed!.by, OWNER); assert.equal((await ask('GET', '/museums/clay/tell-words', me)).body.items.every((x: { allowed: null }) => x.allowed === null), true, 'each museum by itself')
  const { secret } = (await ask1('hi')).body; await yes(secret, ['listen']); const { id } = (await send(secret)).body
  // the words are others than the ones that were read
  await db.run("UPDATE sd_tell_words SET sum = 'other' WHERE museum = $1 AND lang = 'hi'", [H]); assert.equal((await all()).find((x) => x.lang === 'hi')!.allowed, null)
  const r = await tell(secret, 'GET'); assert.deepEqual([r.status, r.body.error, r.body.stories.length, r.body.lang, r.body.museum], [410, 'shut', 1, 'hi', H]); for (const x of [await send(secret), await tell(secret, 'POST', '/consent', { uses: [], said: 'x' }), await tell(secret, 'POST', `/stories/${id}`, { yes: true, text: 'x' })]) assert.equal(x.body.error, 'shut')
  assert.equal((await tell(secret, 'DELETE', `/stories/${id}`)).status, 200); assert.equal((await tell(secret, 'DELETE', '/consent')).status, 200)
})

test('told in person: no link, in any language, and a person notes the consent and the answer', async () => {
  const r = await ask('POST', `${M}/invites`, me, { title: 'At the table', maker: 'Asha', lang: 'bn', link: false }), P = `${M}/invites/${r.body.invite.id}`, T = 'We washed the cloth in the river.'; assert.deepEqual([r.status, r.body.secret, r.body.invite.link], [201, null, false]); assert.equal((await tell(`none:${r.body.invite.id}`, 'GET')).status, 404)
  const words = (key: string, text: unknown = T) => ask('POST', `${P}/stories?key=${key}`, me, { text }); assert.equal((await words('told-0001')).body.error, 'no_consent'); await ask('POST', `${P}/consent`, me, { uses: ['site', 'agents'], how: 'told', said: 'At the table' })
  const a = await words('told-0001'); assert.equal(a.status, 201); assert.deepEqual([(await words('told-0001')).body.id, (await words('told-0002', ' ')).status], [a.body.id, 400]); assert.equal((await ask('GET', `${M}/stories/${a.body.id}/sound`, me)).status, 404)
  const s = await ask('POST', `${P}/stories?key=told-0003&seconds=4`, me, Buffer.from('sound'), { 'content-type': 'audio/webm' }); assert.equal(s.status, 201); assert.equal((await ask('GET', `${M}/stories/${s.body.id}/sound`, me)).status, 200); assert.equal((await agent('POST', `${P}/stories?key=told-0004`, { text: T })).status, 403)
  const answer = (b: object) => ask('POST', `${M}/stories/${a.body.id}/answer`, me, { yes: true, text: T, how: 'told', said: 'She nodded', ...b }); assert.deepEqual([(await answer({ text: 'Other' })).status, (await answer({ how: 'link' })).status, (await answer({ said: '' })).status, (await agent('POST', `${M}/stories/${a.body.id}/answer`, {})).status], [409, 400, 400, 403])
  const ok = await answer({}); assert.deepEqual([ok.body.state, ok.body.answer], ['yes', { how: 'told', said: 'She nodded', by: OWNER }]); assert.equal((await answer({ yes: false })).status, 409)
  const seen = (await agent('GET', `${M}/stories`)).body.items.find((x: Story) => x.id === a.body.id); assert.equal(seen.text, T); assert.ok(!JSON.stringify(seen).includes(OWNER)); assert.equal((await put(a.body.id, ids[6])).status, 200)
  assert.equal((await ask('PATCH', `${M}/stories/${a.body.id}`, me, { text: 'Changed' })).body.answer, null); assert.equal((await ask('DELETE', `${M}/stories/${a.body.id}/consent`, me)).status, 200)
})

test('taken back: every place, translation, recording and summary; what waits; what is old; agents; and never a word on the site about it', async () => {
  const s = await agreed(), [a, b, c, d, e] = ids, before = await now(a)
  assert.equal(((await agent('GET', `${M}/stories`)).body.items as Story[]).filter((x) => x.id === s.id).length, 1)
  const zero = (await ask('GET', `${M}/batches`, me)).body.items[0]?.number ?? 0
  const first = await out(await put(s.id, a)); assert.equal((await now(a)).context, WORDS); const t = (await findMuseum(db, H)).manifest!.types.find((x) => x.id === 'artworks')!, at = { type: 'artworks', exhibition: EX, id: a }
  assert.match((await barred(db, H, at, t, 'context', 'translate'))!, /not agreed to translations/); assert.match((await barred(db, H, at, t, 'i18n.hi.context', 'voice'))!, /not agreed that it is read aloud/); assert.equal(await barred(db, H, at, t, 'title', 'voice'), null)
  await out(await set(a, 'i18n.hi.context', HINDI)); await out(await set(b, 'description', SHORT, { stories: [s.id] })); const full = await out(await set(a, 'title', 'The bird block')); assert.equal((await set(b, 'title', 'x', { stories: ['nobody'] })).status, 404)
  // and a recording that was made of it
  await db.run("INSERT INTO media (id, folder, stored_name, filename, mime, size, created_at, site) VALUES ('sound-1', 'audio', 'bird-1.mp3', 'The bird.mp3', 'audio/mpeg', 5, now(), $1)", [H]); await db.run("INSERT INTO sd_made (museum, file, how, service, model, type, item, exhibition, path, hash, job) VALUES ($1, 'sound-1', 'voice', 'x', 'y', 'artworks', $2, $3, 'context', 'h', 'j')", [H, a, EX])
  // copied by hand, with a word of one's own around it
  await out(await set(c, 'context', `As Asha told us: ${WORDS} We thank her.`))
  // what waits, one that was planned, and an agent's own conversation
  const waits = await set(d, 'context', WORDS); assert.equal(waits.status, 200); const later = await set(e, 'title', 'Something else'), chk = await ask('POST', `${M}/check`, me, { ids: [later.body.changes[0].id] }), plan = await ask('POST', `${M}/publish`, me, { ids: [later.body.changes[0].id], digest: chk.body.digest, at: new Date(Date.now() + 3600_000).toISOString() }); assert.equal(plan.status, 200, JSON.stringify(plan.body))
  // one over all museums, asked in another: it has read what stands on this one's site
  await db.run("INSERT INTO sd_jobs (id, museum, home, request, state, by_email, own, steps) VALUES ('job-wide', '*', 'stone', 'x', 'done', $1, true, $2)", [OWNER, JSON.stringify([{ at: '2026-12-25', text: `There it says: ${WORDS}` }])]); await db.run("INSERT INTO sd_runs (job, museum, person, messages, talk, plan) VALUES ('job-wide', 'stone', 'x', $1, $2, $3)", [JSON.stringify([{ role: 'user', content: WORDS }]), JSON.stringify([{ by: 'agent', who: 'x', at: '2026-12-25', text: `There it says: ${WORDS}` }]), JSON.stringify([{ text: WORDS, done: true }])])
  await db.run("INSERT INTO sd_jobs (id, museum, request, state, by_email, own) VALUES ('job-heard', $1, 'x', 'paused', $2, true)", [H, OWNER]); await db.run("INSERT INTO sd_runs (job, museum, person, messages, talk) VALUES ('job-heard', $1, 'x', $2, $3)", [H, JSON.stringify([{ role: 'user', content: [{ type: 'tool_result', content: [{ type: 'text', text: JSON.stringify({ items: [{ text: WORDS }] }) }] }] }]), JSON.stringify([{ by: 'agent', who: 'x', at: '2026-12-25', text: `She said: ${WORDS}` }])])

  await ask('DELETE', `${M}/invites/${s.invite}`, me); const ended = await tell(s.secret, 'GET'); assert.equal(ended.status, 410); assert.deepEqual([ended.body.stories.length, ended.body.lang, ended.body.museum], [1, 'en', H]); const was = await photograph(db)
  assert.equal((await tell(s.secret, 'DELETE', `/stories/${s.id}`)).status, 200, 'also when the link has ended')
  const still = await photograph(db); for (const m of ['clay', 'stone', 'hand-block', 'metal']) assert.deepEqual(standing(still[m]), standing(was[m]), 'the site waits for a person')
  assert.equal((await db.query('SELECT 1 FROM sd_stories WHERE id = $1', [s.id])).length, 0); assert.ok(!has(await db.query('SELECT * FROM sd_story_ends'), WORDS, HINDI, SHORT), 'only sums are kept')
  assert.equal((await db.one<{ state: string }>('SELECT state FROM sd_changes WHERE id = $1', [waits.body.changes[0].id]))!.state, 'undone')
  assert.ok(!has(await db.query("SELECT r.messages, r.talk, r.plan, j.steps FROM sd_runs r JOIN sd_jobs j ON j.id = r.job WHERE j.id = 'job-wide'"), WORDS), 'also where it was read from another museum')
  assert.ok(!has(await db.query("SELECT messages, talk FROM sd_runs WHERE job = 'job-heard'"), WORDS)); assert.equal((await db.one<{ state: string }>("SELECT state FROM sd_jobs WHERE id = 'job-heard'"))!.state, 'stopped')

  // the urgent task, without the words
  assert.equal((await ask<MuseumCard>('GET', M, curator)).body.takeOff, 1); const o = await off(); assert.equal(o.length, 1); assert.ok(!has(o, WORDS, HINDI, SHORT)); assert.deepEqual([o[0].title, o[0].by], ['The first block', null]); assert.deepEqual(o[0].drops, [{ file: 'sound-1', name: 'The bird.mp3' }])
  assert.deepEqual(o[0].places.map((x) => [x.id, x.path, x.kind]).sort(), [[a, 'context', 'words'], [b, 'description', 'summary']].sort()); assert.deepEqual(o[0].maybe.map((x) => [x.id, x.path]), [[c, 'context']]); assert.equal((await agent('GET', `${M}/stories/off`)).status, 403)

  // who sees them still: agents nowhere; a person where it stands now, nobody in what is old
  for (const p of [`/records/artworks/${a}`, '/records?type=artworks', `/history?type=artworks&id=${a}`, '/changes?state=published,undone']) assert.ok(!has((await agent('GET', `${M}${p}`)).body, WORDS, HINDI, SHORT), p)
  assert.ok(!has((await agent('GET', '/search?q=grandmother')).body, WORDS, SHORT)); assert.ok(has((await ask('GET', `${M}/records/artworks/${a}`, curator)).body.published, WORDS))
  const old = (await ask('GET', `${M}/history?type=artworks&id=${a}`, curator)).body; assert.ok(!has(old, WORDS, HINDI)); assert.match(JSON.stringify(old), /A story stood here\. It was taken back on 20\d\d-\d\d-\d\d by the maker\./); assert.ok(!has((await ask('GET', `${M}/changes?state=published,undone`, curator)).body, WORDS, HINDI, SHORT))
  const mine = (await ask('GET', `${M}/history?type=artworks&id=${a}`, me)).body; assert.ok(!has(mine, WORDS, HINDI)); assert.match(JSON.stringify(mine), /A story stood here/)
  // nothing brings them back, and the note itself is no text for the museum
  for (const v of [WORDS, `Again: ${WORDS}`, 'A story stood here. It was taken back on 2026-12-25 by the maker.']) { const r = await set(e, 'context', v); assert.deepEqual([r.status, r.body.error], [409, 'taken_back'], v) }
  assert.equal((await agent('POST', `${M}/changes`, { why: 'x', edits: [{ type: 'artworks', id: a, exhibition: EX, path: 'i18n.bn.context', value: 'Something new', base: await base(me, H, 'artworks', a) }] })).body.error, 'taken_back')

  // the button: only that, as one publication
  assert.equal((await ask('POST', `${M}/stories/off`, curator)).status === 403, false, 'an editor may publish'); let gone = await now(a)
  for (let i = 0; i < 100 && gone.context; i++) { await new Promise((ok) => setTimeout(ok, 50)); gone = await now(a) }
  assert.equal(gone.context, undefined); assert.ok(!has(gone, HINDI)); assert.equal(gone.title, 'The bird block'); assert.equal((await now(b)).description, undefined); assert.equal((await ask<MuseumCard>('GET', M, me)).body.takeOff, 0); assert.ok(has(await now(c), WORDS), 'for this one a person has to say it')
  assert.deepEqual((await off()).map((x) => [x.places.length, x.drops.length, x.maybe.length]), [[0, 1, 1]], 'the recording is still in the library'); await db.run("DELETE FROM media WHERE id = 'sound-1'")
  // the hand-made copy: not from it, then from it
  const P = `${M}/stories/${s.id}/places`, body = { type: 'artworks', id: c, path: 'context', kind: 'copy' }; assert.equal((await ask('POST', P, me, { ...body, from: false })).status, 200); assert.equal((await off()).length, 0)
  assert.equal((await ask('POST', P, me, { ...body, from: true })).status, 200); assert.equal((await off())[0].places[0].id, c); assert.equal((await ask('POST', `${M}/stories/off`, me)).body.batches.length >= 1, true); for (let i = 0; i < 100 && (await now(c)).context; i++) await new Promise((ok) => setTimeout(ok, 50))
  assert.ok(!has(await site(), WORDS, HINDI, SHORT)); assert.ok(!(await site()).includes('A story stood here')); assert.equal((await off()).length, 0)

  // what was planned before goes out as it was planned
  await db.run("UPDATE sd_batches SET planned_for = now() - interval '1 minute' WHERE museum = $1 AND number = $2", [H, plan.body.number]); assert.deepEqual((await publishDue(db)).map((x) => x.state), ['published'])
  // and putting back what was on show then, or a version, brings everything but the words
  const v = (await ask('GET', `${M}/history?type=artworks&id=${a}`, me)).body.items as { rev: number; item: Record<string, unknown> | null }[], rev = v.find((x) => String(x.item?.context).startsWith('A story stood here'))!.rev
  const r = await ask('POST', `${M}/changes`, me, { edits: [{ type: 'artworks', id: a, op: 'restore', value: rev, base: await base(me, H, 'artworks', a) }] }); assert.ok(r.status === 200 && !has(r.body, WORDS, HINDI), JSON.stringify(r.body).slice(0, 300)); if (r.body.changes.length) await ask('DELETE', `${M}/changes/${r.body.changes[0].id}`, me)
  for (const x of [full, first]) { const back = await ask('POST', `${M}/batches/${x}/back`, me); assert.ok([200, 202, 409].includes(back.status), JSON.stringify(back.body)); for (let i = 0; i < 100 && back.status === 202 && (await ask('GET', `${M}/batches`, me)).body.items.some((y: { checking: boolean }) => y.checking); i++) await new Promise((ok) => setTimeout(ok, 50)); assert.ok(!has(await site(), WORDS, HINDI, SHORT), `after ${x}`) }
  void zero; void before
})

test('another publication takes them along, and tells whoever publishes', async () => {
  const s = await agreed('When the monsoon came every colour ran together on the wet cloth, and we sold it as a new pattern.'), [, , , , , f, g] = ids; await out(await put(s.id, f)); assert.equal((await ask('DELETE', `${M}/stories/${s.id}/consent`, curator)).status, 200); assert.equal((await off())[0].by, 'curator@example.org')
  const x = await set(g, 'title', 'Another title'), c = await ask('POST', `${M}/check`, me, { ids: x.body.changes.map((y: Change) => y.id) }); assert.ok(c.body.problems.some((p: { level: string; message: string }) => p.level === 'warn' && /leave the site with this/.test(p.message))); assert.deepEqual(c.body.records.map((y: { id: string }) => y.id).sort(), [f, g].sort())
  await out(x as never); assert.equal((await now(f)).context, undefined); assert.equal((await now(g)).title, 'Another title'); assert.equal((await off()).length, 0)
})

test('somebody wrote something else there since: that stays. The whole consent taken back takes all its stories', async () => {
  const s = await agreed('The river near our house was blue on the days when my father washed the indigo cloth.'), f = ids[5]; await out(await put(s.id, f)); await out(await set(f, 'context', 'Printed in Bagru around 1990.'))
  assert.equal((await send(s.secret)).status, 201); assert.equal((await tell(s.secret, 'DELETE', '/consent')).status, 200); assert.equal((await db.query('SELECT 1 FROM sd_stories WHERE invite = $1', [s.invite])).length, 0); assert.equal((await tell(s.secret, 'GET')).body.consent, null); assert.equal((await send(s.secret)).body.error, 'no_consent')
  assert.equal((await off()).length, 0); assert.equal((await now(f)).context, 'Printed in Bagru around 1990.')
  // the addresses of two files begin alike and are not the same
  const u = (x: string) => `https://files.example.org/bucket-of-the-museums/ap-south-1/hand-block/uploads/2026/12/25/${x}.mp3`, p = new Set(printsOf(u('a'))); assert.ok(printsOf(u('b')).every((y) => !p.has(y)))
})

type Tour = { stops: { text: string; narrationAudio?: Record<string, string> }[] }
test('a recording on show and a picture go by the same press; a safety copy brings nothing back', async () => {
  const T = 'In the first rains we closed the shop, and my uncle taught us to mix the black from iron and old sugar.', s = await agreed(T), stood = async () => (await ask<RecordAnswer>('GET', `${M}/records/tour/tour`, me)).body, first = (await stood()).published as unknown as Tour
  const edit = async (type: string, id: string, path: string, value: unknown) => ask('POST', `${M}/changes`, me, { edits: [{ type, id, path, value, base: await base(me, H, type, id) }] }), was = first.stops[0].text
  await out(await ask('POST', `${M}/stories/${s.id}/put`, me, { type: 'tour', id: 'tour', path: 'stops[0].text', base: (await stood()).base }))
  // the machine's voice of it, and a picture of the person
  const file = async (id: string, mime: string) => { const [folder, end] = mime === 'image/jpeg' ? ['artworks', 'jpg'] : ['audio', 'mp3']; await db.run('INSERT INTO media (id, folder, stored_name, filename, mime, size, created_at, site) VALUES ($1, $2, $3, $3, $4, 5, now(), $5)', [id, folder, `${id}.${end}`, mime, H]); return filesOf(H)!.urlOf(`${folder}/${id}.${end}`) }
  const voice = await file('uncle-voice', 'audio/mpeg'), face = await file('uncle-face', 'image/jpeg'); await db.run("INSERT INTO sd_made (museum, file, how, service, model, type, item, exhibition, path, hash, job) VALUES ($1, 'uncle-voice', 'voice', 'x', 'y', 'tour', 'tour', $2, 'stops[0].text', 'h', 'j')", [H, EX])
  await out(await edit('tour', 'tour', 'stops[0].narrationAudio.en', voice)); await out(await edit('artworks', ids[7], 'highRes', face)); assert.equal((await ask('POST', `${M}/stories/${s.id}/places`, me, { type: 'artworks', id: ids[7], path: 'highRes', kind: 'picture', from: true })).status, 200)
  const copy = await ask('POST', `${M}/copies`, me); assert.ok((await site()).includes(voice) && (await site()).includes(face))
  assert.equal((await tell(s.secret, 'DELETE', '/consent')).status, 200)
  assert.deepEqual((await off())[0].places.map((x) => x.path).sort(), ['highRes', 'stops[0].text'])
  const p = await ask('POST', `${M}/stories/off`, me); assert.equal(p.status, 200, JSON.stringify(p.body)); for (const x of p.body.batches) await settled(me, H, { ...p, status: 202, body: x })
  assert.deepEqual((await off())[0].drops.map((x) => x.file).sort(), ['uncle-face', 'uncle-voice'], 'both are still in the library')
  const left = await site(); assert.ok(!left.includes(voice), 'the voice'); assert.ok(!left.includes(face), 'the picture'); assert.ok(!has(left, T)); const now1 = (await stood()).published as unknown as Tour; assert.equal(now1.stops.length, first.stops.length); assert.deepEqual(now1.stops.slice(1), first.stops.slice(1)); assert.equal(now1.stops[0].text, was, 'a stop needs a text: the one from before the story')
  await out(await edit('artworks', ids[7], 'title', 'After the copy'))
  // the copy from before
  for (const x of (await ask('GET', `${M}/changes?state=draft`, me)).body.items as Change[]) await ask('DELETE', `${M}/changes/${x.id}`, me)
  const back = await ask('POST', `${M}/copies/${copy.body.id}/back`, me); assert.equal(back.status, 200, JSON.stringify(back.body).slice(0, 500)); for (const w of [T, voice, face]) assert.ok(!JSON.stringify(back.body).includes(w), w)
  await out(back); assert.equal(((await stood()).published as unknown as Tour).stops[0].text, was, 'what stands there now stays'); assert.notEqual((await now(ids[7])).title, 'After the copy'); for (const w of [T, voice, face]) assert.ok(!(await site()).includes(w), w)
  assert.equal((await db.query('SELECT 1 FROM sd_stories WHERE invite = $1', [s.invite])).length, 0); assert.equal((await db.query('SELECT 1 FROM sd_consents WHERE invite = $1 AND ended_at IS NULL', [s.invite])).length, 0)
})

test('under the lock: the one press passes, takes nothing else along, says so in the history, and nothing can be sent with it', async () => {
  const S = '/museums/stone', T = 'We cut the first stone of the temple tank at night, by lamps, because the day was too hot for iron.', EXS = HOME.stone, type = 'sculptures'
  const t = (await findMuseum(db, 'stone')).manifest!.types.find((x) => x.id === type)!, path = t.fields.find((f) => f.control === 'longtext' && !f.required && !/[.[]/.test(f.path))!.path, [a, b] = (await ask('GET', `${S}/records?type=${type}&limit=5`, me)).body.items.map((x: { id: string }) => x.id) as string[]
  const inv = (await ask('POST', `${S}/invites`, me, { title: 'The tank', maker: 'Asha', lang: 'en', link: false })).body.invite.id; await ask('POST', `${S}/invites/${inv}/consent`, me, { uses: ['site'], how: 'told', said: 'At the table' })
  const id = (await ask('POST', `${S}/invites/${inv}/stories?key=tank-0001`, me, { text: T })).body.id; assert.equal((await ask('POST', `${S}/stories/${id}/answer`, me, { yes: true, text: T, how: 'told', said: 'Yes' })).status, 200)
  const p = await ask('POST', `${S}/stories/${id}/put`, me, { type, id: a, path, base: await base(me, 'stone', type, a) }); assert.equal(p.status, 200, JSON.stringify(p.body)); assert.equal((await publish(me, 'stone', p.body.changes.map((c: Change) => c.id))).status, 200)
  // the museum's own studio has begun something in this work and in another, and has not published it
  const live = async () => (await db.query<{ json: { content?: { pieces: Record<string, unknown>[] } } }>("SELECT json FROM content_items WHERE exhibition_id = $1 AND json ? 'content' ORDER BY id DESC LIMIT 1", [EXS]))[0].json.content!, was = await live(); assert.ok(JSON.stringify(was).includes(T))
  const row = async (x: string) => (await db.query<{ json: Record<string, unknown> }>("SELECT json FROM content_items WHERE exhibition_id = $1 AND id = $2 AND NOT json ? 'content'", [EXS, x]))[0].json
  for (const x of [a, b]) await db.run("UPDATE content_items SET json = jsonb_set(json, '{title}', '\"Begun in the studio\"') WHERE exhibition_id = $1 AND id = $2 AND NOT json ? 'content'", [EXS, x])
  const wait = await ask('POST', `${S}/changes`, me, { edits: [{ type, id: b, path, value: 'A new value', base: await base(me, 'stone', type, b) }] }); assert.equal(wait.status, 200); const [rowA, rowB] = [await row(a), await row(b)]
  process.env.SUTRADHAR_LOOK_ONLY = 'stone, metal'
  try {
    assert.equal((await ask('DELETE', `${S}/stories/${id}/consent`, me)).status, 200); assert.equal((await ask<MuseumCard>('GET', S, me)).body.takeOff, 1); assert.equal((await ask('POST', `${S}/stories/${id}/confirm`, me)).status, 409, 'not before the press'); assert.deepEqual((await ask<StoriesOff>('GET', `${S}/stories/off`, me)).body.items.find((x) => x.story === id)!.stood, [])
    // when an agent was last here is written down once a minute: not while the two pictures are compared, however slow the machine
    await db.run("UPDATE sd_tokens SET last_used = now() + interval '1 hour'"); const before = await photograph(db)
    for (const x of [{ ids: [wait.body.changes[0].id] }, { type, id: a, path, value: 'Something new' }, { places: [{ type, id: b, path }] }, { note: 'x' }]) assert.equal((await ask('POST', `${S}/stories/off`, me, x)).status, 400, JSON.stringify(x))
    assert.equal((await agent('POST', `${S}/stories/off`)).status, 403); assert.equal((await publish(me, 'stone', [wait.body.changes[0].id])).body.error, 'look_only'); assert.deepEqual(await photograph(db), before)
    const r = await ask('POST', `${S}/stories/off`, me); assert.equal(r.status, 200, JSON.stringify(r.body)); assert.match(r.body.look, /please look there whether the words are gone/); await settled(me, 'stone', { ...r, status: 202, body: r.body.batches[0] })
    // to the letter what was on show, without the words
    const strip = (x: Record<string, unknown>) => { const { [path]: _, ...rest } = x; return rest }, now = await live(); assert.deepEqual({ ...now, pieces: now.pieces.map((x) => (x.id === a ? strip(x) : x)) }, { ...was, pieces: was.pieces.map((x) => (x.id === a ? strip(x) : x)) }); assert.equal(now.pieces.find((x) => x.id === a)![path], undefined)
    assert.deepEqual(await row(a), strip(rowA)); assert.deepEqual(await row(b), rowB)
    const after = await photograph(db); for (const m of ['clay', 'hand-block', 'metal']) assert.deepEqual(after[m], before[m], m); assert.equal((await db.one<{ state: string }>('SELECT state FROM sd_changes WHERE id = $1', [wait.body.changes[0].id]))!.state, 'draft')
    const line = (await ask('GET', '/log?museum=stone', me)).body.items.map((x: { line: string }) => x.line).find((x: string) => /Passed the lock/.test(x)); assert.ok(line && /because a maker took back a story/.test(line) && !line.includes('temple tank at night'), line)
    // it does not close by itself: a person looks at the site and says so, and Sutradhar's own look stands beside that
    const card = async () => (await ask<MuseumCard>('GET', S, me)).body.takeOff, it = async () => (await ask<StoriesOff>('GET', `${S}/stories/off`, me)).body.items.find((x) => x.story === id), look = async () => (await ask('POST', `${S}/stories/${id}/look`, me)).body
    assert.deepEqual([(await it())!.confirm, (await it())!.look, (await it())!.places, await card()], [true, null, [], 1])
    assert.deepEqual((await it())!.stood.map((x) => [x.type, x.id, x.exhibition, x.path]), [[type, a, EXS, path]]); assert.ok((await it())!.stood[0].title && !has(await it(), T))
    let asked: string[] = [], site: unknown = was; setReader(async (u) => { asked.push(u); if (site instanceof Error) throw site; return site })
    await doWhatIsDue(db); const found = (await it())!.look!; assert.equal(asked.length, 1); assert.match(asked[0], /^https:\/\/[^/]+\/api\/stone\/content\?exhibition=stone-mountain$/)
    assert.equal(found.state, 'found'); assert.deepEqual(found.found, [{ url: asked[0], path: `pieces[${was.pieces.findIndex((x) => x.id === a)}].${path}` }]); assert.ok(!has(found, T)); assert.equal(await card(), 1)
    asked = []; await doWhatIsDue(db); assert.equal(asked.length, 0, 'once an hour'); site = new Error('no answer'); assert.equal((await look()).state, 'unread')
    site = { pieces: now.pieces.filter((x) => x.id !== a) }; const part = await look(); assert.equal(part.state, 'unread', 'a work that is not in it was not looked at'); assert.match(part.said, /Not everything could be read/)
    // an address inside our own network, or without https, is not even asked
    const home = (await db.one<{ address: string | null }>("SELECT address FROM sd_museums WHERE id = 'stone'"))?.address ?? null; asked = []
    for (const address of ['https://127.0.0.1', 'https://169.254.169.254', 'https://[::1]', 'https://localhost', 'http://example.org']) { assert.equal((await ask('PATCH', S, me, { address })).status, 200, address); assert.deepEqual([(await look()).state, asked], ['unread', []], address) }
    assert.equal((await ask('PATCH', S, me, { address: home })).status, 200)
    site = now; assert.deepEqual([(await look()).state, (await it())!.look!.state, await card()], ['gone', 'gone', 1]); await db.run("UPDATE sd_site_checks SET looked = jsonb_set(looked, '{at}', '\"2026-01-01T00:00:00.000Z\"')"); await doWhatIsDue(db); assert.deepEqual([(await it())!.confirm, await card()], [true, 1])
    site = was; assert.equal((await look()).state, 'found'); assert.equal((await agent('POST', `${S}/stories/${id}/confirm`)).status, 403); assert.equal((await agent('POST', `${S}/stories/${id}/look`)).status, 403); assert.ok(await it())
    assert.equal((await ask('POST', `${S}/stories/${id}/confirm`, me)).status, 200); assert.deepEqual([await it(), await card()], [undefined, 0]); assert.equal((await ask('POST', `${S}/stories/${id}/confirm`, me)).status, 409)
    const said = (await ask('GET', '/log?museum=stone', me)).body.items.find((x: { line: string }) => /confirmed that what came from the story “The tank” is gone/.test(x.line)); assert.ok(said && /still found at https:/.test(said.line) && !has(said, T), JSON.stringify(said)); assert.ok(JSON.stringify(said).includes(OWNER) && said.at)
  } finally { delete process.env.SUTRADHAR_LOOK_ONLY; setReader(async () => { throw new Error('no net in tests') }) }
})

test('a thing for sale: what is on show loses the words, what the studio has begun stays a draft, and a text it needs is the one from before', async () => {
  const S = '/museums/stone', T = 'My brother turned this bowl on the last evening before the wheel broke and never made another one like it.', at = { type: 'listings', id: 'old' }, both = async () => (await db.one<{ draft: Record<string, unknown>; live: Record<string, unknown> }>("SELECT draft, live FROM market_listings WHERE site = 'stone' AND id = 'old'"))!, old = (await both()).draft.description
  const inv = (await ask('POST', `${S}/invites`, me, { title: 'The bowl', maker: 'Asha', lang: 'en', link: false })).body.invite.id; await ask('POST', `${S}/invites/${inv}/consent`, me, { uses: ['site'], how: 'paper', said: 'A letter' })
  const id = (await ask('POST', `${S}/invites/${inv}/stories?key=bowl-0001`, me, { text: T })).body.id; await ask('POST', `${S}/stories/${id}/answer`, me, { yes: true, text: T, how: 'paper', said: 'In the letter' })
  const p = await ask('POST', `${S}/stories/${id}/put`, me, { ...at, path: 'description', base: await base(me, 'stone', 'listings', 'old') }); assert.equal(p.status, 200, JSON.stringify(p.body)); const r = await publish(me, 'stone', p.body.changes.map((c: Change) => c.id)); assert.equal(r.status, 200, JSON.stringify(r.body)); const was = await both(); assert.equal(was.live.description, T)
  await db.run("UPDATE market_listings SET draft = jsonb_set(draft::jsonb, '{title}', '\"Begun in the studio\"') WHERE site = 'stone' AND id = 'old'"); await ask('DELETE', `${S}/stories/${id}/consent`, me)
  const o = await ask('POST', `${S}/stories/off`, me); assert.equal(o.status, 200, JSON.stringify(o.body)); assert.equal(o.body.look, null); await settled(me, 'stone', { ...o, status: 202, body: o.body.batches[0] })
  const now = await both(); assert.deepEqual(now.live, { ...was.live, description: old }); assert.deepEqual(now.draft, { ...was.draft, title: 'Begun in the studio', description: old })
})

test('under the lock: what the museum has emptied itself still waits for a person; what was only a draft does not; an open museum asks nobody', async () => {
  await allowPage(me, 'stone', 'en')
  const S = '/museums/stone', at = { type: 'listings', id: 'old' }, link = async (title: string, T: string) => { const i = (await ask('POST', `${S}/invites`, me, { title, maker: 'Asha', lang: 'en', days: 7, ask: 'Asha' })).body, extra = { 'x-tell': i.secret }; await ask('POST', '/tell/consent', null, saidYes((await ask('GET', '/tell', null, undefined, extra)).body, ['site']), extra); const id = (await ask('POST', `${S}/invites/${i.invite.id}/stories?key=${title}-0001`, me, { text: T })).body.id; assert.equal((await ask('POST', `${S}/stories/${id}/answer`, me, { yes: true, text: T, how: 'told', said: 'Yes' })).status, 200); const p = await ask('POST', `${S}/stories/${id}/put`, me, { ...at, path: 'description', base: await base(me, 'stone', 'listings', 'old') }); assert.equal(p.status, 200, JSON.stringify(p.body)); return { id, extra, ids: p.body.changes.map((c: Change) => c.id) as string[] } }
  const items = async () => (await ask<StoriesOff>('GET', `${S}/stories/off`, me)).body.items.map((x) => [x.story, x.confirm, x.places.length])
  for (const [title, shown, shut, words] of [['draft', false, true, 'My aunt turned this bowl in the winter when the river froze and nobody could fetch clay.'], ['open', true, false, 'Seven neighbours carried the kiln door up the hill because the cart had lost a wheel.'], ['shown', true, true, 'Rain came through the roof that night, so we glazed under umbrellas and laughed until morning.']] as const) {
    const x = await link(title, words)
    if (shown) { assert.equal((await publish(me, 'stone', x.ids as never)).status, 200); await db.run("UPDATE market_listings SET draft = jsonb_set(draft::jsonb, '{description}', '\"Written anew\"'), live = jsonb_set(live::jsonb, '{description}', '\"Written anew\"') WHERE site = 'stone' AND id = 'old'") }
    if (shut) process.env.SUTRADHAR_LOOK_ONLY = 'stone, metal'
    try { const r = await ask('DELETE', '/tell/consent', null, undefined, x.extra); assert.equal(r.status, 200, JSON.stringify(r.body)); assert.deepEqual((await items()).filter((i) => i[0] === x.id), shown && shut ? [[x.id, true, 0]] : [], title) } finally { delete process.env.SUTRADHAR_LOOK_ONLY }
  }
})

/** Every row of every table that has these words in it, also inside what is packed. */
async function kept(words: string): Promise<string[]> {
  const out: string[] = [], look = (where: string, v: unknown) => { if ((typeof v === 'string' ? v : JSON.stringify(v)).includes(words)) out.push(where) }, open = (hex: string) => gunzipSync(Buffer.from(hex.slice(2), 'hex')).toString('utf8')
  for (const { t } of await db.query<{ t: string }>("SELECT table_name AS t FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY 1")) for (const { r } of await db.query<{ r: Record<string, unknown> }>(`SELECT to_jsonb(x) AS r FROM "${t}" x`)) {
    look(`${t} ${r.collection ?? ''} ${r.id ?? r.number ?? r.key ?? r.hash ?? ''}`, r)
    if (t === 'sd_copies') look('sd_copies, unpacked', open(String(r.content)))
    if (t === 'sd_exports' && r.bytes) look('sd_exports, read', Buffer.from(String(r.bytes).slice(2), 'hex').toString('utf8'))
    if (t === 'sd_bin' && r.kind === 'copy') look('sd_bin, unpacked', open(String((r.holds as { rows: { content: string }[] }[])[0].rows[0].content)))
  }
  return out
}
for (const [m, type, path, n, text] of [
  ['hand-block', 'artworks', 'context', 12, 'We dried the long cloth on the roof of the school, and the children ran under it as under a sail.'],
  ['hand-block', 'artworks', 'context', 13, 'Blue came very last.'],
  ['stone', 'sculptures', 'text', 6, 'The old quarry was already under water when my teacher showed me where this stone had been cut.'],
] as const) test(`no page, export, history, safety copy or answer to an agent holds the words any more: ${m}, ${text.length} letters`, async () => {
  const B = `/museums/${m}`, long = text.length > 30, id = ((await ask('GET', `${B}/records?type=${type}&limit=20`, me)).body.items as { id: string }[])[n].id, q = `type=${type}&id=${id}`, record = async () => (await ask<RecordAnswer>('GET', `${B}/records/${type}/${id}`, me)).body
  const ok = async (method: string, at: string, body?: unknown) => { const r = await ask(method, B + at, me, body); assert.ok(r.status < 300, `${method} ${at} ${r.status} ${JSON.stringify(r.body).slice(0, 300)}`); return r.body }
  const goes = async (changes: Change[], more: object = {}) => { const r = await publish(me, m, changes.map((c) => c.id), more); assert.equal(r.status, 200, JSON.stringify(r.body).slice(0, 500)) }
  const write = async (value: string) => goes((await ok('POST', '/changes', { edits: [{ type, id, path: 'title', value, base: (await record()).base }] })).changes)
  const inv = (await ok('POST', '/invites', { title: 'The place', maker: 'Asha', lang: 'en', link: false })).invite.id; await ok('POST', `/invites/${inv}/consent`, { uses: ['site', 'agents'], how: 'told', said: 'Yes' })
  const story = (await ok('POST', `/invites/${inv}/stories?key=whole-${n}-01`, { text })).id; await ok('POST', `/stories/${story}/answer`, { yes: true, text, how: 'told', said: 'Yes' })
  await goes((await ok('POST', `/stories/${story}/put`, { type, id, path, base: (await record()).base })).changes, long ? { note: `With: ${text}` } : {}); await write('A name in between')
  // wherever else people and programs may have left them
  await ok('POST', '/copies'); const binned = (await ok('POST', '/copies')).id; await ok('DELETE', `/copies/${binned}`); await ok('POST', '/exports', { what: 'records', type, format: 'json' })
  if (long) {
    await ok('POST', '/tasks', { title: `Read again: ${text}` }); await ok('POST', `/remarks?kind=record&${q}`, { text: `She says: ${text}` })
    await db.run("INSERT INTO sd_checks (key, museum, json) VALUES ($1, $2, $3)", [`k-${m}`, m, JSON.stringify([{ level: 'warn', on: id, message: text }])]); await db.run("INSERT INTO sd_once (hash, person, tool, args, holds, ends) VALUES ($1, 'x', 'task:wait', '', $2, now() + interval '1 hour')", [`h-${m}`, JSON.stringify({ over: { result: { content: [{ type: 'text', text: JSON.stringify({ text }) }] } } })])
    await db.run("INSERT INTO sd_jobs (id, museum, request, state, by_email, own) VALUES ($1, $2, $3, 'running', $4, true)", [`voice-${m}`, m, `Read aloud: ${text}`, OWNER]); await db.run("INSERT INTO sd_makes (job, museum, person, tasks) VALUES ($1, $2, 'x', $3)", [`voice-${m}`, m, JSON.stringify([{ kind: 'guide', text }])]); await db.run("INSERT INTO sd_make_parts (job, museum, task, part, sound) VALUES ($1, $2, 0, 0, decode('00', 'hex'))", [`voice-${m}`, m])
  }
  const full = await kept(text); assert.ok(full.length >= (long ? 14 : 7), full.join('\n'))

  await ok('DELETE', `/stories/${story}/consent`)
  // only what visitors have now: the record, and in a museum with releases the one on show
  const left = await kept(text), live = m === 'stone' ? 'r' + String((await db.one<{ n: number }>("SELECT (json->>'release')::int AS n FROM content_items WHERE collection = 'stone-state' AND id = 'live'"))!.n).padStart(6, '0') : ''
  assert.deepEqual(left.sort(), (m === 'stone' ? [`content_items objects ${id}`, `content_items stone-releases ${live}`] : [`content_items artworks ${id}`]).sort())
  if (long) { assert.equal((await db.query('SELECT 1 FROM sd_make_parts WHERE museum = $1', [m])).length, 0); assert.equal((await db.one<{ state: string }>('SELECT state FROM sd_jobs WHERE id = $1', [`voice-${m}`]))!.state, 'stopped') }
  await grant(db, 'curator@example.org', m, 'editor')
  const holding = async (pages: string[]) => {
    const out: string[] = []
    for (const [who, get] of [['owner', (p: string) => ask('GET', B + p, me)], ['curator', (p: string) => ask('GET', B + p, curator)], ['agent', (p: string) => agent('GET', B + p)]] as const) for (const p of pages) { const r = await get(p); if (who === 'owner') assert.equal(r.status, 200, p); if (JSON.stringify(r.body ?? null).includes(text)) out.push(`${who} ${p}`) }
    return out
  }
  const old = [`/history?${q}`, '/changes?state=published,undone,refused', '/batches', '/copies', '/tasks', `/remarks?kind=record&${q}`, '/stories', '/bin', '/jobs', `/copies/${(await ok('GET', '/copies')).items.at(-1).id}`]
  assert.deepEqual(await holding(old), [])
  // what is written down between the two: a file, a safety copy, another publication
  const file = async () => { const x = await ok('POST', '/exports', { what: 'records', type, format: 'json' }); const r = await ask('GET', `/exports/${x.id}/bytes`, me); assert.equal(r.status, 200); return JSON.stringify(r.body) }
  assert.ok(!(await file()).includes(text)); await ok('POST', '/copies'); assert.deepEqual((await kept(text)).sort(), left)
  const was = (await ok('GET', `/history?${q}`)).items as { rev: number; item: Record<string, unknown> | null }[], noted = was.filter((x) => String(x.item?.[path]).startsWith('A story stood here. It was taken back on')); assert.equal(noted.length, 2, 'the note stands in every version that had the words')

  const o = await ok('POST', '/stories/off'); for (const b of o.batches) await settled(me, m, { status: 202, body: b } as never)
  assert.deepEqual(await kept(text), [], 'nowhere'); assert.ok(!(await file()).includes(text)); assert.deepEqual(await holding([...old, '/records?type=' + type, `/records/${type}/${id}`]), []); assert.ok(!JSON.stringify((await ask('GET', '/search?q=' + encodeURIComponent(text.slice(0, 20)), me)).body).includes(text))
  // an older version brings back all but the words, and never the note
  const back = await ask('POST', `${B}/changes`, me, { edits: [{ type, id, op: 'restore', value: noted[1].rev, base: (await record()).base }] }); assert.equal(back.status, 200, JSON.stringify(back.body).slice(0, 300)); assert.ok(!JSON.stringify(back.body).includes('A story stood here')); if (back.body.changes.length) await ok('DELETE', `/changes/${back.body.changes[0].id}`)
  assert.ok(!(await kept('A story stood here')).some((x) => /^(content_items|exhibitions|content_revisions|market_)/.test(x)), 'the note is in no table of the museum')
})
