/** Sentences a museum says no more, and places it has moved a thing from: where a saved row still has one, Sutradhar shows what visitors get, and what a person chose stays. */
import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { setDb } from '../../src/server/db'
import { migrate } from '../../src/server/db/migrate'
import { prepareLocal } from '../../src/server/dev/prepare'
import { giveWay, placeGivesWay } from '../../src/server/museum/built'
import { oldWords, setMuseums } from '../../src/server/museum/registry'
import { openTest } from './base'
import { change, HOMES, ownContent, publish } from './museums'
import { ask, OWNER, signIn } from './world'

let db: Db, me: string
before(async () => { process.env.SUTRADHAR_LOCAL_CONTENT = 'real'; db = await openTest(); await prepareLocal(db); await migrate(db); setDb(db); me = await signIn(db, OWNER) })
after(async () => { delete process.env.SUTRADHAR_LOCAL_CONTENT; await db.close() })

const POTS = 'Water pots, cups, lamps and bowls made by potters of these traditions.', PLAQUES = 'Painted clay plaques made by potters of these traditions.', LATER = ' Each piece’s maker, village and price are given once the workshop confirms them.'
const ONCE: Record<string, string> = {
  'atlas-map': 'The map of India, with the places where the traditions in this pavilion are made. The places are marked once the workshop confirms them.',
  'library-soils': 'Glass jars for soil and clay samples, lit from behind. The samples and their places are added as the workshop collects them.',
  'library-archive': 'A cabinet of shallow drawers for sherds and samples. Each drawer is lit from inside when it is opened. Its contents are added as the workshop catalogues them.',
}
const rowOf = async (id: string) => (await db.one<{ json: Record<string, unknown> }>("SELECT json FROM content_items WHERE exhibition_id = $1 AND collection = 'objects' AND id = $2", [HOMES.clay, id]))!.json
const save = (id: string, more: object) => db.run("UPDATE content_items SET json = json || $3::jsonb WHERE exhibition_id = $1 AND collection = 'objects' AND id = $2", [HOMES.clay, id, JSON.stringify(more)])
const see = async (id: string) => (await ask('GET', `/museums/clay/records/objects/${id}`, me)).body

test('clay: every saved row with an old sentence reads as visitors read it; one written by hand stays', async () => {
  const own = new Map(ownContent('clay').objects.map((o) => [o.id, o])), old: Record<string, string> = { ...ONCE }
  for (const o of own.values()) if (o.id.startsWith('haat-') && (o.description === POTS || o.description === PLAQUES)) old[o.id] = String(o.description) + LATER
  const ids = Object.keys(old); assert.ok(ids.length >= 15, String(ids.length)); for (const id of ids) { assert.ok(own.has(id), id); assert.ok(oldWords({ id: 'clay' })!.has(old[id]), id) }
  for (const id of ids) await save(id, { description: old[id], i18n: { ...(own.get(id)!.i18n as object), hi: { title: 'शीर्षक', description: 'पुराना वाक्य' } } })
  for (const id of ids) {
    const r = await see(id), mine = own.get(id)!, hi = (x: Record<string, unknown>) => (x.i18n as Record<string, Record<string, unknown>> | undefined)?.hi
    assert.equal(r.published.description, mine.description, id); assert.equal(hi(r.published)?.description, hi(mine)?.description, id); assert.equal(hi(r.published)?.title, 'शीर्षक', 'what does not translate it stays')
  }
  const list = JSON.stringify((await ask('GET', '/museums/clay/records?type=objects&limit=100', me)).body); for (const s of oldWords({ id: 'clay' })!) assert.ok(!list.includes(s), s)
  // a sentence by a person's own hand, also one that only begins like an old one
  await save('atlas-map', { description: `${ONCE['atlas-map']} And one more.` }); assert.equal((await see('atlas-map')).published.description, `${ONCE['atlas-map']} And one more.`)
  // the sixth sentence was said at a stop of the tour
  const stops = ownContent('clay').tour[0].stops as { id: string; text: string }[], said = 'Pieces made by potters of these traditions, under clay lanterns, with each maker’s village named once the workshop confirms it.'; assert.ok(oldWords({ id: 'clay' })!.has(said))
  await db.run("UPDATE exhibitions SET tour = $2 WHERE site = 'clay' AND id = $1", [HOMES.clay, JSON.stringify([...stops].reverse().map((x) => (x.id === 'haat' ? { ...x, text: said } : x)))])
  const tour = (await ask('GET', '/museums/clay/records/tour/tour', me)).body.published.stops as typeof stops; assert.deepEqual(tour.map((x) => x.id), stops.map((x) => x.id).reverse()); assert.deepEqual(new Map(tour.map((x) => [x.id, x.text])), new Map(stops.map((x) => [x.id, x.text])))
  // a change beside it is published, and the row has the new words from then on
  const c = await change(me, 'clay', 'objects', 'library-soils', 'title', 'Soils'); assert.equal(c.status, 200, JSON.stringify(c.body).slice(0, 300))
  assert.deepEqual(c.body.changes.map((x: { path: string }) => x.path), ['title'])
  assert.equal((await publish(me, 'clay', c.body.changes.map((x: { id: number }) => x.id))).status, 200)
  const row = await rowOf('library-soils'); assert.equal(row.title, 'Soils'); assert.equal(row.description, own.get('library-soils')!.description)
})

const WAS = 2.5222086561928454, NOW = 2.3017407755141894, on = (at: number, surface = 'c-outer-1') => ({ surface, at, centerHeight: 1.75 })
test('a place gives way only where it is the old one to the last digit, and the build has its own', () => {
  const old = { surface: 'c-outer-1', at: WAS }, own = { id: 'tradition-c', placement: on(NOW) }, seen = (placement: ReturnType<typeof on>) => placeGivesWay({ id: 'tradition-c', placement }, own, old).placement
  assert.deepEqual(seen(on(WAS)), on(NOW))
  for (const p of [on(2.4), on(2.5222), on(WAS, 'c-outer-2')]) assert.deepEqual(seen(p), p)
  assert.deepEqual(placeGivesWay({ id: 'tradition-c' }, own, old), { id: 'tradition-c' })
  for (const [mine, was] of [[own, undefined], [undefined, old], [{ id: 'tradition-c' }, old]] as const) assert.deepEqual(placeGivesWay({ placement: on(WAS) }, mine, was).placement, on(WAS))
})

test('clay: the panel nobody moved shows where the museum hangs it now, and what is published beside it does not pin the old place', async () => {
  // as clay's files are once they are made from the release that moved the panel
  const dir = mkdtempSync(join(tmpdir(), 'museums-')), own = ownContent('clay'), id = 'tradition-c'
  cpSync('museums/clay', join(dir, 'clay'), { recursive: true })
  own.infographics.find((x) => x.id === id)!.placement = on(NOW)
  writeFileSync(join(dir, 'clay/content.json'), JSON.stringify(own)); writeFileSync(join(dir, 'clay/old-places.json'), JSON.stringify({ [id]: { surface: 'c-outer-1', at: WAS } }))
  setMuseums(dir)
  try {
    const hang = (at: number) => db.run("UPDATE content_items SET json = json || $3::jsonb WHERE exhibition_id = $1 AND collection = 'infographics' AND id = $2", [HOMES.clay, id, JSON.stringify({ placement: on(at) })])
    const shown = async () => (await ask('GET', `/museums/clay/records/infographics/${id}`, me)).body.published.placement
    await hang(2.52); assert.deepEqual(await shown(), on(2.52))
    await hang(WAS); assert.deepEqual(await shown(), on(NOW))
    const same = await change(me, 'clay', 'infographics', id, 'placement.at', NOW); assert.equal(same.status, 200, JSON.stringify(same.body).slice(0, 300)); assert.deepEqual(same.body.changes, [], 'the place that is shown is no change')
    const c = await change(me, 'clay', 'infographics', id, 'title', 'Longpi'); assert.deepEqual(c.body.changes.map((x: { path: string }) => x.path), ['title'])
    const p = await publish(me, 'clay', c.body.changes.map((x: { id: number }) => x.id)); assert.equal(p.status, 200, JSON.stringify(p.body).slice(0, 300))
    const row = (await db.one<{ json: Record<string, unknown> }>("SELECT json FROM content_items WHERE exhibition_id = $1 AND collection = 'infographics' AND id = $2", [HOMES.clay, id]))!.json
    assert.equal(row.title, 'Longpi'); assert.deepEqual(row.placement, on(NOW))
  } finally { setMuseums(undefined); rmSync(dir, { recursive: true, force: true }) }
})

test('a list inside a record, a field the build no longer has, and a record it never had', () => {
  const old = new Set(['Old.'])
  assert.deepEqual(giveWay({ id: 'a', text: 'Old.', note: 'Old.', points: [{ label: 'One', text: 'Old.' }, { label: 'Two', text: 'Mine' }] }, { id: 'a', text: 'New.', points: [{ label: 'One', text: 'First.' }] }, old), { id: 'a', text: 'New.', points: [{ label: 'One', text: 'First.' }, { label: 'Two', text: 'Mine' }] })
  assert.deepEqual(giveWay({ id: 'b', title: 'Old.', text: 'Old.' }, undefined, old), { id: 'b', title: 'Old.', text: '' })
  assert.deepEqual(giveWay({ id: 'tour', stops: [{ id: 'x', text: 'Mine' }, { id: 'y', text: 'Old.' }] }, { id: 'tour', stops: [{ id: 'y', text: 'New.' }] }, old, true), { id: 'tour', stops: [{ id: 'x', text: 'Mine' }, { id: 'y', text: 'New.' }] })
})
