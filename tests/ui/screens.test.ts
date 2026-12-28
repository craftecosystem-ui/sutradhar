import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { ContentType, Manifest } from '../../src/shared/manifest'
import { entryName, inEntry } from '../../src/ui/lib/entries'
import { fieldAt, needs, once } from '../../src/ui/lib/fields'
import { headings, holder } from '../../src/ui/lib/settings'
import { gaps } from '../../src/ui/lib/gaps'
import { moves } from '../../src/ui/lib/stands'
import { troubles } from '../../src/ui/lib/troubles'
import { stay, tonight } from '../../src/ui/lib/when'

const f = (path: string, more: object = {}) => ({ path, label: path, control: 'text', group: 'Label', ...more })
const store = { table: 'content_items', collection: 'x' }
const type = (id: string, fields: object[], more: object = {}) => ({ id, name: id, plural: id + 's', many: true, of: 'exhibition', store, titlePath: 'title', fields, ...more }) as unknown as ContentType
const man = (o: object) => ({ types: [], settings: [], stands: [], languages: [], exhibitions: [], rooms: [], ...o }) as unknown as Manifest

test('the plan names a stand that is not there and two works on one stand, not many on a wall', () => {
  const m = man({ stands: [{ id: 'a' }, { id: 'w', wall: {} }] })
  const r = (id: string, stand: string | null, state = 'live') => ({ id, title: id, stand, state, type: 't' }) as never
  assert.deepEqual(troubles(m, [r('1', 'a'), r('2', 'w'), r('3', 'w'), r('4', null)]), [])
  assert.deepEqual(troubles(m, [r('1', 'a'), r('2', 'a'), r('3', 'gone')]).map((t) => t.stand), ['a', 'gone'])
  assert.deepEqual(troubles(m, [r('1', 'a'), r('2', 'a', 'leaving')]), [])
})
test('in a case works stand together as long as there is room, and only then', () => {
  const m = man({ stands: [{ id: 'a', fits: ['t'] }, { id: 'c', name: 'Case', holds: 2, fits: ['t'] }], types: [type('t', [], { standPath: 'slot' })] }), r = (id: string, stand: string) => ({ id, title: id, stand, state: 'live', type: 't', base: 'b' }) as never
  assert.deepEqual(troubles(m, [r('1', 'c'), r('2', 'c')]), [])
  assert.match(troubles(m, [r('1', 'c'), r('2', 'c'), r('3', 'c')])[0].text, /has room for 2/)
  const to = (stand: number, here: never[]) => moves(m, r('9', 'a'), m.stands[stand], here)
  assert.deepEqual((to(1, [r('1', 'c')]) as { id: string }[]).map((e) => e.id), ['9'])
  assert.match(String(to(1, [r('1', 'c'), r('2', 'c')])), /on another stand first/)
  assert.equal(moves(m, r('1', 'c'), m.stands[0], [r('9', 'a')]).length, 2)
})
test('settings stand under their headings, and a heading without one is not there', () => {
  const m = man({ settings: [{ id: 's', heading: 'Light and hours', label: 'The hour a visit begins in', path: 'hour', type: 'opening' }] })
  const light = headings(m).find((h) => h.name === 'Light and hours')
  assert.equal(light?.settings.length, 1)
  assert.equal(headings(m).length, 1)
})
test('the record that holds a setting', () => {
  const m = man({ exhibitions: [{ id: 'a', isDefault: false }, { id: 'b', isDefault: true }] })
  assert.equal(holder(m, { type: 'opening' }, type('opening', [], { many: false })), 'opening')
  assert.equal(holder(m, { type: 'objects', item: 'sky' }, type('objects', [])), 'sky')
  assert.equal(holder(m, { type: 'exhibitions' }, type('exhibitions', [], { store: { table: 'exhibitions', column: '*' } })), 'b')
  assert.equal(holder(m, { type: 'objects' }, type('objects', [])), undefined)
})
test('which right a change needs is the server’s rule', () => {
  const works = type('piece', [f('title')])
  const m = man({ types: [works], settings: [{ type: 'piece', path: 'hour' }] })
  assert.equal(needs(m, works, 'title'), 'works')
  assert.equal(needs(m, works, 'hour'), 'settings')
  assert.equal(needs(m, type('l', [], { store: { table: 'market_listings' } })), 'shop')
  assert.equal(needs(m, type('e', [], { store: { table: 'exhibitions', column: '*' } })), 'settings')
})
test('a path that stands there twice is one column, and the field that fits the record', () => {
  const t = type('o', [f('w', { label: 'one', when: { path: 'k', in: ['a'] } }), f('w', { label: 'two', when: { path: 'k', in: ['b'] } })])
  assert.equal(once(t.fields).length, 1)
  assert.equal(fieldAt(t, 'w', { k: 'b' })?.label, 'two')
})
test('the entries of a list have the fields and the name the museum gives them', () => {
  const stops = f('stops', { control: 'list' })
  const m = man({ types: [type('film', [stops, f('stops[].t', { control: 'number' }), f('stops[].say')])] })
  const deep = inEntry(m, m.types[0].fields[0])
  assert.deepEqual(deep.map((x) => x.path), ['t', 'say'])
  assert.equal(entryName({ t: 1, say: 'One mountain' }, deep), 'One mountain')
  assert.equal(entryName({ t: 1 }, deep), '')
})
test('what is looked for as missing: never what must be filled, each language once', () => {
  const m = man({ languages: [{ id: 'en' }, { id: 'ta', name: 'Tamil' }], types: [type('piece', [f('title', { required: true, translations: { path: 'i18n.{lang}.title', languages: ['ta'] } }), f('alt'), f('license', { required: true })])] })
  assert.deepEqual(gaps(m).map((g) => [g.path, g.lang]), [['alt', undefined], ['i18n.ta.title', 'ta']])
})
test('tonight is the next nine o’clock', () => {
  assert.equal(tonight(new Date(2026, 11, 24, 12)).getDate(), 24)
  assert.equal(tonight(new Date(2026, 11, 24, 21, 0, 0)).getDate(), 25)
  assert.equal(tonight(new Date(2026, 11, 31, 23)).getMonth(), 0)
})
test('a stay in words', () => assert.deepEqual([stay(42), stay(120), stay(95)], ['42 s', '2 min', '1 min 35 s']))
