/** The screen "Everything": a part with more than a thousand lines is shown a hundred at a time, and the open line is always there. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { named, sayValue } from '../../src/ui/lib/lines'
import { fullest } from '../../src/ui/lib/fullest'
import { roomAt, steps } from '../../src/ui/lib/planpoint'
import { tomorrow } from '../../src/ui/lib/when'
import { firstFields } from '../../src/ui/screens/content/RecordPanel'
import { upTo } from '../../src/ui/screens/everything/Lines'

test('a hundred lines at a time, and always the open one', () => {
  assert.equal(upTo(1, 12, -1), 12)
  assert.equal(upTo(1, 1323, -1), 100)
  assert.equal(upTo(2, 1323, -1), 200)
  assert.equal(upTo(1, 1323, 99), 100)
  assert.equal(upTo(1, 1323, 100), 200)
  assert.equal(upTo(1, 1323, 1322), 1323)
})

test('brackets say whose a value is, but not in the words of the museum itself', () => {
  assert.deepEqual(named({ area: 'works', name: 'Title (artwork)' }), ['Title', 'artwork'])
  assert.deepEqual(named({ area: 'languages', name: 'Show the map (M)' }), ['Show the map (M)', ''])
})

test('a value of several parts is said in words, not in signs of a program', () => {
  const l = { form: undefined, says: undefined } as unknown as Parameters<typeof sayValue>[0]
  assert.equal(sayValue(l, { width: 0.3, tiltDeg: 15 }), 'Width: 0.3, Tilt deg: 15')
  assert.equal(sayValue(l, { a: 1, b: { c: 2 }, d: true, e: 'Dusk', f: 5 }), 'A: 1, B: its own, D: yes, E: Dusk and more')
  assert.equal(sayValue(l, [1, 2]), '1, 2')
})
test('tomorrow is the next day at nine, also over the end of a year', () => {
  assert.equal(tomorrow(new Date(2026, 11, 31, 23, 50)).getTime(), new Date(2027, 0, 1, 9).getTime())
})
test('the first fields of a work: its title, what must be there, then the text beside it', () => {
  const f = (path: string, group: string, control = 'text', more = {}) => ({ path, group, control, label: path, ...more })
  const t = { titlePath: 'title', picturePath: 'image', fields: [f('credit', 'Label', 'text', { label: 'Credit: who' }), f('year', 'Label'), f('title', 'Label'), f('image', 'Media', 'file', { required: true }), f('slug', 'Rules', 'text', { required: true }), f('description', 'Words', 'longtext'), f('context', 'Words', 'longtext')] } as unknown as Parameters<typeof firstFields>[0]
  assert.deepEqual(firstFields(t, {}).map((x) => x.path), ['title', 'slug', 'description', 'year'])
})

test('the content opens on the kind with most in it; the first one when as many, or when nothing is known', () => {
  const k = (id: string) => ({ id }) as unknown as Parameters<typeof fullest>[0][number]['t']
  assert.equal(fullest([{ t: k('artworks'), n: 1 }, { t: k('objects'), n: 300 }])?.id, 'objects')
  assert.equal(fullest([{ t: k('artworks'), n: 4 }, { t: k('objects'), n: 4 }])?.id, 'artworks')
  assert.equal(fullest([{ t: k('artworks'), n: null }, { t: k('objects'), n: null }])?.id, 'artworks')
  assert.equal(fullest([]), undefined)
})
test('a place on the plan: in which room it lies, and how the arrows move it', () => {
  const rooms = [{ id: 'a', level: 'g', outline: [[[0, 0], [4, 0], [4, 4], [0, 4]]] }, { id: 'b', level: 'g', outline: [[[4, 0], [8, 0], [8, 4], [4, 4]]] }, { id: 'up', level: 'u', outline: [[[0, 0], [9, 0], [9, 9], [0, 9]]] }] as unknown as Parameters<typeof roomAt>[0]
  assert.equal(roomAt(rooms, 'g', [1, 0, 1])?.id, 'a'); assert.equal(roomAt(rooms, 'g', [5, 0, 1])?.id, 'b'); assert.equal(roomAt(rooms, 'g', [5, 0, 7]), undefined); assert.equal(roomAt(rooms, 'u', [5, 0, 7])?.id, 'up')
  assert.deepEqual(steps('ArrowRight', false, [1, 2, 3]), [1.1, 2, 3]); assert.deepEqual(steps('ArrowUp', true, [1, 2, 3]), [1, 2, 2]); assert.equal(steps('Enter', false, [1, 2, 3]), null)
})
