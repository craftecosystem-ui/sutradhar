/** The ledger: a value set for a museum, a room, an hour; the nearest wins; limits; proposals; publishing, putting back, copies. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { after, before, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { setMuseums } from '../../src/server/museum/registry'
import { nearest } from '../../src/shared/reach'
import { FIXTURES, fullWorld, HOME, photograph, publish } from './museums'
import { token } from './connector'
import { ask, OWNER, signIn } from './world'

let db: Db, me: string
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ledger-')), M = '/museums/clay', V = 'value'
const code = [{ file: 'a.ts', line: 1 }], line = (id: string, more: object) => ({ id, area: 'sky', name: id, code, now: 1, reach: ['museum'], by: { value: true }, since: 'abcdef1', ...more })
const num = (more: object = {}) => ({ control: 'slider', min: 0, max: 2, step: 0.1, unit: '×', ...more }), all = ['museum', 'exhibition', 'room', 'work', 'lang', 'hour', 'quality']
const ledger = {
  schema: 1, museum: 'clay', commit: 'a'.repeat(40), hours: ['day', 'night'], qualities: ['low', 'high'],
  items: [
    line('light.strength', { name: 'Strength of the light', words: ['brightness'], form: num(), reach: all, nowAt: [{ at: 'museum;hour:night', value: 0.5 }] }),
    line('walk.speed', { name: 'Walking', area: 'walking', form: num({ max: 9 }), now: 2 }),
    line('walk.run', { name: 'Running', area: 'walking', form: num({ max: 9, notBelow: 'walk.speed' }), now: 4 }),
    line('walk.sway', { form: num(), now: 0.15 }),
    line('look.colour', { name: 'Colour', area: 'look', form: { control: 'colour' }, now: '#ffffff' }),
    line('works.title', { name: 'Name of a work', area: 'works', form: { control: 'text', maxLength: 20 }, now: { says: 'its own' }, reach: ['work'], by: { record: { type: 'artwork', path: 'title' } } }),
    line('stops.text', { name: 'Words of a stop', area: 'walks', form: { control: 'text' }, now: { says: 'each its own' }, by: { record: { type: 'tour', path: 'stops[].text' } } }),
    line('exhibition.subtitle', { name: 'Subtitle', area: 'home', form: { control: 'text' }, now: '', by: { record: { type: 'exhibition', path: 'subtitle' } } }),
    line('shop.price', { name: 'Price', area: 'bazaar', form: num(), people: true }),
    line('sky.future', { form: num(), since: null }),
    line('sky.baked', { form: null, reach: [], since: null, by: { none: 'It needs a new bake.' } }),
  ],
}
before(async () => {
  db = await fullWorld(); me = await signIn(db, OWNER)
  fs.cpSync(FIXTURES, dir, { recursive: true })
  const f = path.join(dir, 'clay/manifest.json'), m = JSON.parse(fs.readFileSync(f, 'utf8')), room = (id: string) => ({ id, name: `The ${id}`, level: 'l', floor: 0, outline: [[[0, 0], [1, 0], [1, 1]]] })
  fs.writeFileSync(f, JSON.stringify({ ...m, rooms: [room('hall'), room('court')], languages: [{ id: 'ta', name: 'Tamil', native: 'தமிழ்', dir: 'ltr', shown: true }] }))
  fs.writeFileSync(path.join(dir, 'clay/control.json'), JSON.stringify(ledger))
  setMuseums(dir)
})
after(async () => { setMuseums(undefined); fs.rmSync(dir, { recursive: true, force: true }) })

const look = async (id: string, at = 'museum', as = me) => (await ask('GET', `${M}/controls?at=${encodeURIComponent(at)}`, as)).body.items.find((x: { id: string }) => x.id === id)
const set = async (id: string, at: string, value: unknown, more: object = {}, as = me) => ask('POST', `${M}/changes`, as, { edits: [{ type: V, id, path: at, op: value === undefined ? 'unset' : 'set', value, base: (await look(id, 'museum', me)).base ?? 'x' }], ...more })
const out = async (...r: { status: number; body: { changes: { id: number }[] } }[]) => { for (const x of r) assert.equal(x.status, 200, JSON.stringify(x.body)); const p = await publish(me, 'clay', r.flatMap((x) => x.body.changes.map((y) => y.id))); assert.equal(p.status, 200, JSON.stringify(p.body)); return p.body }
const rows = async () => (await db.query<{ scope: string; key: string; json: unknown }>("SELECT scope, key, json FROM sd_values WHERE museum = 'clay' AND key LIKE '%.%' ORDER BY key, scope"))

test('nobody has set it: the museum’s own value holds, and it is said so', async () => {
  const a = await look('light.strength'); assert.deepEqual([a.value, a.from, a.inherited, a.set, a.offered, a.can], [1, 'museum itself', null, [], true, true])
  assert.equal((await look('light.strength', 'room:hall;hour:night')).value, 0.5, 'its own value at night')
  const b = await look('works.title'); assert.deepEqual([b.value, b.says, b.edit], [null, 'its own', null])
  assert.deepEqual([(await look('sky.baked')).why, (await look('sky.future')).offered], ['It needs a new bake.', false])
  assert.deepEqual((await ask('GET', `${M}/controls?q=BRIGHT`, me)).body.items.map((x: { id: string }) => x.id), ['light.strength'])
  assert.equal((await ask('GET', '/museums/stone/controls', me)).status >= 400, true, 'a museum without a ledger says so')
})

test('a draft reaches nobody; published, the nearest wins, no other museum moves, and the museum reads the same', async () => {
  const was = await photograph(db), a = await set('light.strength', 'museum', 1.5), b = await set('light.strength', 'room:hall;hour:night', 0.2)
  assert.deepEqual(await rows(), [])
  assert.deepEqual([(await look('light.strength')).value, (await look('light.strength')).draft], [1, { value: 1.5 }])
  assert.equal(b.body.changes[0].label, 'The hall, hour: night'); assert.equal(b.body.changes[0].title, 'Strength of the light')
  await out(a, b)
  const now = await photograph(db); for (const m of ['stone', 'hand-block']) assert.deepEqual(now[m], was[m])
  const kept = await rows(); assert.deepEqual(kept, [{ scope: 'museum', key: 'light.strength', json: 1.5 }, { scope: 'room:hall;hour:night', key: 'light.strength', json: 0.2 }])
  for (const [at, v, from] of [['museum', 1.5, 'museum'], ['room:court', 1.5, 'museum'], ['room:hall', 1.5, 'museum'], ['room:hall;hour:night;quality:low', 0.2, 'room:hall;hour:night']] as const) {
    const x = await look('light.strength', at); assert.deepEqual([x.value, x.from], [v, from], at)
  }
  assert.equal(nearest(kept, 'light.strength', { room: 'hall', hour: 'night' })?.json, 0.2, 'the function the museum has')
  const x = await look('light.strength', 'room:hall;hour:night'); assert.deepEqual([x.inherited.value, x.inherited.from], [1.5, 'museum'])
})

test('back to the inherited value, and an older state put back', async () => {
  const n = (await ask('GET', `${M}/batches`, me)).body.items[0].number
  await out(await set('light.strength', 'room:hall;hour:night', undefined))
  assert.equal((await look('light.strength', 'room:hall;hour:night')).value, 1.5)
  const back = await ask('POST', `${M}/batches/${n}/back`, me); assert.equal(back.status, 200, JSON.stringify(back.body))
  assert.equal((await look('light.strength', 'room:hall;hour:night')).value, 0.2)
  assert.ok((await ask('GET', `${M}/history?type=value&id=light.strength`, me)).body.items.length >= 3)
})

test('limits, steps, places and what the museum does not read are refused, with the reason', async () => {
  for (const [id, at, v, words] of [
    ['light.strength', 'museum', 2.1, /at most 2/], ['light.strength', 'museum', -1, /at least 0/], ['light.strength', 'museum', 0.25, /steps of 0.1/], ['light.strength', 'museum', '1', /is a number/], ['light.strength', 'museum', null, /unset/],
    ['light.strength', 'room:cellar', 1, /no room/], ['light.strength', 'museum;hour:noon', 1, /day, night/], ['light.strength', 'museum;quality:mid', 1, /low, high/], ['light.strength', 'museum;lang:hi', 1, /no language/], ['light.strength', 'work:artwork/none', 1, /no such work/], ['light.strength', '*', 1, /where it is to hold/], ['light.strength', 'room:hall;quality:low;hour:day', 1, /in this order/],
    ['walk.speed', 'room:hall', 1, /only by museum/], ['look.colour', 'museum', 'red', /colour/], ['sky.future', 'museum', 1, /not read by this museum yet/], ['sky.baked', 'museum', 1, /new bake/], ['no.such', 'museum', 1, /nothing called/],
  ] as const) { const r = await set(id === 'no.such' ? 'walk.run' : id, at, v), s = id === 'no.such' ? await ask('POST', `${M}/changes`, me, { edits: [{ type: V, id, path: at, value: v, base: 'x' }] }) : r; assert.equal(s.status, 400, `${id} ${at}`); assert.match(s.body.message, words) }
  // its own value lies between two steps, and may be chosen again
  const own = await set('walk.sway', 'museum', 0.15); assert.equal(own.status, 200); await ask('DELETE', `${M}/changes/${own.body.changes[0].id}`, me)
  await ask('DELETE', `${M}/changes/${(await ask('GET', `${M}/changes`, me)).body.items[0]?.id}`, me)
  assert.equal((await ask('PUT', `${M}/values/museum/light.strength`, me, { value: 9, base: 'new' })).status, 400, 'no way round drafts')
})

test('two values that contradict each other do not go out; together they do', async () => {
  const a = await set('walk.speed', 'museum', 6); assert.equal(a.status, 200)
  const no = await publish(me, 'clay', [a.body.changes[0].id]); assert.equal(no.status, 422); assert.match(no.body.message, /“Running” \(4\) would be below “Walking” \(6\)/)
  await out(a, await set('walk.run', 'museum', 7))
})

test('a line that lies in a record changes that record, by the ledger’s limits', async () => {
  const at = 'work:artwork/a1', x = await look('works.title', at); assert.deepEqual([x.value, x.edit], ['clay 1', { type: 'artwork', id: 'a1', path: 'title' }])
  const send = (value: string) => ask('POST', `${M}/changes`, me, { edits: [{ type: V, id: 'works.title', path: at, value, base: x.base }] })
  assert.match((await send('x'.repeat(21))).body.message, /20 letters/)
  const r = await send('A new name'); assert.equal(r.body.changes[0].type, 'artwork'); await out(r)
  assert.equal((await db.one<{ t: string }>("SELECT json->>'title' AS t FROM content_items WHERE exhibition_id = $1 AND id = 'a1'", [HOME.clay]))!.t, 'A new name')
})

test('a line of every entry of a list is shown and says where to change it; one of an exhibition finds its row', async () => {
  const s = await look('stops.text'); assert.deepEqual([s.edit, s.can, s.says], [null, false, 'each its own'])
  assert.match((await ask('POST', `${M}/changes`, me, { edits: [{ type: V, id: 'stops.text', path: 'museum', value: 'x', base: 'x' }] })).body.message, /in its record/)
  const x = await look('exhibition.subtitle'); assert.deepEqual([x.value, x.edit], ['Second', { type: 'exhibition', id: HOME.clay, path: 'subtitle' }])
  assert.match((await ask('POST', `${M}/changes`, me, { edits: [{ type: V, id: 'exhibition.subtitle', path: 'museum', value: 'x', base: x.base }] })).body.message, /exhibition:<id>/)
  await out(await ask('POST', `${M}/changes`, me, { edits: [{ ...x.edit, value: 'Third', base: x.base }] })); assert.equal((await look('exhibition.subtitle')).value, 'Third')
  assert.equal((await look('works.title', 'work:artwork/none')).edit, null, 'a work that is not there')
})

test('an agent proposes a value, a person takes it; money stays a person’s; somebody else’s save is a conflict', async () => {
  const bot = `Bearer ${await token(db, OWNER, ['read', 'propose'])}`, p = await set('look.colour', 'museum', '#112233', {}, bot); assert.equal(p.status, 200, JSON.stringify(p.body)); assert.equal(p.body.changes[0].state, 'proposed')
  assert.equal((await set('shop.price', 'museum', 1, {}, bot)).status, 403); assert.equal((await look('shop.price', 'museum', bot)).can, false)
  const took = await ask('POST', `${M}/changes/decide`, me, { ids: [p.body.changes[0].id], take: true }); await out(took); assert.equal((await look('look.colour')).value, '#112233')
  const base = (await look('look.colour')).base, edit = (value: string) => ask('POST', `${M}/changes`, me, { edits: [{ type: V, id: 'look.colour', path: 'museum', value, base }] })
  await out(await edit('#445566')); const late = await edit('#778899'); assert.equal(late.status, 409); assert.deepEqual([late.body.conflicts[0].theirs, late.body.conflicts[0].yours], ['#445566', '#778899'])
})

test('a safety copy holds the values, and going back to it makes drafts', async () => {
  const c = await ask('POST', `${M}/copies`, me, {}); assert.equal(c.status, 201)
  await out(await set('light.strength', 'museum', 0.3), await set('light.strength', 'room:court', 0.4))
  const b = await ask('POST', `${M}/copies/${c.body.id}/back`, me, {}); assert.deepEqual(b.body.changes?.map((x: { type: string; item: string }) => [x.type, x.item]), [[V, 'light.strength']], JSON.stringify(b.body)); await out(b)
  assert.deepEqual((await rows()).filter((r) => r.key === 'light.strength').map((r) => [r.scope, r.json]), [['museum', 1.5], ['room:hall;hour:night', 0.2]])
})
