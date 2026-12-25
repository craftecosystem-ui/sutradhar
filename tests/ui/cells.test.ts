import assert from 'node:assert/strict'
import { test } from 'node:test'
import { area, fromSheet, moved, spread, toSheet, within } from '../../src/ui/controls/cells'

test('what a spreadsheet writes is read, and there and back is the same', () => {
  assert.deepEqual(fromSheet('a\tb\r\nc\t\r\n'), [['a', 'b'], ['c', '']])
  assert.deepEqual(fromSheet('"two\nlines"\t"she said ""no"""\t5" wide'), [['two\nlines', 'she said "no"', '5" wide']])
  const all = [['ஆ', 'x\ty'], ['', 'q"q'], ['1\n2', '']]
  assert.deepEqual(fromSheet(toSheet(all)), all)
  assert.deepEqual(fromSheet('one'), [['one']])
})
test('a paste begins at the first chosen cell, fills the choice and never leaves the table', () => {
  assert.deepEqual(spread([['x']], area({ r: 2, c: 1 }, { r: 1, c: 1 }), 9, 9).map((s) => [s.r, s.c, s.text]), [[1, 1, 'x'], [2, 1, 'x']])
  assert.equal(spread([['a', 'b'], ['c', 'd']], area({ r: 0, c: 0 }, { r: 0, c: 0 }), 9, 9).length, 4)
  assert.deepEqual(spread([['a', 'b'], ['c', 'd']], area({ r: 8, c: 8 }, { r: 8, c: 8 }), 9, 9).map((s) => s.text), ['a'])
})
test('places', () => {
  assert.equal(within(area({ r: 3, c: 3 }, { r: 1, c: 1 }), 2, 2), true)
  assert.deepEqual([moved(['a', 'b', 'c'], 0, 2), moved(['a', 'b', 'c'], 2, -5)], [['b', 'c', 'a'], ['c', 'a', 'b']])
})
