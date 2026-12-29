/** A museum that has its rooms and no exhibition yet, as metal before its first visitor: the museum makes its exhibition itself, at its first request: nothing is wrong, there is only nothing. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { ask, emptyWorld, OWNER, signIn } from './world'
import { base, change, item, ownContent, publish } from './museums'

let db: Db, me: string
before(async () => { db = await emptyWorld(); me = await signIn(db, OWNER); process.env.SUTRADHAR_PREVIEW_SECRET = 'p'.repeat(40) })
after(() => db.close())

test('without an exhibition there are no drafts to show and no visits to count; one that is named and not there is still an error', async () => {
  await db.run("DELETE FROM exhibitions WHERE site = 'metal'")
  assert.equal((await db.one<{ n: number }>("SELECT count(*) AS n FROM exhibitions WHERE site = 'metal'"))!.n, 0)
  const p = await ask('POST', '/museums/metal/preview', me, {}); assert.deepEqual([p.status, p.body], [200, { token: null, ends: null }])
  const f = await ask('GET', '/museums/metal/figures?days=7', me); assert.deepEqual([f.status, f.body.visits, f.body.rooms, f.body.works], [200, 0, [], []], JSON.stringify(f.body)); assert.ok(f.body.days.length >= 7)
  assert.equal((await ask('POST', '/museums/metal/preview', me, { exhibition: 'nothing' })).status, 404); assert.equal((await ask('GET', '/museums/metal/figures?days=7&exhibition=nothing', me)).status, 404)
})

test('without an exhibition the lists are empty, and every setting stands there and can be drafted', async () => {
  const get = async (p: string) => { const r = await ask('GET', `/museums/metal/${p}`, me); assert.equal(r.status, 200, `${p}: ${JSON.stringify(r.body).slice(0, 200)}`); return r.body }
  assert.deepEqual((await get('records')).items.filter((x: { type: string }) => x.type === 'sculptures'), []); assert.deepEqual((await get('records?type=sculptures')).items, []); assert.deepEqual((await get('trash')).items, [])
  const lines = (await get('controls')).items as { id: string; offered: boolean; value: unknown }[], line = (id: string) => lines.find((x) => x.id === id)!
  assert.ok(lines.length > 1000); assert.equal(line('map.view').value, 'dial'); assert.equal(line('games.trail').value, true); await get('controls/compare?with=stone')
  const c = await ask('POST', '/museums/metal/changes', me, { edits: [{ type: 'value', id: 'map.view', path: 'museum', value: 'plan', base: await base(me, 'metal', 'value', 'map.view') }] }); assert.equal(c.status, 200, JSON.stringify(c.body))
  // going out waits for the museum's first request, and says so; the draft stays
  const no = await ask('POST', '/museums/metal/check', me, { ids: c.body.changes.map((x: { id: number }) => x.id) }); assert.deepEqual([no.status, no.body.message], [404, 'This museum has no exhibition yet.'])
  assert.equal(((await get('controls')).items as { id: string; draft: { value: unknown } | null }[]).find((x) => x.id === 'map.view')!.draft!.value, 'plan')
  // a name that is not there stays an error, and a work waits for the exhibition
  assert.equal((await ask('GET', '/museums/metal/records?type=sculptures&exhibition=nothing', me)).status, 404); assert.equal((await ask('GET', '/museums/metal/trash?exhibition=nothing', me)).status, 404)
  assert.equal((await ask('GET', '/museums/metal/records/sculptures/x', me)).status, 404)
})

test('the first publication of a work leaves the hour a visit begins in as the museum has it', async () => {
  const work = ownContent('metal').sculptures[0], at = '2026-12-29T00:00:00.000Z'
  await db.run("INSERT INTO exhibitions (id, slug, title, subtitle, status, is_default, theme, exhibition_text, welcome, sort, created_at, updated_at, site) VALUES ('metal-bell', 'metal-bell', 'The Great Bell', '', 'published', 1, '{}', '{}', '{}', 0, $1, $1, 'metal')", [at])
  await item(db, 'metal-bell', 'objects', work.id, { kind: 'stone-piece', ...work }, 0)
  const c = await change(me, 'metal', 'sculptures', work.id, 'title', 'Another name'); assert.equal(c.status, 200, JSON.stringify(c.body))
  const p = await publish(me, 'metal', c.body.changes.map((x: { id: number }) => x.id)); assert.equal(p.status, 200, JSON.stringify(p.body))
  const r = await db.one<{ json: { content: { opening: string; pieces: { title: string }[] } } }>("SELECT json FROM content_items WHERE exhibition_id = 'metal-bell' AND id = 'r000001'")
  assert.deepEqual([r!.json.content.opening, r!.json.content.pieces.length, r!.json.content.pieces[0].title], [ownContent('metal').opening[0].hour, ownContent('metal').sculptures.length, 'Another name']); assert.notEqual(r!.json.content.opening, 'local')
})
