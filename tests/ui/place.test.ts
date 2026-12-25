import assert from 'node:assert/strict'
import { test } from 'node:test'
import { placeIn } from '../../src/ui/controls/float'
import { initials } from '../../src/ui/controls/Person'
import { jump } from '../../src/ui/controls/Select'

const box = (left: number, top: number, width = 100, height = 36) => ({ left, top, width, right: left + width, bottom: top + height })
const o = { want: 340, atEnd: false, width: 220, rtl: false }, view = { w: 1000, h: 800 }
test('a list begins under its button, and turns round where there is no room', () => {
  assert.deepEqual([placeIn(box(40, 100), view, o).left, placeIn(box(40, 100), view, o).top], [40, 142])
  assert.equal(placeIn(box(880, 100), view, o).right, 20, 'at the edge its end lies under the end')
  assert.equal(placeIn(box(40, 740), view, o).bottom, 66, 'above')
  assert.equal(placeIn(box(40, 100), view, { ...o, rtl: true }).left, 40, 'from right to left it begins at the right, unless there is no room')
  assert.equal(placeIn(box(500, 100), view, { ...o, rtl: true }).right, 400)
})
test('it is never wider or higher than the window', () => {
  const s = placeIn(box(10, 200, 100), { w: 200, h: 420 }, { ...o, width: 900 })
  assert.ok(Number(s.left ?? s.right) + Number(s.minWidth) <= 192)
  assert.deepEqual([s.maxHeight, s.bottom], [186, 226], 'there is more room above')
})
test('a typed letter goes to the next name that begins with it', () => {
  const l = ['Ajrakh', 'Bagru', 'Balotra', 'Dabu']
  assert.deepEqual([jump(l, 'b', 0), jump(l, 'b', 1), jump(l, 'b', 2), jump(l, 'bal', 1), jump(l, 'x', 0)], [1, 2, 1, 2, -1])
})
test('first letters in every script', () => {
  assert.deepEqual(['Meera Joshi', 'guest@example.net', 'ரவி குமார்', 'Ravi'].map(initials), ['MJ', 'G', 'ரகு', 'R'])
})
