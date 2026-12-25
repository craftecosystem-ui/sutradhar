/** The page "People and access": requests, many at once, suspending, guests, links, and the bars that hold. */
import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import { hashPassword } from '../../src/server/auth/password'
import type { Db } from '../../src/server/db'
import { setMail, type Letter } from '../../src/server/mail'
import { ROUTES } from '../../src/server/api/routes'
import type { PersonRow } from '../../src/shared/types'
import { grant } from './museums'
import { ask, emptyWorld, OWNER, signIn } from './world'

let db: Db, me: string, post: Letter[] = []
before(async () => { process.env.SUTRADHAR_SEAL = Buffer.alloc(32, 7).toString('base64'); process.env.SUTRADHAR_ADDRESS = 'https://cms.example.org'; process.env.SUTRADHAR_DEV_SIGNIN = '1'; db = await emptyWorld(); me = await signIn(db, OWNER) })
beforeEach(async () => { post = []; setMail(async (l) => { post.push(l) }); await db.run('DELETE FROM sd_tries') })
after(async () => { setMail(); await db.close() })
const quiet = () => new Promise((ok) => setTimeout(ok, 150))
/** Until so many letters have gone, and then a little, in case there is one too many. */
const letters = async (n: number) => { for (let i = 0; i < 400 && post.length < n; i++) await new Promise((ok) => setTimeout(ok, 25)); await quiet() }
const row = async (pattern: string, as = me): Promise<PersonRow | undefined> => (await ask('GET', '/people', as)).body.people.find((p: PersonRow) => p.pattern === pattern)
const may = async (cookie: string) => (await ask('GET', '/me', cookie)).status
/** Turned away with a word to ask with, as the sign-in does it. */
async function word(email: string): Promise<string | undefined> {
  const { mustBeOnList } = await import('../../src/server/auth/access')
  try { await mustBeOnList(db, email) } catch (e) { return (e as { extra: { ask?: string } }).extra.ask }
  throw new Error('they may come in')
}
const request = async (email: string, why = 'I look after the clay room') => ask('POST', '/auth/ask', null, { ask: await word(email), why })
const add = (as: string, entries: object[], more: object = {}) => ask('POST', '/people/add', as, { entries, ...more })
const suspend = (as: string, pattern: string, on = true) => ask('POST', '/people/suspend', as, { pattern, on, note: 'why' })

test('asking: once with one word, seen by the owners, who get a letter; yes lets them in and says so', async () => {
  const w = await word('asks@example.org')
  assert.equal((await ask('POST', '/auth/ask', null, { ask: w, why: 'I look after the clay room' })).status, 200)
  assert.equal((await ask('POST', '/auth/ask', null, { ask: w })).status, 410, 'a word works once')
  await letters(1)
  assert.deepEqual(post.map((l) => l.to), [OWNER]); assert.match(post[0].text, /I look after the clay room/)
  assert.equal((await ask('GET', '/me', me)).body.asking, 1)
  const r = await row('asks@example.org')
  assert.deepEqual([r!.state, r!.why, r!.grants], ['waiting', 'I look after the clay room', {}])
  assert.equal(await word('asks@example.org'), undefined, 'waiting: nothing more to ask')
  assert.equal((await ask('POST', '/people/decide', me, { pattern: 'asks@example.org', take: true })).status, 400, 'yes to what?')
  post = []
  assert.equal((await ask('POST', '/people/decide', me, { pattern: 'asks@example.org', take: true, grants: [{ museum: 'clay', role: 'editor' }] })).status, 200)
  await letters(1); assert.deepEqual(post.map((l) => l.to), ['asks@example.org'])
  assert.equal((await ask('GET', '/museums/clay', await signIn(db, 'asks@example.org'))).body.access.role, 'editor')
  assert.equal((await ask('POST', '/people/decide', me, { pattern: 'asks@example.org', take: false })).status, 409, 'answered already')
})
test('refused stays refused: asked again, by another spelling, by their domain, by adding once more', async () => {
  // Gmail's rule needs Gmail: names of 35 letters, and it gives none over 30, so that nobody has them
  await request('nobody.has.a.name.longer.than.gmail.allows@gmail.com')
  assert.equal((await ask('POST', '/people/decide', me, { pattern: 'nobody.has.a.name.longer.than.gmail.allows@gmail.com', take: false, note: 'not ours' })).status, 200)
  for (const email of ['nobody.has.a.name.longer.than.gmail.allows@gmail.com', 'nobodyhasanamelongerthangmailallows@gmail.com', 'n.o.body.has.a.name.longer.than.gmail.allows+x@googlemail.com']) assert.equal(await word(email), undefined, email)
  assert.equal((await add(me, [{ pattern: 'nobodyhasanamelongerthangmailallows+y@gmail.com', museum: 'clay', role: 'viewer' }])).body.lines[0].verdict, 'barred')
  assert.equal((await ask('POST', '/people', me, { pattern: 'nobodyhasanamelongerthangmailallows@gmail.com', museum: 'clay', role: 'viewer' })).status, 409)
  await request('pupil@school.example.org'); await ask('POST', '/people/decide', me, { pattern: 'pupil@school.example.org', take: false })
  await grant(db, '@school.example.org', 'clay', 'viewer')
  assert.equal(await word('pupil@school.example.org'), undefined, 'barred although the whole school may')
  assert.equal(await may(await signIn(db, 'pupil@school.example.org')), 403); assert.equal(await may(await signIn(db, 'other@school.example.org')), 200)
  assert.equal((await suspend(me, 'pupil@school.example.org', false)).status, 200)
  assert.equal(await may(await signIn(db, 'pupil@school.example.org')), 200, 'lifted by name')
})
test('at most 200 requests wait', async () => {
  await db.run("INSERT INTO sd_people (box, shown, state) SELECT 'w' || i || '@example.org', 'w' || i || '@example.org', 'waiting' FROM generate_series(1, 200) i")
  assert.equal((await request('one.more@example.org')).status, 429)
  assert.equal(await row('one.more@example.org'), undefined)
  await db.run("DELETE FROM sd_people WHERE box LIKE 'w%'")
})
test('suspended: out at once with everything, keeps the roles, and comes back with them', async () => {
  await grant(db, 'rests@example.org', 'clay', 'editor')
  const c = await signIn(db, 'rests@example.org')
  assert.equal((await suspend(me, 'rests@example.org')).status, 200)
  assert.equal(await may(c), 401); assert.equal(await may(await signIn(db, 'rests@example.org')), 403)
  assert.deepEqual([(await row('rests@example.org'))!.state, (await row('rests@example.org'))!.grants], ['suspended', { clay: 'editor' }])
  assert.equal((await suspend(me, 'rests@example.org', false)).status, 200)
  assert.equal((await ask('GET', '/museums/clay', await signIn(db, 'rests@example.org'))).body.access.role, 'editor')
  // one who comes only through the domain, and one from the museums' own list
  await grant(db, '@guild.example.org', 'clay', 'viewer'); await db.run("INSERT INTO access_list (pattern, role) VALUES ('listed@example.org', 'curator')")
  for (const who of ['x@guild.example.org', 'listed@example.org']) {
    assert.equal((await suspend(me, who)).status, 200, who); assert.equal(await may(await signIn(db, who)), 403, who)
  }
  // the whole domain, but not who has a role of their own
  await grant(db, 'own@guild.example.org', 'clay', 'viewer'); await suspend(me, '@guild.example.org')
  assert.deepEqual([await may(await signIn(db, 'y@guild.example.org')), await may(await signIn(db, 'own@guild.example.org'))], [403, 200])
})
test('a guest: in until the end, then out by itself; no end for an owner of everything', async () => {
  const soon = new Date(Date.now() + 86400_000).toISOString()
  assert.equal((await add(me, [{ pattern: 'guest@example.org', museum: 'clay', role: 'viewer', ends: soon }])).body.done, true)
  const c = await signIn(db, 'guest@example.org'); assert.equal(await may(c), 200)
  await db.run("UPDATE sd_people SET ends = now() - interval '1 minute' WHERE box = 'guest@example.org'")
  assert.equal(await may(c), 403); assert.equal((await row('guest@example.org'))!.state, 'ended')
  assert.ok(await word('guest@example.org'), 'may ask again')
  assert.equal((await ask('PATCH', '/people/person', me, { pattern: 'guest@example.org', ends: null })).status, 200)
  assert.equal(await may(await signIn(db, 'guest@example.org')), 200)
  assert.equal((await ask('PATCH', '/people/person', me, { pattern: 'guest@example.org', ends: '2020-01-01' })).status, 400)
  await grant(db, 'co@example.org', '*', 'owner')
  assert.equal((await ask('PATCH', '/people/person', me, { pattern: 'co@example.org', ends: soon })).status, 400)
  await ask('PATCH', '/people/person', me, { pattern: 'guest@example.org', ends: soon })
  assert.equal((await ask('POST', '/people', me, { pattern: 'guest@example.org', museum: '*', role: 'owner' })).status, 409)
})
test('many at once: checked first without writing; each line is told; nothing that is there is changed; invited only when wished', async () => {
  await grant(db, 'there@example.org', 'clay', 'viewer')
  const entries = [{ pattern: 'New.One@example.org', museum: 'clay', role: 'editor', name: 'New One' }, { pattern: 'there@example.org', museum: 'clay', role: 'editor' }, { pattern: 'there@example.org', museum: 'stone', role: 'editor' }, { pattern: 'new.one@example.org', museum: 'clay', role: 'viewer' }, { pattern: 'nonsense', museum: 'clay', role: 'viewer' }, { pattern: '@gmail.com', museum: 'clay', role: 'viewer' }, { pattern: OWNER, museum: 'clay', role: 'viewer' }, { pattern: 'z@example.org', museum: 'clay', role: 'emperor' }]
  const dry = await add(me, entries, { dry: true })
  assert.deepEqual(dry.body.lines.map((l: { verdict: string }) => l.verdict), ['new', 'same', 'more', 'same', 'wrong', 'wrong', 'wrong', 'wrong'])
  assert.equal(await row('new.one@example.org'), undefined, 'only looked')
  const r = await add(me, entries, { invite: true }); await letters(1)
  assert.deepEqual([r.body.done, r.body.letters, post.map((l) => l.to)], [true, 1, ['new.one@example.org']])
  assert.match(post[0].text, /Editor in /); assert.match(post[0].text, /set-password#/)
  assert.deepEqual([(await row('new.one@example.org'))!.name, (await row('there@example.org'))!.grants], ['New One', { clay: 'viewer', stone: 'editor' }])
  assert.equal((await add(me, Array.from({ length: 301 }, () => entries[0]))).status, 400)
})
test('nobody raises themselves, by any of the ways, nor acts on who may do more; the owners of the settings stand', async () => {
  // may give access everywhere, but not all else
  await ask('PATCH', '/roles', me, { id: 'translator', rights: ['read', 'words', 'people'] })
  await grant(db, 'lead@example.org', '*', 'translator'); await grant(db, 'top@example.org', '*', 'owner')
  const lead = await signIn(db, 'lead@example.org'), l = 'lead@example.org'
  for (const [r, status] of [
    [await add(lead, [{ pattern: l, museum: '*', role: 'owner' }]), 200], [await ask('PATCH', '/people/person', lead, { pattern: l, ends: null }), 403], [await suspend(lead, l), 403], [await ask('DELETE', `/people/person?pattern=${l}`, lead), 403],
    [await suspend(lead, 'top@example.org'), 403], [await ask('DELETE', '/people/person?pattern=top@example.org', lead), 403], [await ask('PATCH', '/people/person', lead, { pattern: 'top@example.org', ends: '2030-01-01' }), 403], [await ask('POST', '/people/link', lead, { pattern: 'top@example.org' }), 403],
    [await suspend(lead, OWNER), 403], [await suspend(me, OWNER), 403], [await ask('DELETE', `/people/person?pattern=${OWNER}`, await signIn(db, 'top@example.org')), 403],
  ] as const) assert.equal(r.status, status, JSON.stringify(r.body).slice(0, 200))
  assert.deepEqual((await row(l))!.grants, { '*': 'translator' })
  // a whole domain that carries the one who does it
  await grant(db, '@lead.example.org', '*', 'translator'); const d = await signIn(db, 'a@lead.example.org')
  assert.equal((await suspend(d, '@lead.example.org')).status, 403, 'their own ground')
  assert.equal(await may(d), 200)
  await ask('PATCH', '/roles', me, { id: 'translator', rights: ['read', 'words'] })
})
test('no way round a bar: an end stays when a role goes, and nobody brings back somebody who may do more, through a domain either', async () => {
  await db.run("INSERT INTO access_list (pattern, role) VALUES ('floor@example.org', 'curator')"); await grant(db, 'floor@example.org', 'clay', 'viewer')
  await ask('PATCH', '/people/person', me, { pattern: 'floor@example.org', ends: '2030-01-01' })
  await db.run("UPDATE sd_people SET ends = now() - interval '1 minute' WHERE box = 'floor@example.org'")
  assert.equal((await ask('DELETE', '/people?pattern=floor@example.org&museum=clay', me)).status, 200)
  assert.equal(await may(await signIn(db, 'floor@example.org')), 403, 'over is over, by the museums’ list too')
  await grant(db, '@chiefs.example.org', '*', 'owner'); await suspend(me, 'one@chiefs.example.org')
  await ask('PATCH', '/roles', me, { id: 'translator', rights: ['read', 'words', 'people'] })
  await grant(db, 'lead2@example.org', '*', 'translator'); const lead = await signIn(db, 'lead2@example.org')
  assert.equal((await suspend(lead, 'one@chiefs.example.org', false)).status, 403)
  assert.equal((await ask('DELETE', '/people/person?pattern=one@chiefs.example.org', lead)).status, 403)
  assert.equal((await row('one@chiefs.example.org'))!.state, 'suspended', 'undone whole')
  await ask('PATCH', '/roles', me, { id: 'translator', rights: ['read', 'words'] })
})
test('who gives access in one museum only sees neither requests nor notes, and decides nothing for all', async () => {
  await ask('PATCH', '/roles', me, { id: 'translator', rights: ['read', 'words', 'people'] })
  await grant(db, 'claylead@example.org', 'clay', 'translator'); await request('hidden@example.org')
  const c = await signIn(db, 'claylead@example.org'), list = (await ask('GET', '/people', c)).body
  assert.ok(!JSON.stringify(list).includes('hidden@example.org') && !JSON.stringify(list).includes('"note":"why"'))
  assert.equal((await ask('GET', '/me', c)).body.asking, undefined)
  for (const [m, p, b] of [['POST', '/people/decide', { pattern: 'hidden@example.org', take: true, grants: [{ museum: 'clay', role: 'viewer' }] }], ['POST', '/people/suspend', { pattern: 'there@example.org', on: true }], ['GET', '/people/history?pattern=there@example.org', undefined]] as const) assert.equal((await ask(m, p, c, b)).status, 403, p)
  assert.equal((await add(c, [{ pattern: 'fresh@example.org', museum: 'clay', role: 'viewer' }])).body.done, true)
  assert.equal((await add(c, [{ pattern: 'fresh2@example.org', museum: 'stone', role: 'viewer' }])).body.lines[0].verdict, 'wrong')
  await ask('PATCH', '/roles', me, { id: 'translator', rights: ['read', 'words'] })
})
test('one owner always remains', async () => {
  const was = process.env.MASTER_ADMIN_EMAILS
  await grant(db, 'last@example.org', '*', 'owner'); await db.run("DELETE FROM sd_grants WHERE pattern IN ('co@example.org', 'top@example.org')")
  await grant(db, '@owners.example.org', '*', 'owner')
  const d = await signIn(db, 'any@owners.example.org')
  process.env.MASTER_ADMIN_EMAILS = ''
  try { for (const r of [await suspend(d, 'last@example.org'), await ask('DELETE', '/people/person?pattern=last@example.org', d)]) assert.equal(r.status, 409, JSON.stringify(r.body)) } finally { process.env.MASTER_ADMIN_EMAILS = was }
  assert.equal((await row('last@example.org'))!.state, 'active')
})
test('a link to pass on: only by an owner, only for somebody new, told in the history; never for an account that was proved', async () => {
  await grant(db, 'fresh.person@example.org', 'clay', 'viewer')
  const r = await ask('POST', '/people/link', me, { pattern: 'fresh.person@example.org' })
  assert.match(r.body.link, /^https:\/\/cms\.example\.org\/sutradhar\/set-password#[\w-]{43}$/)
  const h = (await ask('GET', '/people/history?pattern=fresh.person@example.org', me)).body.items
  assert.match(h[0].line, /Made a link/); assert.ok(!JSON.stringify(h).includes(r.body.link.split('#')[1]))
  await db.run("INSERT INTO users (id, email, display_name, password_hash, email_verified) VALUES ('has', 'has@example.org', 'H', $1, 1)", [await hashPassword('marble lantern river seven')]); await grant(db, 'has@example.org', 'clay', 'viewer')
  assert.equal((await ask('POST', '/people/link', me, { pattern: 'has@example.org' })).status, 409)
  assert.equal((await ask('POST', '/people/link', me, { pattern: 'listed@example.org' })).status, 409, 'suspended')
  await suspend(me, 'listed@example.org', false)
  assert.equal((await ask('POST', '/people/link', me, { pattern: 'listed@example.org' })).status, 409, 'has a role at the museums')
  post = []; assert.equal((await ask('POST', '/people/link', me, { pattern: 'has@example.org', send: true })).body.sent, true); await letters(1)
  assert.ok(!/set-password/.test(post[0].text), 'who has a password needs no link')
})
test('without a way to send letters it is said, and nothing fails', async () => {
  setMail()
  const r = await add(me, [{ pattern: 'unwritten@example.org', museum: 'clay', role: 'viewer' }], { invite: true })
  assert.deepEqual([r.body.done, r.body.letters], [true, 0])
  assert.equal((await ask('POST', '/people/link', me, { pattern: 'unwritten@example.org', send: true })).status, 501)
  assert.equal((await ask('GET', '/auth/options')).body.mail, false)
})
test('no program may do any of it, and every change needs a sign-in of today', () => {
  const mine = ROUTES.filter((r) => /^\/(people|roles|auth|me\/(password|ways|sessions|second))/.test(r.path))
  assert.ok(mine.length > 15)
  for (const r of mine) {
    if (r.path !== '/roles' || r.method !== 'GET') assert.equal(r.agents, 'never', `${r.method} ${r.path}`)
    if (r.method !== 'GET' && /^\/(people|roles|me\/(password|second))/.test(r.path)) assert.equal(r.fresh, true, `${r.method} ${r.path}`)
  }
})
