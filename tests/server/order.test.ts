/** The order of the museums, everywhere they are named, and what an old row may not do to it. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { ask, OWNER, signIn } from './world'
import { change, publish, realWorld } from './museums'

let db: Db, me: string
before(async () => { db = await realWorld(); me = await signIn(db, OWNER) })
after(() => db.close())
const ids = async (q = '') => { const r = await ask('GET', '/museums' + q, me); assert.equal(r.status, 200, JSON.stringify(r.body)); return r.body.items.map((m: { id: string }) => m.id).join(' ') }

test('the museum that opened last stands first, also over rows that still hold the old order', async () => {
  assert.equal(await ids(), 'metal stone clay hand-block')
  for (const [i, [id, name]] of [['stone', 'The Carved Mountain'], ['clay', 'Clay Traditions'], ['hand-block', 'Hand Block Printing'], ['metal', 'The Great Bell']].entries()) await db.run("INSERT INTO sd_museums (id, name, craft, state, sort) VALUES ($1, $2, 'x', 'live', $3)", [id, name, i])
  assert.equal(await ids(), 'metal stone clay hand-block')
  assert.deepEqual(Object.keys((await ask('GET', '/me', me)).body.access), ['metal', 'stone', 'clay', 'hand-block'])
  assert.deepEqual((await ask('GET', '/people', me)).body.museums.map((m: { id: string }) => m.id), ['metal', 'stone', 'clay', 'hand-block'])
  await db.run('DELETE FROM sd_museums')
})
test('sorted and narrowed as asked; what is not known is refused', async () => {
  assert.equal(await ids('?sort=name'), 'clay hand-block stone metal'); assert.equal(await ids('?sort=name&down=1'), 'metal stone hand-block clay'); assert.equal(await ids('?sort=opened'), 'hand-block clay stone metal')
  assert.equal(await ids('?craft=stone%20carving'), 'stone'); assert.equal(await ids('?q=live%20the'), 'metal stone'); assert.equal(await ids('?state=draft'), '')
  for (const q of ['?sort=sort', '?sort=toString', '?state=open']) assert.equal((await ask('GET', '/museums' + q, me)).status, 400, q)
})
test('the last change is what was drafted or published, its card, or what its own studio did: not a proposal', async () => {
  const at = async (id: string) => (await ask('GET', `/museums/${id}`, me)).body.changedAt
  assert.equal(await at('clay'), null)
  await db.run("INSERT INTO sd_changes (museum, type, item, op, state, base, by_email) VALUES ('stone', 'x', 'y', 'set', 'proposed', 'new', $1)", [OWNER]); assert.equal(await at('stone'), null)
  const row = (await ask('GET', '/museums/clay/records?type=objects&limit=1', me)).body.items[0], c = await change(me, 'clay', 'objects', row.id, 'title', 'Another name'), first = await at('clay')
  assert.ok(Date.now() - Date.parse(first) < 60_000, first); assert.equal(await ids('?sort=changed&down=1'), 'clay metal stone hand-block')
  assert.equal((await publish(me, 'clay', c.body.changes.map((x: { id: number }) => x.id))).status, 200); assert.ok(Date.parse(await at('clay')) >= Date.parse(first))
  // whatever stands under “Latest changes” of a museum is not “nothing changed here yet” in the list
  assert.equal(await at('hand-block'), null); await ask('PATCH', '/museums/hand-block', me, { place: 3 }); assert.ok(Date.now() - Date.parse(await at('hand-block')) < 60_000); await ask('PATCH', '/museums/hand-block', me, { place: null })
  await db.run("INSERT INTO audit_log (site, at, actor_email, action, summary) VALUES ('stone', '2026-12-02T09:00:00Z', 'studio@example.org', 'content.update', 'Changed')"); assert.equal(Date.parse(await at('stone')), Date.parse('2026-12-02T09:00:00Z'))
})
test('an order of the owners’ own beside the usual one, and nothing else of the card is held fast', async () => {
  for (const [i, m] of ['clay', 'metal'].entries()) assert.equal((await ask('PATCH', `/museums/${m}`, me, { place: i + 1 })).body.place, i + 1)
  assert.equal(await ids('?sort=own'), 'clay metal stone hand-block'); assert.equal(await ids(), 'metal stone clay hand-block'); assert.equal((await db.query('SELECT 1 FROM sd_museums')).length, 0)
  assert.equal((await ask('PATCH', '/museums/clay', me, { place: 1.5 })).status, 400); assert.equal((await ask('PATCH', '/museums/clay', me, { opened: '2026-02-31' })).status, 400)
  assert.equal((await ask('PATCH', '/museums/clay', me, { opened: '2026-12-30' })).body.opened, '2026-12-30'); assert.equal(await ids(), 'clay metal stone hand-block')
  assert.equal((await ask('PATCH', '/museums/clay', me, { opened: null, place: null })).body.opened, '2026-11-01', 'what its releases say holds again'); assert.equal((await db.one<{ place: number | null }>("SELECT place FROM sd_openings WHERE museum = 'clay'"))!.place, null)
})
test('a museum made here opens on the day it first goes live', async () => {
  assert.equal((await ask('POST', '/museums', me, { id: 'wood', name: 'The Turned Bowl', craft: 'Wood' })).body.opened, null); assert.equal(await ids(), 'metal stone clay hand-block wood')
  const r = (await ask('PATCH', '/museums/wood', me, { state: 'live' })).body; assert.match(r.opened, /^20\d\d-\d\d-\d\d$/); assert.ok(Date.now() - Date.parse(r.made) < 600_000)
  await ask('PATCH', '/museums/wood', me, { state: 'closed' }); assert.equal((await ask('PATCH', '/museums/wood', me, { state: 'live' })).body.opened, r.opened, 'and only then')
})
test('how a list was left is kept with the person, each list by itself', async () => {
  const save = (lists: unknown) => ask('PATCH', '/me', me, { prefs: { lists } })
  await save({ museums: 'sort=name' }); assert.deepEqual((await save({ files: 'kind=picture' })).body.prefs.lists, { museums: 'sort=name', files: 'kind=picture' })
  assert.deepEqual((await save({ museums: '' })).body.prefs.lists, { files: 'kind=picture' }); for (const x of [[], 'x', { 'A b': 'x' }, { museums: 1 }, { museums: 'x'.repeat(501) }]) assert.equal((await save(x)).status, 400)
})
