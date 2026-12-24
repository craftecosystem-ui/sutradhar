import assert from 'node:assert/strict'
import { test } from 'node:test'
import { placed } from '../../src/ui/lib/label'

test('a name stays inside its room: in lines, upright, or not at all', () => {
  assert.deepEqual(placed('Grand Atrium', 30, 18, 1.9), { lines: ['Grand Atrium'], size: 1.9, upright: false })
  const narrow = placed('Reading Room & Library', 11, 12, 1.9)
  assert.ok(narrow && narrow.lines.length > 1 && !narrow.upright)
  for (const l of narrow.lines) assert.ok(l.length * narrow.size * 0.56 <= 11)
  assert.equal(placed('Central Passage', 5, 28, 1.9)?.upright, true)
  assert.equal(placed('Immersive Theatre', 3, 3, 1.9), null)
})
