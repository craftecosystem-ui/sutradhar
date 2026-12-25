/** The screen "Everything": a part with more than a thousand lines is shown a hundred at a time, and the open line is always there. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { upTo } from '../../src/ui/screens/everything/Lines'

test('a hundred lines at a time, and always the open one', () => {
  assert.equal(upTo(1, 12, -1), 12)
  assert.equal(upTo(1, 1323, -1), 100)
  assert.equal(upTo(2, 1323, -1), 200)
  assert.equal(upTo(1, 1323, 99), 100)
  assert.equal(upTo(1, 1323, 100), 200)
  assert.equal(upTo(1, 1323, 1322), 1323)
})
