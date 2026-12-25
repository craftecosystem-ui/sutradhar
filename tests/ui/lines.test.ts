/** The screen "Everything": a part with more than a thousand lines is shown a hundred at a time, and the open line is always there. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { named, sayValue } from '../../src/ui/lib/lines'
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
