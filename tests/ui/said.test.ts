import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Manifest, Problem } from '../../src/shared/manifest'
import { answerFor, dropAnswer, keepAnswer } from '../../src/ui/lib/checked'
import { byKind, putBack, sorted, standIns, warnsOf } from '../../src/ui/lib/said'

const p = (on: string, message: string, o: Partial<Problem> = {}): Problem => ({ level: 'warn', type: 'works', on, message, ...o })
const c = [{ type: 'works', item: 'a', path: 'title' }]
test('only what belongs to the changes is said on Publishing, and only what is new asks for a second press', () => {
  const all = [p('a', 'Hindi: 5 of 8 texts missing'), p('a', 'The title is long', { field: 'title' }), p('b', 'No picture'), p('b', 'No licence', { level: 'block' }), p('route', 'The Nave cannot be reached', { type: undefined }), p('a', 'x', { type: 'films' })]
  const { near, far } = sorted(all, c)
  assert.deepEqual(near.map((x) => x.message), ['Hindi: 5 of 8 texts missing', 'The title is long', 'No licence', 'The Nave cannot be reached'])
  assert.equal(far.length, 2)
  assert.deepEqual(warnsOf(all, c).map((x) => x.message), ['The title is long', 'The Nave cannot be reached'])
})
test('a missing translation is said where words were changed, not where a thing was only moved', () => {
  const miss = [p('a', 'Hindi: 2 of 2 texts missing', { field: 'i18n.hi.title' })], of = (o: object) => sorted(miss, [{ type: 'works', item: 'a', path: 'x', ...o }]).near.length
  assert.equal(of({ path: 'position', before: [1, 0, 2], after: [1, 0, 3] }), 0)
  assert.equal(of({ path: 'turn', before: 421.2, after: 61.2 }), 0)
  assert.equal(of({ path: 'title', before: null, after: 'A trowel' }), 1)
  assert.equal(of({ path: '', before: null, after: { title: 'A trowel' } }), 1)
  assert.equal(sorted([{ ...miss[0], level: 'block' }], [{ type: 'works', item: 'a', path: 'turn' }]).near.length, 1, 'what blocks is always said')
})
test('what the check said is carried over to the same changes only, and not for ever', () => {
  const list = [{ id: 1, at: 'x' }, { id: 2, at: 'y' }] as never as Parameters<typeof keepAnswer>[1], a = { ok: true, whole: true, problems: [], conflicts: [], digest: 'd' } as never as Parameters<typeof keepAnswer>[2]
  keepAnswer('stone', list, { ...a, whole: false }); assert.equal(answerFor('stone', list), null, 'half a check is none')
  keepAnswer('stone', list, a); assert.equal(answerFor('stone', [...list].reverse()), a)
  assert.equal(answerFor('clay', list), null); assert.equal(answerFor('stone', list.slice(1)), null)
  assert.equal(answerFor('stone', [list[0], { id: 2, at: 'z' }] as never), null, 'changed since')
  assert.equal(answerFor('stone', list, Date.now() + 11 * 60_000), null); dropAnswer('stone'); assert.equal(answerFor('stone', list), null)
})
test('the same thing said of many records is one line, what blocks comes first', () => {
  const k = byKind([p('a', 'Hindi: 5 of 8 texts missing'), p('b', 'Hindi: 2 of 3 texts missing'), p('c', 'No picture'), p('d', 'No licence', { level: 'block' })])
  assert.deepEqual(k.map((x) => [x.says, x.of.length]), [['No licence', 1], ['Hindi: texts missing', 2], ['No picture', 1]])
})
test('a work whose maker is only a kept place is named under Checks', () => {
  const m = { types: [{ id: 'works', name: 'Work', fields: [{ path: 'maker', control: 'item', to: 'makers' }] }, { id: 'makers', name: 'Maker', fields: [] }] } as unknown as Manifest
  const rows = { makers: [{ id: 'm1', item: { placeholder: true } }, { id: 'm2', item: {} }], works: [{ id: 'a', item: { maker: 'm1' } }, { id: 'b', item: { maker: 'm2' } }, { id: 'c', item: {} }] }
  assert.deepEqual(standIns(m, rows), [{ level: 'warn', type: 'works', on: 'a', field: 'maker', message: 'No maker yet' }])
})

test('an older version put back names the fields that change, and is asked about only there', () => {
  const fields = [{ path: 'title', label: 'Title', control: 'text' }, { path: 'year', label: 'Year', control: 'text' }] as never
  const c = { item: 'a', type: 'artworks', path: '', op: 'restore' as const, before: { title: 'New', year: '1900' }, after: { title: 'Old', year: '1900' } }
  assert.deepEqual(putBack(c, { fields }), [{ label: 'Title', before: 'New', after: 'Old' }])
  assert.equal(putBack({ ...c, before: null }, { fields }), null)
  const warn = (field: string) => ({ level: 'warn' as const, type: 'artworks', on: 'a', field, message: field })
  assert.deepEqual(warnsOf([warn('title'), warn('year')], [c]).map((p) => p.field), ['title'])
})
test('one text missing and several texts missing are one kind', () => {
  const k = byKind([p('a', 'Hindi: 1 of 1 text missing'), p('b', 'Hindi: 5 of 8 texts missing')])
  assert.deepEqual(k.map((x) => [x.says, x.of.length]), [['Hindi: texts missing', 2]])
})
