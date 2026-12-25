/** Makers' stories: nothing without a consent, and when it is taken back the words leave everything: the site, what waits, old versions, agents. */
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'
import { hashOf } from '../../src/server/auth/session'
import type { Db } from '../../src/server/db'
import { publishDue } from '../../src/server/museum/publish'
import { barred, printsOf } from '../../src/server/museum/consent'
import { findMuseum } from '../../src/server/museum/registry'
import type { Change, ConsentUse, MuseumCard, RecordAnswer, StoriesOff, Story } from '../../src/shared/types'
import { allowPage, base, grant, HOME, photograph, publish, realWorld, saidYes, theirs } from './museums'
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
/** What visitors read: the stored records, and what is on show. */
const site = async () => JSON.stringify([await db.query('SELECT json FROM content_items'), await db.query('SELECT r.* FROM exhibition_releases r WHERE r.id = (SELECT max(x.id) FROM exhibition_releases x WHERE x.exhibition_id = r.exhibition_id)').catch(() => [])])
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
  await out(await set(a, 'i18n.hi.context', HINDI)); await out(await set(b, 'description', SHORT, { from: [s.id] })); const full = await out(await set(a, 'title', 'The bird block')); assert.equal((await set(b, 'title', 'x', { from: ['nobody'] })).status, 404)
  // and a recording that was made of it
  await db.run("INSERT INTO media (id, folder, stored_name, filename, mime, size, created_at, site) VALUES ('sound-1', 'audio', 'bird-1.mp3', 'The bird.mp3', 'audio/mpeg', 5, now(), $1)", [H]); await db.run("INSERT INTO sd_made (museum, file, how, service, model, type, item, exhibition, path, hash, job) VALUES ($1, 'sound-1', 'voice', 'x', 'y', 'artworks', $2, $3, 'context', 'h', 'j')", [H, a, EX])
  // copied by hand, with a word of one's own around it
  await out(await set(c, 'context', `As Asha told us: ${WORDS} We thank her.`))
  // what waits, one that was planned, and an agent's own conversation
  const waits = await set(d, 'context', WORDS); assert.equal(waits.status, 200); const later = await set(e, 'title', 'Something else'), chk = await ask('POST', `${M}/check`, me, { ids: [later.body.changes[0].id] }), plan = await ask('POST', `${M}/publish`, me, { ids: [later.body.changes[0].id], digest: chk.body.digest, at: new Date(Date.now() + 3600_000).toISOString() }); assert.equal(plan.status, 200, JSON.stringify(plan.body))
  await db.run("INSERT INTO sd_jobs (id, museum, request, state, by_email, own) VALUES ('job-heard', $1, 'x', 'paused', $2, true)", [H, OWNER]); await db.run("INSERT INTO sd_runs (job, museum, person, messages, talk) VALUES ('job-heard', $1, 'x', $2, $3)", [H, JSON.stringify([{ role: 'user', content: [{ type: 'tool_result', content: [{ type: 'text', text: JSON.stringify({ items: [{ text: WORDS }] }) }] }] }]), JSON.stringify([{ by: 'agent', who: 'x', at: '2026-12-25', text: `She said: ${WORDS}` }])])

  await ask('DELETE', `${M}/invites/${s.invite}`, me); const ended = await tell(s.secret, 'GET'); assert.equal(ended.status, 410); assert.deepEqual([ended.body.stories.length, ended.body.lang, ended.body.museum], [1, 'en', H]); const was = await photograph(db)
  assert.equal((await tell(s.secret, 'DELETE', `/stories/${s.id}`)).status, 200, 'also when the link has ended')
  const still = await photograph(db); for (const m of ['clay', 'stone', 'hand-block', 'metal']) assert.deepEqual(theirs(still[m]), theirs(was[m]), 'the site waits for a person')
  assert.equal((await db.query('SELECT 1 FROM sd_stories WHERE id = $1', [s.id])).length, 0); assert.ok(!has(await db.query('SELECT * FROM sd_story_ends'), WORDS, HINDI, SHORT), 'only sums are kept')
  assert.equal((await db.one<{ state: string }>('SELECT state FROM sd_changes WHERE id = $1', [waits.body.changes[0].id]))!.state, 'undone')
  assert.ok(!has(await db.query("SELECT messages, talk FROM sd_runs WHERE job = 'job-heard'"), WORDS)); assert.equal((await db.one<{ state: string }>("SELECT state FROM sd_jobs WHERE id = 'job-heard'"))!.state, 'stopped')

  // the urgent task, without the words
  assert.equal((await ask<MuseumCard>('GET', M, curator)).body.takeOff, 1); const o = await off(); assert.equal(o.length, 1); assert.ok(!has(o, WORDS, HINDI, SHORT)); assert.deepEqual([o[0].title, o[0].by], ['The first block', null]); assert.deepEqual(o[0].drops, [{ file: 'sound-1', name: 'The bird.mp3' }])
  assert.deepEqual(o[0].places.map((x) => [x.id, x.path, x.kind]).sort(), [[a, 'context', 'words'], [b, 'description', 'summary']].sort()); assert.deepEqual(o[0].maybe.map((x) => [x.id, x.path]), [[c, 'context']]); assert.equal((await agent('GET', `${M}/stories/off`)).status, 403)

  // who sees them still: agents nowhere; a person where it stands now, not in what is old; an owner everywhere
  for (const p of [`/records/artworks/${a}`, '/records?type=artworks', `/history?type=artworks&id=${a}`, '/changes?state=published,undone']) assert.ok(!has((await agent('GET', `${M}${p}`)).body, WORDS, HINDI, SHORT), p)
  assert.ok(!has((await agent('GET', '/search?q=grandmother')).body, WORDS, SHORT)); assert.ok(has((await ask('GET', `${M}/records/artworks/${a}`, curator)).body.published, WORDS))
  const old = (await ask('GET', `${M}/history?type=artworks&id=${a}`, curator)).body; assert.ok(!has(old, WORDS, HINDI)); assert.match(JSON.stringify(old), /A story stood here\. It was taken back on 20\d\d-\d\d-\d\d by the maker\./); assert.ok(!has((await ask('GET', `${M}/changes?state=published,undone`, curator)).body, WORDS, HINDI, SHORT))
  assert.ok(has((await ask('GET', `${M}/history?type=artworks&id=${a}`, me)).body, WORDS))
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
  const v = (await ask('GET', `${M}/history?type=artworks&id=${a}`, me)).body.items as { rev: number; item: Record<string, unknown> | null }[], rev = v.find((x) => x.item?.context === WORDS)!.rev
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
