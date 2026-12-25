/** The screen "Everything": a part with more than a thousand lines is shown a hundred at a time, and the open line is always there. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { named, sayValue } from '../../src/ui/lib/lines'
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
