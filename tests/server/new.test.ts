/** A museum made here: what it is made of, its records, and what the world may read. The four others stay byte for byte as they are. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { ask, OWNER, signIn, type Answer } from './world'
import { change, grant, photograph, publish, REAL, realWorld, theirs } from './museums'

let db: Db, me: string, was: Record<string, string[]>
before(async () => { db = await realWorld(); me = await signIn(db, OWNER); was = await photograph(db) })
after(() => db.close())
const ids = (r: Answer) => r.body.changes.map((x: { id: number }) => x.id)
async function othersStay() {
  const now = await photograph(db)
  for (const m of REAL) assert.deepEqual(now[m], was[m], m)
  assert.deepEqual(theirs(now.shared), theirs(was.shared), 'the tables all museums share')
  assert.deepEqual(theirs(now.wood), [], 'and nothing of the new one is in them')
}
const field = (path: string, label: string, control: string, more: object = {}) => ({ path, label, control, group: 'Words', ...more })
const type = (id: string, fields: object[], more: object = {}) => ({ id, name: id, plural: `${id}s`, store: { table: 'sd_values', key: id }, many: true, of: 'museum', shows: 'at-once', titlePath: 'title', fields, ...more })

test('only an owner of every museum makes one; a name that is taken is refused', async () => {
  const one = await signIn(db, 'clay-owner@example.org')
  await grant(db, 'clay-owner@example.org', 'clay', 'owner')
  was = await photograph(db)
  assert.equal((await ask('POST', '/museums', one, { id: 'wood', name: 'Wood' })).status, 403)
  for (const id of ['clay', 'metal']) assert.equal((await ask('POST', '/museums', me, { id, name: 'X' })).status, 409)
  for (const id of ['', 'Wood', '../x', '-a']) assert.equal((await ask('POST', '/museums', me, { id, name: 'X' })).status, 400)
  assert.equal((await ask('POST', '/museums', me, { id: 'wood', name: 'Wood', address: 'javascript:alert(1)' })).status, 400)
  const r = await ask('POST', '/museums', me, { id: 'wood', name: 'The Turned Bowl', craft: 'Wood', start: 'empty' })
  assert.equal(r.status, 201, JSON.stringify(r.body))
  assert.deepEqual([r.body.state, r.body.ready, r.body.exhibitions, r.body.access.role], ['draft', true, [], 'owner'])
  assert.equal((await ask('GET', '/museums/wood', one)).status, 404)
  await othersStay()
})

test('what it is made of: checked, and two people do not undo each other', async () => {
  const load = async () => (await ask('GET', '/museums/wood/manifest', me)).body, a = await load()
  const next = { ...a, levels: [{ id: 'g', name: 'Ground', y: 0 }], rooms: [{ id: 'hall', name: 'Hall', level: 'g', floor: 0, outline: [[[0, 0], [4, 0], [4, 4]]] }], stands: [{ id: 's1', room: 'hall', at: [1, 0, 1], yaw: 0, kind: 'plinth', fits: ['bowl'] }],
    types: [type('bowl', [field('title', 'Title', 'text', { required: true, maxLength: 40, translations: { path: 'i18n.{lang}.title', languages: ['hi'] } }), field('height', 'Height', 'number', { min: 0.01, max: 2, unit: 'm' }), field('stand', 'Place', 'stand'), field('maker', 'Maker', 'item', { to: 'turner' }), field('steps', 'Steps', 'list'), field('steps[].text', 'Text', 'text', { required: true }), field('notes', 'Notes', 'longtext', { staffOnly: true })], { standPath: 'stand' }), type('turner', [field('title', 'Name', 'text')])] }
  const put = (manifest: unknown, base: unknown = a) => ask('PATCH', '/museums/wood', me, { manifest, was: base })
  for (const [k, bad] of Object.entries({
    'a table of the others': { ...next, types: [{ ...next.types[0], store: { table: 'content_items', collection: 'artworks' } }, next.types[1]] },
    'another key': { ...next, types: [{ ...next.types[0], store: { table: 'sd_values', key: 'note' } }, next.types[1]] },
    'a kind that is not there': { ...next, types: [next.types[0]] },
    'another id': { ...next, id: 'clay' },
    'a field with a bad name': { ...next, types: [type('bowl', [field('__proto__.x', 'X', 'text')], { titlePath: undefined })] },
    'a key nobody knows': { ...next, strange: 1 },
  })) assert.equal((await put(bad)).status, 400, k)
  assert.equal((await put(next)).status, 200)
  assert.equal((await put(next)).status, 409, 'loaded before the change')
  assert.equal((await ask('PATCH', '/museums/clay', me, { manifest: next, was: a })).status, 501)
  assert.equal((await load()).types.length, 2)
  await othersStay()
})

test('its records: edit, its own checks, publish, history, trash, put back; the world reads them once it is live', async () => {
  const send = (id: string, path: string, value: unknown, more: object = {}) => change(me, 'wood', 'bowl', id, path, value, more), make = { op: 'create', base: 'new~0' }
  for (const [k, v] of Object.entries({ unknown: { title: 'A', colour: 'red' }, tall: { title: 'A', height: 3 }, long: { title: 'x'.repeat(41) }, nowhere: { title: 'A', stand: 's9' }, list: { title: 'A', steps: [{ words: 'x' }] } })) assert.ok([400, 422].includes((await send('b1', '', v, make)).status), k)
  const c = await send('b1', '', { title: 'A bowl', height: 0.2, stand: 's1', maker: 'ravi', steps: [{ text: 'Turn' }], notes: 'Not for visitors', i18n: { hi: { title: 'कटोरा' } } }, make)
  assert.equal(c.status, 200, JSON.stringify(c.body))
  const early = await publish(me, 'wood', ids(c))
  assert.equal(early.status, 422); assert.match(early.body.message, /ravi/)
  const maker = await change(me, 'wood', 'turner', 'ravi', '', { title: 'Ravi' }, make)
  const first = await publish(me, 'wood', [...ids(c), ...ids(maker)])
  assert.equal(first.status, 200, JSON.stringify(first.body))
  assert.equal((await ask('GET', '/museums/wood/records?type=bowl', me)).body.items[0].room, 'hall')
  assert.equal((await ask('GET', '/museums', me)).body.items.find((m: { id: string }) => m.id === 'wood').counts.records, 2)
  assert.equal((await publish(me, 'wood', ids(await send('b1', 'title', 'A better bowl')))).status, 200)
  assert.equal((await ask('GET', '/museums/wood/history?type=bowl&id=b1', me)).body.items.length, 2)
  // the world
  assert.equal((await ask('GET', '/v1/museums/wood', null)).status, 404, 'a draft is nobody’s business')
  assert.equal((await ask('PATCH', '/museums/wood', me, { state: 'live', name: 'The Bowl' })).status, 200)
  await send('b1', 'title', 'Only a draft')
  const w = await ask('GET', '/v1/museums/wood', null)
  assert.deepEqual([w.status, w.body.name, w.body.content.bowl[0].title, w.body.content.bowl[0].notes], [200, 'The Bowl', 'A better bowl', undefined])
  assert.equal(w.body.content.bowl[0].i18n.hi.title, 'कटोरा')
  assert.equal((await ask('GET', '/v1/museums/clay', null)).body.content, null)
  assert.equal((await ask('GET', '/v1/museums/metal', null)).body.content, null, 'metal is live too, and reads its own')
  // a kind with records in it stays
  const m = (await ask('GET', '/museums/wood/manifest', me)).body
  assert.equal((await ask('PATCH', '/museums/wood', me, { manifest: { ...m, types: [] }, was: m })).status, 409)
  // neither does what records use: nobody could save them again
  const less = (f: (t: { fields: { path: string; max?: number }[] }) => unknown) => ask('PATCH', '/museums/wood', me, { manifest: { ...m, types: m.types.map((t: { id: string; fields: { path: string }[] }) => (t.id === 'bowl' ? { ...t, fields: f(t) } : t)) }, was: m })
  const gone = await less((t) => t.fields.filter((x) => x.path !== 'height')), tight = await less((t) => t.fields.map((x) => (x.path === 'height' ? { ...x, max: 0.1 } : x)))
  assert.deepEqual([gone.status, tight.status], [409, 409]); assert.match(gone.body.message, /2 records do not fit/) // the stored one and the draft
  // away, back, and as it was at the beginning
  const open = (await ask('GET', '/museums/wood/changes?state=draft', me)).body.items
  await ask('DELETE', `/museums/wood/changes/${open[0].id}`, me)
  assert.equal((await publish(me, 'wood', ids(await send('b1', '', null, { op: 'delete' })))).status, 200)
  const t = (await ask('GET', '/museums/wood/trash', me)).body.items[0]
  assert.equal((await publish(me, 'wood', ids(await send('b1', '', t.rev, { op: 'restore', base: 'new~0' })))).status, 200)
  assert.equal((await ask('POST', `/museums/wood/batches/${first.body.number}/back`, me, {})).status, 200)
  assert.equal((await ask('GET', '/museums/wood/records/bowl/b1', me)).body.published.title, 'A bowl')
  assert.equal((await ask('GET', '/museums/wood/figures?days=7', me)).status, 200)
  await othersStay()
})

test('one that begins from each museum there is: its kinds, rooms and places, without its works', async () => {
  for (const from of REAL) {
    const r = await ask('POST', '/museums', me, { id: `from-${from}`, name: `From ${from}`, start: from })
    assert.equal(r.status, 201, `${from}: ${JSON.stringify(r.body)}`)
    const a = (await ask('GET', `/museums/${from}/manifest`, me)).body, b = (await ask('GET', `/museums/from-${from}/manifest`, me)).body
    assert.deepEqual([b.rooms, b.stands.length], [a.rooms, a.stands.length])
    assert.ok(b.types.every((t: { store: { table: string } }) => t.store.table === 'sd_values')); assert.ok(!JSON.stringify(b).includes('readBy'))
    assert.equal((await ask('GET', `/museums/from-${from}/records`, me)).body.items.length, 0)
    assert.equal((await ask('PATCH', `/museums/from-${from}`, me, { manifest: b, was: b })).status, 200, 'what was copied is itself in order')
  }
  await othersStay()
})
