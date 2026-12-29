/** The ledger: a value set for a museum, a room, an hour; the nearest wins; limits; proposals; publishing, putting back, copies. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { after, before, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { doWhatIsDue } from '../../src/server/museum/clock'
import { rightsFor } from '../../src/server/museum/controls'
import { setMuseums } from '../../src/server/museum/registry'
import { hashOf } from '../../src/server/auth/session'
import { nearest } from '../../src/shared/reach'
import { rank } from '../../src/server/agent/kit/controls'
import { FIXTURES, fullWorld, HOME, photograph, publish } from './museums'
import { serve, today, token } from './connector'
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
    line('words.moment.arrival:eye', { name: 'The way in', area: 'languages', form: { control: 'text', maxLength: 20 }, now: { says: 'The way in' }, reach: ['museum', 'lang'], english: true }),
    line('words.go', { name: 'Go in', area: 'languages', form: { control: 'text', maxLength: 20 }, now: { says: 'Go in' }, reach: ['museum', 'lang'], english: true }),
    line('sky.hours', { name: 'Hours', form: { control: 'list', options: [{ value: 'day', label: 'Day' }, { value: 'night', label: 'Night' }], whole: true }, now: { says: 'all' } }),
    line('shop.price', { name: 'Price', area: 'bazaar', form: num(), people: true }),
    line('film.lines', { name: 'Lines of the film', area: 'walks', form: { control: 'pairs', maxLength: 12 }, now: { 1: 'One.' }, reach: ['museum', 'lang'] }),
    line('pictures.focus', { name: 'The most important place of a picture', area: 'works', form: { control: 'spot' }, now: { says: 'the middle' }, reach: ['work'] }),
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

test('a value the museum would pass over is shown as such, and the next one holds', async () => {
  await db.run("INSERT INTO sd_values (museum, scope, key, json, updated_at) VALUES ('clay', 'room:court', 'light.strength', '99', now())")
  const x = await look('light.strength', 'room:court'); assert.deepEqual([x.value, x.from, x.set.find((s: { scope: string }) => s.scope === 'room:court').holds], [1.5, 'museum', false])
  await db.run("DELETE FROM sd_values WHERE museum = 'clay' AND scope = 'room:court'")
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

test('a text without a language is the English one: another language says it has the museum’s own until it is set for it', async () => {
  await out(await set('words.go', 'museum', 'Come in'))
  const [en, ta] = [await look('words.go'), await look('words.go', 'museum;lang:ta')]
  assert.deepEqual([en.value, ta.value, ta.from, ta.inherited, ta.set.length], ['Come in', null, 'museum itself', null, 1]); assert.match(ta.says, /own in this language/)
  await out(await set('words.go', 'museum;lang:ta', 'வாங்க'))
  const now = await look('words.go', 'museum;lang:ta'); assert.deepEqual([now.value, now.inherited.value, now.inherited.from], ['வாங்க', null, 'museum itself'])
  await out(await set('words.go', 'museum', undefined), await set('words.go', 'museum;lang:ta', undefined))
})

test('a museum’s own key may have a colon in it: set, published, in the history and taken back like any other', async () => {
  const id = 'words.moment.arrival:eye'
  const p = await set(id, 'museum;lang:ta', 'வா'); await out(p)
  assert.deepEqual((await rows()).filter((r) => r.key === id), [{ scope: 'museum;lang:ta', key: id, json: 'வா' }])
  assert.ok((await ask('GET', `${M}/history?type=value&id=${encodeURIComponent(id)}`, me)).body.items.length >= 1)
  assert.notEqual((await ask('PUT', `${M}/values/${encodeURIComponent('museum;lang:ta')}/${encodeURIComponent(id)}`, me, { value: 'x'.repeat(21), base: 'x' })).status, 404)
  await out(await set(id, 'museum;lang:ta', undefined)); assert.equal((await look(id, 'museum;lang:ta')).value, null)
})

test('two values that contradict each other do not go out; together they do', async () => {
  const a = await set('walk.speed', 'museum', 6); assert.equal(a.status, 200)
  const no = await publish(me, 'clay', [a.body.changes[0].id]); assert.equal(no.status, 422); assert.match(no.body.message, /“Running” \(4\) would be below “Walking” \(6\)/)
  await out(a, await set('walk.run', 'museum', 7))
})

test('a line that lies in a record changes that record, by the ledger’s limits', async () => {
  const at = 'work:artwork/a1', x = await look('works.title', at); assert.deepEqual([x.value, x.edit], ['clay 1', { type: 'artwork', id: 'a1', path: 'title', exhibition: HOME.clay }])
  const send = (value: string) => ask('POST', `${M}/changes`, me, { edits: [{ type: V, id: 'works.title', path: at, value, base: x.base }] })
  assert.match((await send('x'.repeat(21))).body.message, /20 letters/)
  const r = await send('A new name'); assert.equal(r.body.changes[0].type, 'artwork'); await out(r)
  assert.equal((await db.one<{ t: string }>("SELECT json->>'title' AS t FROM content_items WHERE exhibition_id = $1 AND id = 'a1'", [HOME.clay]))!.t, 'A new name')
})

test('names with a text each: one that is too long is told here, for the museum would pass over all of them', async () => {
  const at = 'museum;lang:ta'; assert.deepEqual((await look('film.lines', at)).value, { 1: 'One.' })
  assert.match((await set('film.lines', at, { 1: 'x'.repeat(13), 2: 'b' })).body.message, /12 letters.* has 13/)
  assert.match((await set('film.lines', at, { 1: 2 })).body.message, /a text each/)
  const r = await set('film.lines', at, { 1: 'b' }); assert.equal(r.status, 200, JSON.stringify(r.body))
  assert.equal((await ask('DELETE', `${M}/changes/${r.body.changes[0].id}`, me)).status, 200)
  // who translates may write them, in a language of their own only
  const l = ledger.items.find((x) => x.id === 'film.lines')!; assert.deepEqual([rightsFor(l as never, at).includes('words'), rightsFor(l as never, 'museum').includes('words')], [true, false])
})

test('a line of every entry of a list is shown and says where to change it; one of an exhibition finds its row', async () => {
  const s = await look('stops.text'); assert.deepEqual([s.edit, s.can, s.says], [null, false, 'each its own'])
  assert.match((await ask('POST', `${M}/changes`, me, { edits: [{ type: V, id: 'stops.text', path: 'museum', value: 'x', base: 'x' }] })).body.message, /in its record/)
  const x = await look('exhibition.subtitle'); assert.deepEqual([x.value, x.edit], ['Second', { type: 'exhibition', id: HOME.clay, path: 'subtitle', exhibition: null }])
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

/* ------------------------------------------------------------------ the same, through the connector */
type Out = { isError?: boolean; structuredContent: any; content: { text: string }[] } // eslint-disable-line @typescript-eslint/no-explicit-any

test('through the connector: found by a sentence, read at places, proposed at a place, tried, taken back to the wider value', async () => {
  const s = await serve(), c = await today(s.url, await token(db, OWNER)), call = async (name: string, a: object) => (await c.callTool({ name, arguments: { museum: 'clay', ...a } })) as unknown as Out
  const f = (await call('find_controls', { q: 'please make the hall brighter', at: 'room:hall' })).structuredContent
  assert.equal(f.items[0].id, 'light.strength', JSON.stringify(f.items.map((x: { id: string }) => x.id))); assert.deepEqual(f.hours, ['day', 'night'])
  const p1 = (await call('find_controls', { limit: 3 })).structuredContent, p2 = (await call('find_controls', { limit: 200, cursor: p1.next })).structuredContent
  assert.deepEqual([...p1.items, ...p2.items].map((x: { id: string }) => x.id), ledger.items.map((x) => (x as { id: string }).id)); assert.equal(p2.next, null)
  const by = new Map(p2.items.map((x: { id: string }) => [x.id, x])) as Map<string, { can: boolean; why: string }>
  assert.deepEqual([by.get('shop.price')!.can, by.get('shop.price')!.why, by.get('sky.baked')!.why], [false, 'Only a person changes this.', 'It needs a new bake.'])
  const r = (await call('read_control', { id: 'light.strength', at: ['museum', 'room:hall;hour:night'] })).structuredContent; assert.equal(r.places.length, 2)
  const base = r.control.base, before = await rows(), edit = { id: 'light.strength', at: 'room:court;quality:low', value: 0.7, base }
  const tried = await call('propose_controls', { why: 'x', dryRun: true, edits: [edit] }); assert.deepEqual([tried.isError, tried.structuredContent.dryRun, tried.structuredContent.changes[0].after], [undefined, true, 0.7], tried.content[0].text)
  assert.equal((await ask('GET', `${M}/controls?at=${encodeURIComponent('room:court;quality:low')}`, me)).body.items[0].waiting, r.control.waiting, 'a try keeps nothing')
  // the connection may write drafts, and still it is a proposal
  const p = (await call('propose_controls', { why: 'Dim for slow computers', edits: [edit] })).structuredContent; assert.equal(p.changes[0].state, 'proposed'); assert.match(p.decideAt, /\/decide\/clay\?ids=\d+$/)
  assert.deepEqual(await rows(), before)
  await out(await ask('POST', `${M}/changes/decide`, me, { ids: [p.changes[0].id], take: true })); assert.equal((await look('light.strength', 'room:court;quality:low')).value, 0.7)
  const now = (await call('read_control', { id: 'light.strength' })).structuredContent.control.base, u = (await call('propose_controls', { why: 'Back', edits: [{ id: 'light.strength', at: 'room:court;quality:low', inherit: true, base: now }] })).structuredContent
  await out(await ask('POST', `${M}/changes/decide`, me, { ids: [u.changes[0].id], take: true })); assert.equal((await rows()).some((x) => x.scope === 'room:court;quality:low'), false)
  for (const [e, words] of [[{ id: 'shop.price', value: 1, base: 'x' }, /person/], [{ id: 'sky.future', value: 1, base: 'x' }, /not read/], [{ id: 'walk.speed', at: 'room:hall', value: 1, base: 'x' }, /only by museum/], [{ id: 'walk.speed', base: 'x' }, /either/], [{ id: 'walk.speed', value: 1, inherit: true, base: 'x' }, /either/]] as const) { const no = await call('propose_controls', { why: 'x', edits: [e] }); assert.equal(no.isError, true); assert.match(no.content[0].text, words) }
  await c.close(); await s.close()
})

test('through the connector: two places compared, and one copied to the other', async () => {
  const s = await serve(), c = await today(s.url, await token(db, OWNER)), call = async (name: string, a: object) => (await c.callTool({ name, arguments: { museum: 'clay', ...a } })) as unknown as Out
  await out(await set('light.strength', 'room:hall', 0.9)); const d = (await call('compare_controls', { at: 'room:hall', otherAt: 'room:court' })).structuredContent
  assert.deepEqual(d.items.map((x: { id: string; one: { value: number } }) => [x.id, x.one.value]), [['light.strength', 0.9]])
  const y = (await call('copy_controls', { from: 'room:hall', at: 'room:court', why: 'Alike' })).structuredContent; assert.deepEqual(y.changes.map((x: { state: string; path: string; after: number }) => [x.state, x.path, x.after]), [['proposed', 'room:court', 0.9]])
  const z = (await call('copy_controls', { from: 'room:hall', at: 'museum', why: 'x', dryRun: true, ids: ['light.strength', 'shop.price', 'walk.speed'] })).structuredContent
  assert.deepEqual([z.changes.length, z.left.map((x: { id: string }) => x.id), z.alike], [1, ['shop.price'], 1])
  assert.match((await call('copy_controls', { why: 'x' })).content[0].text, /same/); assert.match((await call('copy_controls', { from: 'room:hall', ids: ['no.such'], why: 'x' })).content[0].text, /no such control/)
  await c.close(); await s.close()
})

test('a sentence finds the line it means before others', () => {
  const l = (id: string, name: string, words: string[] = [], help = '') => ({ id, name, words, help, area: id.split('.')[0] }), all = [l('sound.volume', 'Loudness of the music', ['volume', 'quieter']), l('light.strength', 'Strength of the light', ['brightness', 'darker']), l('walk.speed', 'Walking speed', ['faster', 'slower']), l('sky.moon', 'Size of the moon', [], 'The light at night')]
  for (const [q, id] of [['the music should be quieter', 'sound.volume'], ['make the room darker', 'light.strength'], ['visitors walk too slowly', 'walk.speed'], ['a larger moon at night', 'sky.moon']]) assert.equal(rank(all, q)[0]?.id, id, q)
  assert.deepEqual(rank(all, 'elephants'), []); assert.equal(rank(all, 'the of').length, 4)
})

test('which of a few, and in what order: only those there are, each once', async () => {
  for (const v of [['dusk'], ['day', 'day'], 'day', [{}], []]) assert.equal((await set('sky.hours', 'museum', v)).status, 400, JSON.stringify(v))
  await out(await set('sky.hours', 'museum', ['night', 'day']))
  assert.deepEqual((await look('sky.hours')).value, ['night', 'day'])
})

const fill = (body: object, as = me, m = 'clay') => ask('POST', `/museums/${m}/controls/fill`, as, body), drop = async (r: { body: { changes: { id: number }[] } }) => { for (const x of r.body.changes) await ask('DELETE', `${M}/changes/${x.id}`, me) }
test('many at once: from one place to others, as drafts; what cannot be set there is named, and the same is not written', async () => {
  const waits = (await ask('GET', `${M}/changes`, me)).body.items
  const r = await fill({ from: { at: 'room:hall;hour:night' }, to: ['room:court', 'room:hall;hour:night'], area: 'sky' }); assert.equal(r.status, 200, JSON.stringify(r.body))
  assert.deepEqual(r.body.changes.map((x: { item: string; path: string; after: number }) => [x.item, x.path, x.after]), [['light.strength', 'room:court', 0.2]])
  assert.deepEqual(r.body.skipped, [], 'the sway is the same there'); assert.equal((await look('light.strength', 'room:court')).value, 1.5, 'only a draft')
  const again = await fill({ from: { at: 'room:hall;hour:night' }, to: ['room:court'], area: 'sky' }); assert.deepEqual(again.body.changes, []); await drop(r)
  const w = await fill({ values: { 'walk.speed': 1, 'light.strength': 9, 'no.such': 1, 'sky.baked': 1 }, to: ['room:hall'], dryRun: true })
  assert.deepEqual([w.body.changes, w.body.skipped.map((x: { id: string }) => x.id)], [[], ['walk.speed', 'light.strength', 'no.such', 'sky.baked']]); assert.match(w.body.skipped[1].why, /at most 2/)
  const so = (await look('light.strength', 'museum')).value, every = (value: unknown) => ask('POST', '/controls/fill', me, { values: { 'light.strength': value }, museums: ['clay'], dryRun: true }).then((x) => x.body.items[0])
  assert.deepEqual([(await every(so)).changes, (await every(so)).skipped], [[], []], 'so already: nothing to publish'); assert.equal((await every(1.1)).changes.length, 1)
  const t = await fill({ values: { 'light.strength': 1.1 }, to: ['museum', 'room:hall', 'room:court'], dryRun: true }); assert.deepEqual([t.body.dryRun, t.body.changes.length, t.body.changes[0].id], [true, 3, 0])
  assert.deepEqual((await ask('GET', `${M}/changes`, me)).body.items, waits, 'only tried')
  assert.equal((await fill({ values: { 'light.strength': 1 }, to: ['*'] })).status, 400); assert.equal((await fill({ values: { 'light.strength': 1 }, from: { at: 'museum' }, to: ['museum'] })).status, 400)
})

test('what is still a draft counts: in a preset, and copied to another room; another museum takes only what visitors get', async () => {
  const d = await fill({ values: { 'light.strength': 0.3 }, to: ['room:court'] }); assert.equal(d.body.changes?.[0]?.state, 'draft', JSON.stringify(d.body))
  const p = await ask('PUT', `${M}/presets/drafted`, me, { name: 'Drafted', from: 'room:court' }); assert.equal(p.status, 200, JSON.stringify(p.body)); assert.equal(p.body.values['light.strength'], 0.3)
  const r = await fill({ from: { at: 'room:court' }, ids: ['light.strength'], to: ['room:hall'], dryRun: true }); assert.deepEqual(r.body.changes.map((x: { after: number }) => x.after), [0.3])
  const o = await fill({ from: { at: 'room:court', museum: 'clay' }, ids: ['light.strength'], to: ['museum'], dryRun: true }, me, 'stone'); assert.equal(o.status, 200); assert.ok(o.body.changes.every((x: { after: number }) => x.after !== 0.3), JSON.stringify(o.body))
  await ask('DELETE', `${M}/presets/drafted`, me); await drop(d)
})
test('a preset is kept under a name, changes nothing, and is set where one wants; another museum’s too, if one may look there', async () => {
  const was = await rows(), p = await ask('PUT', `${M}/presets/evening`, me, { name: 'Evening', from: 'room:hall;hour:night' }); assert.equal(p.status, 200, JSON.stringify(p.body))
  assert.equal(p.body.values['light.strength'], 0.2); assert.equal(p.body.values['walk.sway'], undefined, 'nobody has set it'); assert.deepEqual(await rows(), was)
  const r = await fill({ preset: { id: 'evening' }, ids: ['light.strength'], to: ['room:court'] }); assert.deepEqual(r.body.changes.map((x: { after: number }) => x.after), [0.2]); await drop(r)
  fs.writeFileSync(path.join(dir, 'stone/control.json'), JSON.stringify({ ...ledger, museum: 'stone', items: ledger.items.filter((l) => l.id.startsWith('walk.')) }))
  const s = await fill({ preset: { id: 'evening', museum: 'clay' }, to: ['museum'] }, me, 'stone'); assert.equal(s.status, 200, JSON.stringify(s.body)); assert.ok(s.body.changes.every((x: { museum: string }) => x.museum === 'stone')); assert.ok(s.body.skipped.some((x: { id: string }) => x.id === 'light.strength'))
  const only = await signIn(db, 'stone-only@example.org'); assert.equal((await ask('POST', '/people', me, { pattern: 'stone-only@example.org', museum: 'stone', role: 'editor' })).status, 200)
  assert.equal((await fill({ preset: { id: 'evening', museum: 'clay' }, to: ['museum'] }, only, 'stone')).status, 404); assert.equal((await fill({ from: { at: 'museum', museum: 'clay' }, to: ['museum'] }, only, 'stone')).status, 404)
  assert.equal((await ask('GET', '/museums/stone/controls/compare?with=clay', only)).status, 404)
  assert.equal((await ask('DELETE', `${M}/presets/evening`, me)).status, 200); assert.deepEqual((await ask('GET', `${M}/presets`, me)).body.items, [])
})

test('for all museums: a draft in each, by its own ledger; nothing is published, and two places are compared', async () => {
  const was = await rows(), r = await ask('POST', '/controls/fill', me, { values: { 'walk.run': 8, 'light.strength': 1 } }); assert.equal(r.status, 200, JSON.stringify(r.body))
  assert.deepEqual(r.body.items.map((x: { museum: string; changes: { item: string }[]; skipped: { id: string }[] }) => [x.museum, x.changes.map((y) => y.item), x.skipped.map((y) => y.id)]), [['stone', ['walk.run'], ['light.strength']], ['clay', ['walk.run', 'light.strength'], []]])
  assert.deepEqual(await rows(), was)
  const d = await ask('GET', `${M}/controls/compare?with=stone&area=walking`, me); assert.equal(d.status, 200)
  assert.deepEqual(d.body.items.map((x: { id: string; here: { value: number }; there: { value: number } }) => [x.id, x.here.value, x.there.value]), [['walk.speed', 6, 2], ['walk.run', 7, 4]])
  const seen = await photograph(db), mine = (p: Awaited<ReturnType<typeof photograph>>, m: string) => p[m]
  await ask('POST', '/controls/fill', me, { values: { 'walk.run': 5 }, museums: ['stone'] }); const then = await photograph(db)
  assert.notDeepEqual(mine(then, 'stone'), mine(seen, 'stone')); for (const m of ['clay', 'hand-block']) assert.deepEqual(mine(then, m), mine(seen, m), m)
  const only = await signIn(db, 'stone-only@example.org'); assert.equal((await ask('POST', '/controls/fill', only, { values: { 'walk.run': 6 }, museums: ['stone', 'clay'] })).status, 404)
  assert.deepEqual((await ask('POST', '/controls/fill', only, { values: { 'walk.run': 6 } })).body.items.map((x: { museum: string }) => x.museum), ['stone']); assert.deepEqual(mine(await photograph(db), 'clay'), mine(then, 'clay'))
  const bot = `Bearer ${await token(db, OWNER, ['read', 'propose'])}`, a = await ask('POST', '/controls/fill', bot, { values: { 'walk.run': 9 }, museums: ['stone'] }); assert.equal(a.body.items[0].changes[0].state, 'proposed')
})

test('a value planned for later holds when its time has come, and not before', async () => {
  const c = await fill({ values: { 'light.strength': 0.4 }, to: ['room:court'] }), was = (await look('light.strength', 'room:court')).value
  const p = await publish(me, 'clay', c.body.changes.map((x: { id: number }) => x.id), { at: new Date(Date.now() + 60_000).toISOString() }); assert.equal(p.body.state, 'planned', JSON.stringify(p.body))
  await doWhatIsDue(db); assert.equal((await look('light.strength', 'room:court')).value, was)
  await db.run("UPDATE sd_batches SET planned_for = '2026-01-01T00:00:00Z' WHERE museum = 'clay' AND number = $1", [p.body.number]); await doWhatIsDue(db); await doWhatIsDue(db)
  assert.equal((await look('light.strength', 'room:court')).value, 0.4); assert.equal((await rows()).filter((r) => r.scope === 'room:court' && r.key === 'light.strength').length, 1)
})

test('through the connector: values kept under a name, proposed elsewhere; the same in several museums; never more than a proposal', async (t) => {
  const s = await serve(), closes: (() => Promise<unknown>)[] = [() => s.close()]; t.after(async () => { for (const x of closes) await x() })
  const open = async (scopes?: string[]) => { const c = await today(s.url, await token(db, OWNER, scopes)); closes.unshift(() => c.close()); return { c, call: async (name: string, a: Record<string, unknown>) => (await c.callTool({ name, arguments: a })) as unknown as Out } }, { call } = await open()
  await out(await set('light.strength', 'room:hall', 1.1)); const before = await rows()
  const p = await call('save_preset', { museum: 'clay', id: 'bright', name: 'Bright', from: 'room:hall', ids: ['light.strength'] }); assert.deepEqual([p.isError, p.structuredContent?.values], [undefined, { 'light.strength': 1.1 }], p.content[0].text)
  assert.deepEqual((await call('list_presets', { museum: 'clay' })).structuredContent.items.map((x: { id: string; name: string }) => [x.id, x.name]), [['bright', 'Bright']])
  const tried = (await call('use_preset', { museum: 'clay', preset: 'bright', to: ['room:court'], why: 'x', dryRun: true })).structuredContent; assert.deepEqual([tried.dryRun, tried.changes.length, tried.decideAt], [true, 1, undefined])
  // this connection may write drafts, and still each is a proposal
  const u = (await call('use_preset', { museum: 'clay', preset: 'bright', to: ['room:court', 'room:hall'], why: 'Alike' })).structuredContent
  assert.deepEqual(u.changes.map((x: { state: string; path: string; after: number }) => [x.state, x.path, x.after]), [['proposed', 'room:court', 1.1]], 'where it holds already nothing is proposed'); assert.match(u.decideAt, /\/decide\/clay\?ids=/)
  const all = (await call('propose_everywhere', { values: [{ id: 'walk.speed', value: 3 }, { id: 'no.such', value: 1 }, { id: 'shop.price', value: 1 }], why: 'Slower' })).structuredContent, clay = all.items.find((x: { museum: string }) => x.museum === 'clay')
  assert.deepEqual([clay.problem, clay.changes.map((x: { state: string; item: string }) => [x.state, x.item]), clay.left.map((x: { id: string }) => x.id).sort()], [null, [['proposed', 'walk.speed']], ['no.such', 'shop.price']], JSON.stringify(clay))
  assert.deepEqual((await rows()).filter((x) => x.key === 'light.strength'), before.filter((x) => x.key === 'light.strength'), 'nothing went out')
  for (const v of [{ id: 'walk.speed' }, { id: 'walk.speed', value: null }, { id: 'walk.speed', value: 3, inherit: true }]) assert.match((await call('propose_everywhere', { values: [v], why: 'x' })).content[0].text, /either/, 'taking a value away is said, never guessed'); assert.ok((await call('propose_everywhere', { values: [{ id: 'walk.speed', value: 3 }], museums: ['nowhere'], why: 'x' })).isError)
  assert.match((await call('use_preset', { museum: 'clay', preset: 'none', why: 'x' })).content[0].text, /no such preset/)
  // its own it may make anew; a person's, or another agent's, never
  const mine = async () => (await ask('GET', `${M}/presets`, me)).body.items.find((x: { id: string }) => x.id === 'bright'), keep = { museum: 'clay', id: 'bright', from: 'room:hall', ids: ['light.strength'] }
  assert.ok(!(await call('save_preset', { ...keep, name: 'Brighter' })).isError); assert.deepEqual([(await mine()).name, (await mine()).agent], ['Brighter', 'Test agent'])
  assert.match((await (await open()).call('save_preset', { ...keep, name: 'Mine' })).content[0].text, /name_taken.*bright-2/)
  assert.equal((await ask('PUT', `${M}/presets/bright`, me, { name: 'By a person', values: { 'light.strength': 1.1 } })).status, 200)
  const no2 = await call('save_preset', { ...keep, name: 'Over it' }); assert.ok(no2.isError); assert.match(no2.content[0].text, /stays as it is/); assert.deepEqual([(await mine()).name, (await mine()).agent], ['By a person', null])
  const less = await open(['read']); await assert.rejects(less.call('use_preset', { museum: 'clay', preset: 'bright', why: 'x' }), /scope/i, 'a connection that only reads')
  // kept to another museum: this one is out of reach, by a preset too
  const word = await token(db, OWNER); await db.run('UPDATE sd_tokens SET limits = $1 WHERE hash = $2', [JSON.stringify({ museums: ['stone'], types: null, langs: null }), hashOf(word)])
  const far = await today(s.url, word); closes.unshift(() => far.close()); const no = (await far.callTool({ name: 'use_preset', arguments: { museum: 'stone', preset: 'bright', fromMuseum: 'clay', why: 'x' } })) as unknown as Out; assert.ok(no.isError); assert.match(no.content[0].text, /no such museum/)
  const none = (await far.callTool({ name: 'propose_everywhere', arguments: { values: [{ id: 'walk.speed', value: 3 }], museums: ['clay'], why: 'x' } })) as unknown as Out; assert.ok(none.isError, 'nor for all at once')
})

test('the most important place of a picture: of a file of this museum, a draft like any other, and by an agent the same', async () => {
  for (const [id, site] of [['pot', 'clay'], ['slab', 'stone']]) await db.run("INSERT INTO media (id, folder, stored_name, filename, mime, size, created_at, site) VALUES ($1, 'artworks', $2, 'x.jpg', 'image/jpeg', 5, now(), $3)", [id, `${id}-0a1b2c3d.jpg`, site])
  const at = 'work:files/pot-0a1b2c3d.jpg', F = 'pictures.focus'
  for (const v of [[0.5], [0.5, 1.2], ['a', 0], 0.5, [0, 0, 0]]) assert.equal((await set(F, at, v)).status, 400, JSON.stringify(v))
  assert.match(JSON.stringify((await set(F, 'work:files/slab-0a1b2c3d.jpg', [0, 0])).body), /no such file/); assert.equal((await set(F, 'museum', [0, 0])).status, 400)
  const d = await set(F, at, [0.25, 0.75]); assert.equal(d.status, 200, JSON.stringify(d.body)); assert.deepEqual((await look(F, at)).draft.value, [0.25, 0.75]); assert.ok(!(await rows()).some((r) => r.key === F), 'nobody sees it yet')
  await out(d); assert.deepEqual((await rows()).filter((r) => r.key === F), [{ scope: at, key: F, json: [0.25, 0.75] }])
  assert.equal((await ask('PATCH', `${M}/files/pot`, me, { focus: [0, 0] })).status, 400, 'not past the draft')
  const s = await serve(), c = await today(s.url, await token(db, OWNER)), r = (await c.callTool({ name: 'describe_file', arguments: { museum: 'clay', id: 'pot', credit: 'A. Person', focus: [0.1, 0.2] } })) as unknown as Out
  assert.ok(!(r as { isError?: boolean }).isError, r.content[0].text); assert.deepEqual((await look(F, at)).draft.value, [0.1, 0.2]); assert.deepEqual((await look(F, at)).value, [0.25, 0.75])
  await ask('DELETE', `${M}/changes/${r.structuredContent.focusChange}`, me); await c.close(); await s.close()
})

test('a list of changes says what visitors get now where a draft sets something for the first time', async () => {
  const now = async (id: string, at: string, v: unknown) => { const r = await set(id, at, v); assert.equal(r.status, 200, JSON.stringify(r.body)); const n = r.body.changes[0].id, x = (await ask('GET', `${M}/changes?limit=200`, me)).body.items.find((y: { id: number }) => y.id === n); await ask('DELETE', `${M}/changes/${n}`, me); return [x.before, x.now] }
  await db.run("DELETE FROM sd_values WHERE museum = 'clay' AND key IN ('light.strength', 'walk.sway', 'look.colour')")
  assert.deepEqual(await now('walk.sway', 'museum', 0.3), [null, { value: 0.15, says: null }]); assert.deepEqual(await now('light.strength', 'room:hall;hour:night', 0.7), [null, { value: 0.5, says: null }], 'its own at night')
  await out(await set('light.strength', 'museum', 1.3)); assert.deepEqual(await now('light.strength', 'room:hall', 0.7), [null, { value: 1.3, says: null }], 'what holds for the whole museum')
  assert.deepEqual(await now('light.strength', 'museum', 0.7), [1.3, undefined])
})
