import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import { Manifest } from '../../src/shared/manifest'
import { alongOf, onTheWall, turnedRound, wallFor } from '../../src/ui/lib/wall'

const m = Manifest.parse(JSON.parse(fs.readFileSync('museums/hand-block/manifest.json', 'utf8')))
const works = m.types.find((t) => t.id === 'artworks')!
test('how far along the wall is the field beside the one that names the wall', () => {
  assert.equal(alongOf(works)?.path, 'placement.at')
  const f = alongOf(works)!
  assert.equal(wallFor(m, f, { placement: { surface: 'atrium-west' } })?.wall.id, 'atrium-west')
  assert.equal(wallFor(m, f, { placement: { surface: 'nowhere' } }), null)
  assert.equal(wallFor(m, works.fields[0], { placement: { surface: 'atrium-west' } }), null)
})
test('left is what somebody in front of the wall has at the left', () => {
  const at = (yaw: number, from: [number, number], to: [number, number]) => turnedRound({ yaw, wall: { axis: 'x', min: 0, max: 1, from, to, height: 3 } })
  // facing larger z: its viewer looks towards smaller z and has larger x at the right
  assert.equal(at(180, [0, 0], [1, 0]), false)
  assert.equal(at(0, [0, 0], [1, 0]), true)
  // facing larger x: its viewer looks towards smaller x and has smaller z at the right
  assert.equal(at(90, [0, 0], [0, 1]), true)
  assert.equal(at(270, [0, 0], [0, 1]), false)
})
test('a work without a size and a height has the usual ones; without a place there is nothing to draw', () => {
  assert.deepEqual(onTheWall(works, { image: '/a.jpg', placement: { at: -3 } }), { at: -3, middle: 1.6, wide: 1, high: 1, picture: '/a.jpg' })
  assert.equal(onTheWall(works, { placement: {} }), null)
})
