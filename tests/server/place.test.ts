/** Where a moved thing may stand, on a plan of two rooms with a door between them. */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { askPlace } from '../../src/server/museum/place'
import type { Item, Manifest } from '../../src/shared/manifest'

const man = { rooms: [
  { id: 'hall', name: 'Hall', level: 'g', floor: 0, outline: [[[0, 0], [10, 0], [10, 10], [0, 10]], [[4, 4], [4, 6], [6, 6], [6, 4]]] },
  { id: 'side', name: 'Side', level: 'g', floor: 0, outline: [[[10.2, 0], [20, 0], [20, 10], [10.2, 10]]] },
], doors: [{ between: ['hall', 'side'], at: [10.1, 5], width: 2 }] } as unknown as Manifest
const vase = { id: 'v', zone: 'hall', position: [2, 0, 2], rotationDeg: 0, footprint: [1, 0.4], height: 1 }
const say = (was: Item | null, change: Partial<Item>) => askPlace(man, 'objects', 'v', 'Vase', was, { ...vase, ...was, ...change } as Item).map((p) => p.message).join()

test('a moved thing: inside, not in a wall, not in a hole, not in a door; what is not moved is not judged', () => {
  assert.equal(say(vase, { position: [3, 0, 3], rotationDeg: 90 }), '')
  assert.match(say(vase, { position: [30, 0, 3] }), /outside its room, “Hall”/)
  assert.match(say(vase, { position: [5, 0, 5] }), /outside its room/)
  assert.match(say(vase, { position: [9.8, 0, 2] }), /in a wall/)
  assert.equal(say(vase, { position: [9.75, 0, 2], rotationDeg: 90 }), '', 'turned, it fits beside the wall')
  assert.match(say(vase, { position: [9.45, 0, 5] }), /in the way between “Hall” and “Side”/)
  assert.equal(say(vase, { position: [9.45, 3, 5] }), '', 'overhead'); assert.equal(say(vase, { position: [9.45, 0, 5], height: 0.01 }), '', 'flat on the floor')
  assert.match(say(vase, { zone: 'side' }), /outside its room, “Side”/); assert.equal(say(vase, { zone: 'side', position: [15, 0, 5] }), '')
  const hung = { ...vase, position: [-0.4, 1, 2] }
  assert.equal(say(hung, { position: [-0.4, 1, 3] }), '', 'it hung in the wall before'); assert.equal(say({ ...vase, position: [50, 0, 50] }, { title: 'New name' }), '')
  assert.equal(say(null, { position: [-0.4, 1, 2] }), ''); assert.match(say(null, { position: [-5, 0, 2] }), /outside its room/)
})

test('every object of clay and hand block may stay where it is, and be turned a little', () => {
  for (const m of ['clay', 'hand-block']) {
    const read = (f: string) => JSON.parse(readFileSync(new URL(`../../museums/${m}/${f}.json`, import.meta.url), 'utf8')), own = read('manifest') as Manifest, no: string[] = []
    for (const o of read('content').objects as Item[]) { const p = o.position as number[]; no.push(...askPlace(own, 'objects', String(o.id), String(o.id), o, { ...o, position: [p[0] + 0.01, p[1], p[2]], rotationDeg: Number(o.rotationDeg ?? 0) + 1 }).map((x) => x.message)) }
    assert.deepEqual(no, [])
  }
})
