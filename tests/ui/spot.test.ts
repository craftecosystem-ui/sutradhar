import assert from 'node:assert/strict'
import { test } from 'node:test'
import { costOf, spotFor } from '../../src/ui/lib/spot'

const view = { w: 1000, h: 900 }, size = { w: 500, h: 60 }
test('a short message stands at the foot in the middle, and goes elsewhere when a button lies there', () => {
  assert.deepEqual(spotFor(size, view, []), { x: 250, y: 828 })
  const row = [{ x: 260, y: 830, w: 200, h: 44, weight: 1 }, { x: 480, y: 830, w: 160, h: 44, weight: 1 }]
  const at = spotFor(size, view, row)
  assert.equal(costOf({ ...at, ...size }, row), 0)
  assert.ok(at.y > 700)
})
test('where everything is full it covers the least: the large picture before a button', () => {
  const picture = { x: 0, y: 0, w: 1000, h: 700, weight: 0.02 }, buttons = Array.from({ length: 5 }, (_, i) => ({ x: i * 200, y: 700, w: 200, h: 200, weight: 1 }))
  const at = spotFor(size, view, [picture, ...buttons])
  assert.ok(at.y + size.h <= 700)
})
