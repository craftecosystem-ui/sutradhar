import assert from 'node:assert/strict'
import { test } from 'node:test'
import { apart, beside } from '../../src/server/museum/alike'
import { entriesOf } from '../../src/ui/lib/filmstops'
import { comesBack, ended, namesOf, sayOf } from '../../src/ui/lib/publications'
import type { Field, WalkStop } from '../../src/shared/manifest'

test('undoing a publication says what comes back', () => {
  assert.deepEqual(comesBack({ words: [{ title: 'Y', label: 'Title', before: 'Y', after: 'X' }, { title: 'Durga', label: 'Year', before: null, after: 1200 }] }), ['Title: now “X”, then again “Y”', 'Year of Durga: now “1200”, then again nothing'])
  assert.deepEqual(comesBack({}), [])
  assert.deepEqual([ended('Bell No. 2'), ended('To the river.')], ['Bell No. 2.', 'To the river.'])
})
test('the list says which one was undone, and names three works at most', () => {
  const r = (id: string) => ({ type: 'piece', id, title: '', op: 'update' as const })
  assert.equal(namesOf({ records: ['a', 'b', 'c', 'd', 'd'].map(r) }), 'a, b, c and 1 more')
  assert.deepEqual([sayOf({ of: 3, restored: 2 }), sayOf({ restored: 2 }), sayOf({ build: true, restored: null }), sayOf({ restored: null })], ['Undoes publication 3', 'Brought back publication 2', 'Back to what the museum’s build brings', ''])
})
test('a film is begun from the stops of the build, never from nothing', () => {
  const f = (path: string, control: string) => ({ path, control, label: path }) as unknown as Field
  const deep = [f('t', 'number'), f('p', 'point'), f('l', 'point'), f('say', 'longtext')], stop = { t: 4, eye: [1, 2, 3], looksAt: [4, 5, 6], text: 'The bell' } as unknown as WalkStop
  assert.deepEqual(entriesOf([stop], deep), [{ t: 4, p: [1, 2, 3], l: [4, 5, 6], say: 'The bell' }])
  assert.deepEqual(entriesOf([{ ...stop, sky: 'rain', cut: true, gong: 'fire', strike: true }], [...deep, f('sky', 'choice'), f('cut', 'switch'), f('gong', 'choice'), f('strike', 'switch')]), [{ t: 4, p: [1, 2, 3], l: [4, 5, 6], say: 'The bell', sky: 'rain', cut: true, gong: 'fire', strike: true }])
  assert.equal(entriesOf([{ ...stop, looksAt: undefined }], deep), null)
  assert.equal(entriesOf([], deep), null)
})
test('rooms with one name are told apart by the floor, then by the neighbour, then by the id', () => {
  const at = (id: string, name: string, level: string, x: number) => ({ id, name, level, outline: [[[x, 0], [x + 1, 0], [x + 1, 1]]] })
  const all = [at('g1', 'Garden', '0', 0), at('g2', 'Garden', '1', 0), at('g3', 'Garden', '1', 50), at('k', 'Kiln', '1', 2), at('w', 'Wheel', '1', 48)]
  const say = (tells: ((r: (typeof all)[number] & { title: string; line: string }) => string | undefined)[]) => apart(all.map((r) => ({ ...r, title: r.name, line: 'Clay' })), tells).map((r) => r.line)
  assert.deepEqual(say([(r) => 'Floor ' + r.level, (r) => `beside ${beside(r, all)}`]), ['Floor 0, Clay', 'Floor 1, beside Kiln, Clay', 'Floor 1, beside Wheel, Clay', 'Clay', 'Clay'])
  assert.deepEqual(say([]).slice(0, 2), ['g1, Clay', 'g2, Clay'])
})
