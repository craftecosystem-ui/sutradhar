/** The screen "Everything": a part with more than a thousand lines is shown a hundred at a time, and the open line is always there. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { named, sayValue } from '../../src/ui/lib/lines'
import { mayWrite } from '../../src/ui/lib/me'
import { whereOf } from '../../src/ui/lib/planpoint'
import { begins, fullest } from '../../src/ui/lib/fullest'
import { drawn, roomAt, steps, stands } from '../../src/ui/lib/planpoint'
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

test('names with a text each are counted in the list of everything', () => {
  assert.equal(sayValue({ form: { control: 'pairs' }, says: undefined } as never, { 1: 'One', 2: 'Two' }), '2 entries')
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
  // without a last one: the museum's first kind when there are ten of it, else the fullest
  assert.equal(begins([{ t: k('artworks'), n: 41 }, { t: k('objects'), n: 138 }])?.id, 'artworks'); assert.equal(begins([{ t: k('artworks'), n: 10 }, { t: k('objects'), n: 138 }])?.id, 'artworks')
  assert.equal(begins([{ t: k('artworks'), n: 9 }, { t: k('objects'), n: 496 }])?.id, 'objects'); assert.equal(begins([]), undefined)
})
test('a place on the plan: in which room it lies, and how the arrows move it', () => {
  const rooms = [{ id: 'a', level: 'g', outline: [[[0, 0], [4, 0], [4, 4], [0, 4]]] }, { id: 'b', level: 'g', outline: [[[4, 0], [8, 0], [8, 4], [4, 4]]] }, { id: 'up', level: 'u', outline: [[[0, 0], [9, 0], [9, 9], [0, 9]]] }] as unknown as Parameters<typeof roomAt>[0]
  assert.equal(roomAt(rooms, 'g', [1, 0, 1])?.id, 'a'); assert.equal(roomAt(rooms, 'g', [5, 0, 1])?.id, 'b'); assert.equal(roomAt(rooms, 'g', [5, 0, 7]), undefined); assert.equal(roomAt(rooms, 'u', [5, 0, 7])?.id, 'up')
  // where no room is nothing is kept: the plan would be gone after one wrong press
  assert.deepEqual(stands(rooms, 'g', [1, 0, 1]), [1, 0, 1]); assert.equal(stands(rooms, 'g', [5, 0, 7]), null)
  // held anywhere on the mark, it goes as far as the finger went; a touch that hardly moves is no move
  assert.deepEqual(drawn([1, 2, 3], [1.4, 0, 3.4], [2.4, 0, 3.4], 0.1), [2, 2, 3]); assert.equal(drawn([1, 2, 3], [1.4, 0, 3.4], [1.45, 0, 3.4], 0.1), null)
  assert.deepEqual(steps('ArrowRight', false, [1, 2, 3]), [1.1, 2, 3]); assert.deepEqual(steps('ArrowUp', true, [1, 2, 3]), [1, 2, 2]); assert.equal(steps('Enter', false, [1, 2, 3]), null)
})

test('who translates writes the other language and not the first one; who writes works writes both; a viewer neither', () => {
  const t = { id: 'a', store: { table: 'content_items' }, fields: [{ path: 'title', translations: { path: 'i18n.{lang}.title', languages: ['hi', 'bn'] } }, { path: 'year' }] }, m = { settings: [], types: [t] }
  const can = (rights: string[], path: string) => mayWrite({ access: { x: { rights } }, everywhere: [] } as unknown as Parameters<typeof mayWrite>[0], 'x', m as unknown as Parameters<typeof mayWrite>[2], t as unknown as Parameters<typeof mayWrite>[3], path)
  assert.deepEqual(['title', 'i18n.hi.title', 'i18n.ta.title', 'i18n.hi.year', 'year'].map((p) => can(['read', 'words'], p)), [false, true, false, false, false])
  assert.deepEqual(['title', 'i18n.hi.title'].map((p) => can(['read', 'works'], p)), [true, true]); assert.equal(can(['read'], 'i18n.hi.title'), false)
})
test('where a thing without a picture stands: only when its numbers lie in the room it names', () => {
  const room = { id: 'a', level: 'g', outline: [[[0, 0], [4, 0], [4, 4], [0, 4]]] }, m = { rooms: [room] } as unknown as Parameters<typeof whereOf>[0]
  assert.deepEqual(whereOf(m, 'a', [1, 0, 2]), { room, at: [1, 2] }); assert.equal(whereOf(m, 'a', [9, 0, 2]), null); assert.equal(whereOf(m, 'b', [1, 0, 2]), null); assert.equal(whereOf(m, 'a', undefined), null)
})
