/** What an agent makes ready has no effect; the person who opens it hears everything that is different since. */
import assert from 'node:assert/strict'
import { after, before as first, test } from 'node:test'
import type { Db } from '../../src/server/db'
import type { PreparedNow } from '../../src/shared/types'
import { before, serve, today, token, type Served } from './connector'
import { base, change, fullWorld, grant, photograph, publish, theirs } from './museums'
import { ask, OWNER, signIn } from './world'

let db: Db, s: Served, me: string, all: string
type Out = { content: { text: string }[]; structuredContent: PreparedNow; isError?: boolean }
let c: Awaited<ReturnType<typeof today>>
const call = (name: string, args: Record<string, unknown>) => c.callTool({ name, arguments: args }) as unknown as Promise<Out>
const fine = async (name: string, args: Record<string, unknown>) => { const r = await call(name, args); assert.ok(!r.isError, r.content[0].text); return r.structuredContent }
const refused = async (name: string, args: Record<string, unknown>, say: RegExp) => { const r = await call(name, args); assert.ok(r.isError, name); assert.match(r.content[0].text, say) }
const what = (p: PreparedNow) => p.changed.map((x) => x.what).sort()
const draft = async (id: string, value: string, path = 'title') => { const r = await change(me, 'clay', 'artwork', id, path, value); assert.ok(r.status < 300, JSON.stringify(r.body)); return r.body.changes[0].id as number }
const batches = async () => (await db.one<{ n: number }>('SELECT count(*) AS n FROM sd_batches'))!.n
first(async () => { db = await fullWorld(); me = await signIn(db, OWNER); s = await serve(); all = await token(db, OWNER); c = await today(s.url, all) })
after(async () => { await c.close(); await s.close(); await db.close() })

test('prepared, looked at, published by a person: until the press nothing is published or planned', async () => {
  const id = await draft('a1', 'A new name'), was = theirs((await photograph(db)).clay), n = await batches(), wished = new Date(Date.now() + 3600_000).toISOString()
  const p = await fine('prepare_publication', { museum: 'clay', ids: [id], note: 'New names', wished, why: 'Clearer' })
  assert.deepEqual([p.state, p.waiting, p.untaken, p.wished, p.changed, p.agent], ['waiting', 1, 0, wished, [], 'Test agent']); assert.ok(p.check)
  assert.deepEqual([theirs((await photograph(db)).clay), await batches()], [was, n])
  await db.run("UPDATE sd_prepared SET wished = now() - interval '1 minute' WHERE id = $1", [p.id])
  const { publishDue } = await import('../../src/server/museum/publish')
  assert.deepEqual([await publishDue(db), await batches()], [[], n], 'the scheduler does not know it, also when the wished time has come')
  const old = await before(s.url, all), again = await old.callTool({ name: 'read_prepared', arguments: { museum: 'clay', id: p.id } }) as unknown as Out
  assert.deepEqual(again.structuredContent.changed, []); await old.close()
  assert.equal((await publish(me, 'clay', [id])).status, 200)
  assert.equal((await ask('GET', `/museums/clay/prepared/${p.id}`, me)).body.state, 'done', 'done by itself when nothing of it waits')
})

test('what is different since is named: a value, a record, a change that is gone', async () => {
  const [a, b, d] = [await draft('a1', 'One'), await draft('a2', 'Two'), await draft('a3', 'Three')], p = await fine('prepare_publication', { museum: 'clay', ids: [a, b, d], why: 'x' })
  await db.run("UPDATE sd_changes SET after = '\"Something else\"' WHERE id = $1", [a])
  assert.equal((await ask('DELETE', `/museums/clay/changes/${b}`, me)).status, 200)
  await db.run("UPDATE content_items SET json = $1, updated_at = '2026-12-20T10:00:00.000Z' WHERE exhibition_id = 'clay-traditions' AND id = 'a3'", [JSON.stringify({ id: 'a3', title: 'By the studio', description: 'A story' })])
  const now = (await ask('GET', `/museums/clay/prepared/${p.id}`, me)).body as PreparedNow
  assert.ok(['gone', 'record', 'value'].every((x) => what(now).includes(x as never)), JSON.stringify(now.changed))
  assert.equal(now.check?.conflicts.length, 1); assert.equal(now.waiting, 2)
  assert.match(now.changed.find((x) => x.what === 'value')!.message, /says something else now/)
})

test('proposals nobody has taken may be in it, and are counted; the person’s press refuses them until they are taken', async () => {
  const r = await c.callTool({ name: 'propose_changes', arguments: { museum: 'clay', why: 'x', proposal: true, edits: [{ type: 'artwork', id: 'a2', path: 'description', value: 'A longer story', base: await base(me, 'clay', 'artwork', 'a2') }] } }) as unknown as { structuredContent: { changes: { id: number }[] } }
  const id = r.structuredContent.changes[0].id, p = await fine('prepare_publication', { museum: 'clay', ids: [id], why: 'x' })
  assert.deepEqual([p.waiting, p.untaken, p.check?.ok], [1, 1, false])
  assert.equal((await ask('POST', '/museums/clay/publish', me, { ids: [id], digest: 'x' })).status, 409)
})

test('rules are only wished for: they stay as they are, and an owner sets them', async () => {
  const p = await fine('wish_rules', { museum: 'clay', on: ['second', 'described'], why: 'Two pairs of eyes' }), rules = async () => (await ask('GET', '/museums/clay/rules', me)).body.items.filter((x: { on: boolean }) => x.on).map((x: { id: string }) => x.id)
  assert.deepEqual([p.adds, p.takesAway, await rules()], [['second', 'described'], [], []])
  await refused('wish_rules', { museum: 'clay', on: ['no-such'], why: 'x' }, /cannot be asked for/); await refused('wish_rules', { museum: 'clay', on: [], why: 'x' }, /the rules already/)
  await ask('PUT', '/museums/clay/rules', me, { on: ['second'] })
  const q = (await ask('GET', `/museums/clay/prepared/${p.id}`, me)).body as PreparedNow
  assert.deepEqual([q.adds, what(q)], [['described'], ['rules']])
  const less = await fine('wish_rules', { museum: 'clay', on: [], why: 'Faster' })
  assert.deepEqual([less.takesAway, await rules()], [['second'], ['second']])
  await ask('PUT', '/museums/clay/rules', me, { on: [] })
})

test('refused: what does not wait, a time gone by, another museum’s change, too many, and what is somebody else’s', async () => {
  const id = await draft('a1', 'Once more'), gone = (await db.one<{ id: number }>("SELECT id FROM sd_changes WHERE museum = 'clay' AND state = 'undone' LIMIT 1"))!.id, other = (await db.one<{ id: number }>("SELECT id FROM sd_changes WHERE museum = 'stone' LIMIT 1"))!.id
  await refused('prepare_publication', { museum: 'clay', ids: [gone], why: 'x' }, /does not wait any more/); await refused('prepare_publication', { museum: 'clay', ids: [id, other], why: 'x' }, /does not exist here/)
  await refused('prepare_publication', { museum: 'clay', ids: [id], why: 'x', wished: '2020-01-01T00:00:00Z' }, /has passed/)
  await grant(db, 'curator@example.org', 'clay', 'curator'); const cur = await signIn(db, 'curator@example.org')
  const theirsOne = (await ask('POST', '/museums/clay/prepared', cur, { kind: 'publication', ids: [id], why: 'x' })).body as PreparedNow
  await refused('withdraw_prepared', { museum: 'clay', id: theirsOne.id }, /not_allowed/)
  const mine = await fine('prepare_publication', { museum: 'clay', ids: [id], why: 'x' })
  assert.equal((await ask('PATCH', `/museums/clay/prepared/${mine.id}`, cur, { state: 'set_aside' })).status, 403)
  assert.equal((await ask('PATCH', `/museums/clay/prepared/${mine.id}`, `Bearer ${all}`, { state: 'done' })).status, 403, 'only a person says it is done')
  assert.equal((await ask('GET', `/museums/stone/prepared/${mine.id}`, me)).status, 404)
  assert.equal((await fine('withdraw_prepared', { museum: 'clay', id: mine.id })).state, 'set_aside')
  await refused('withdraw_prepared', { museum: 'clay', id: mine.id }, /ended already/)
  const reads = await token(db, OWNER, ['read'])
  assert.equal((await ask('POST', '/museums/clay/prepared', `Bearer ${reads}`, { kind: 'publication', ids: [id], why: 'x' })).status, 403)
  for (let i = 0; i < 25; i++) if ((await call('prepare_publication', { museum: 'clay', ids: [id], why: 'x' })).isError) { assert.ok(i > 10); return }
  assert.fail('there is no end to it')
})

test('how the museum writes is only wished for: a person saves it, and hears when it was changed meanwhile', async () => {
  await db.run("UPDATE sd_prepared SET state = 'set_aside' WHERE state = 'waiting'")
  const house = async () => (await ask('GET', '/museums/clay/house', me)).body as { style: string; glossary: { word: string }[]; base: string }
  const p = await fine('wish_house_style', { museum: 'clay', style: 'Short sentences.', glossary: [{ word: 'Surahi', never: true }], why: 'The labels differ' })
  assert.deepEqual([p.kind, p.house?.style, p.house?.glossary[0].word, p.changed], ['house', 'Short sentences.', 'Surahi', []]); assert.deepEqual([(await house()).style, (await house()).base], ['', 'none'], 'nothing is told to anybody yet')
  await refused('wish_house_style', { museum: 'clay', glossary: [{ word: 'Pot', in: { xx: 'x' } }], why: 'x' }, /no language/)
  await grant(db, 'looks@example.org', 'clay', 'viewer'); const looks = await signIn(db, 'looks@example.org')
  assert.equal((await ask('PATCH', `/museums/clay/prepared/${p.id}`, looks, { state: 'done' })).status, 403)
  assert.equal((await ask('PUT', '/museums/clay/house', me, { style: 'Plain words.', glossary: [], base: 'none' })).status, 200)
  assert.deepEqual(what((await ask('GET', `/museums/clay/prepared/${p.id}`, me)).body as PreparedNow), ['house'])
  await refused('wish_house_style', { museum: 'clay', style: 'Plain words.', why: 'x' }, /writes already/)
  assert.equal((await ask('PUT', '/museums/clay/house', me, { ...p.house, base: (await house()).base })).status, 200)
  assert.equal((await ask('PATCH', `/museums/clay/prepared/${p.id}`, me, { state: 'done' })).body.state, 'done'); assert.equal((await house()).style, 'Short sentences.')
})

test('the same by hand: a curator makes a publication ready and asks for rules, and neither happens by it', async () => {
  await grant(db, 'curator@example.org', 'clay', 'curator'); const cur = await signIn(db, 'curator@example.org'), id = await draft('a2', 'By hand'), n = await batches()
  const p = (await ask('POST', '/museums/clay/prepared', cur, { kind: 'publication', ids: [id], note: 'By hand', why: 'For Monday' })).body as PreparedNow
  assert.deepEqual([p.agent, p.by, p.note, p.state], [null, 'curator@example.org', 'By hand', 'waiting'])
  const r = await ask('POST', '/museums/clay/prepared', cur, { kind: 'rules', on: ['second'], why: 'Two pairs of eyes' }); assert.equal(r.status, 201)
  assert.equal((await ask('PUT', '/museums/clay/rules', cur, { on: ['second'] })).status, 403)
  assert.equal(await batches(), n); assert.equal((await publish(me, 'clay', [id])).status, 200)
  const list = (await ask('GET', '/museums/clay/prepared', me)).body.items as PreparedNow[]
  assert.equal(list.find((x) => x.id === p.id)?.state, 'done')
})
