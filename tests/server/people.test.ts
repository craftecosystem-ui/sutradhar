import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { ask, emptyWorld, OWNER, signIn } from './world'
import { grant } from './museums'

let db: Db, me: string
before(async () => { db = await emptyWorld(); me = await signIn(db, OWNER) })
after(() => db.close())
const give = (as: string, pattern: string, museum: string, role: string | null) => ask('POST', '/people', as, { pattern, museum, role })

test('people are given roles, by address and by domain, and it works at once', async () => {
  const kavya = await signIn(db, 'kavya@example.org')
  await give(me, 'kavya@example.org', 'stone', 'viewer')
  assert.equal((await ask('GET', '/museums/clay', kavya)).status, 404)
  const r = await give(me, 'Kavya@Example.org', 'clay', 'translator')
  assert.equal(r.status, 200, JSON.stringify(r.body))
  const row = r.body.people.find((p: { pattern: string }) => p.pattern === 'kavya@example.org')
  assert.deepEqual([row.grants, row.known], [{ stone: 'viewer', clay: 'translator' }, true])
  assert.equal((await ask('GET', '/museums/clay', kavya)).body.access.role, 'translator')
  await give(me, 'kavya@example.org', 'stone', null)
  assert.equal((await ask('GET', '/museums/stone', kavya)).status, 404)
  assert.equal((await ask('GET', '/people', kavya)).status, 403)
  await give(me, '@school.example.org', 'stone', 'viewer')
  assert.equal((await ask('GET', '/museums/stone', await signIn(db, 'ria@school.example.org'))).body.access.role, 'viewer')
  assert.equal((await give(me, 'nobody', 'clay', 'viewer')).status, 400)
  assert.equal((await give(me, 'a@example.org', 'nowhere', 'viewer')).status, 400)
  const gone = await ask('DELETE', '/people?pattern=kavya@example.org&museum=clay', me)
  assert.equal(gone.status, 200)
  assert.equal((await ask('GET', '/museums/clay', kavya)).status, 401, 'on no list any more')
})

test('somebody who is not an owner cannot raise themselves, nor anybody', async () => {
  const ed = await signIn(db, 'editor@example.org')
  await give(me, 'editor@example.org', '*', 'editor')
  for (const [who, role] of [['editor@example.org', 'owner'], ['friend@example.org', 'viewer'], ['@example.org', 'owner']]) assert.equal((await give(ed, who, 'clay', role)).status, 403)
  assert.equal((await ask('PATCH', '/roles', ed, { id: 'editor', rights: ['people'] })).status, 403)
  // with "people" but not all else: no more than they have, and not themselves
  await ask('PATCH', '/roles', me, { id: 'translator', rights: ['read', 'words', 'people'] })
  const t = await signIn(db, 'lead@example.org')
  await give(me, 'lead@example.org', 'clay', 'translator')
  assert.equal((await give(t, 'friend@example.org', 'clay', 'viewer')).status, 200)
  assert.equal((await give(t, 'friend@example.org', 'clay', 'editor')).status, 403, 'more than they may')
  assert.equal((await give(t, '@example.org', 'clay', 'owner')).status, 403, 'nor by their domain')
  assert.equal((await give(t, 'lead@example.org', 'clay', 'viewer')).status, 403, 'themselves')
  assert.equal((await give(t, 'friend@example.org', 'stone', 'viewer')).status, 403, 'another museum')
  await give(me, 'boss@example.org', 'clay', 'owner')
  assert.equal((await give(t, 'boss@example.org', 'clay', null)).status, 403, 'nor push out somebody above them')
  assert.equal((await ask('PATCH', '/roles', t, { id: 'viewer', rights: ['words'] })).status, 403, 'roles are for every museum')
  const list = (await ask('GET', '/people', t)).body
  assert.deepEqual(list.museums.map((m: { id: string }) => m.id), ['clay'])
  assert.ok(list.people.every((p: { grants: object }) => Object.keys(p.grants).every((m) => m === 'clay' || m === '*')))
  await ask('PATCH', '/roles', me, { id: 'translator', rights: ['read', 'words'] })
})

test('the last owner cannot go, and the owner’s role stays whole', async () => {
  const was = process.env.MASTER_ADMIN_EMAILS
  await grant(db, 'one@example.org', '*', 'owner'); await grant(db, 'two@example.org', '*', 'owner')
  process.env.MASTER_ADMIN_EMAILS = ''
  try {
    const one = await signIn(db, 'one@example.org'), two = await signIn(db, 'two@example.org')
    assert.equal((await give(one, 'one@example.org', '*', null)).status, 403, 'not oneself')
    assert.equal((await give(one, 'two@example.org', '*', 'viewer')).status, 200)
    assert.equal((await give(two, 'one@example.org', '*', null)).status, 403)
    // an owner only by their domain may not take away the last one with a name
    await grant(db, '@guild.example.org', '*', 'owner')
    const g = await signIn(db, 'x@guild.example.org')
    assert.equal((await give(g, 'one@example.org', '*', 'editor')).status, 409)
    assert.equal((await db.one<{ role: string }>("SELECT role FROM sd_grants WHERE pattern = 'one@example.org'"))!.role, 'owner')
    assert.equal((await ask('PATCH', '/roles', one, { id: 'owner', rights: ['read'] })).status, 409)
  } finally { process.env.MASTER_ADMIN_EMAILS = was }
})

test('the museums’ own list is a floor that is shown, never written', async () => {
  await db.run("INSERT INTO access_list (pattern, role) VALUES ('old@example.org', 'curator')")
  const row = (await ask('GET', '/people', me)).body.people.find((p: { pattern: string }) => p.pattern === 'old@example.org')
  assert.equal(row.shared, 'curator')
  await give(me, 'old@example.org', 'clay', 'viewer')
  assert.equal((await ask('GET', '/museums/clay', await signIn(db, 'old@example.org'))).body.access.rights.includes('works'), true)
  assert.deepEqual(await db.query("SELECT pattern, role FROM access_list"), [{ pattern: 'old@example.org', role: 'curator' }])
})
