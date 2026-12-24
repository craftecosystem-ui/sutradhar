import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import type { Manifest } from '../../src/shared/manifest'
import { closer, held, metres, spread, viewOf } from '../../src/ui/lib/planview'
import { boxOf } from '../../src/ui/screens/RoomPlan'

const all = viewOf([0, 0, 200, 100])
test('coming closer keeps the point under the hand; going out ends at the whole plan', () => {
  const v = closer(all, all, 2, [50, 25])
  assert.deepEqual([v.w, v.h], [100, 50])
  assert.equal((50 - v.x) / v.w, 50 / 200)
  assert.deepEqual(closer(v, all, 0.1), all)
  let w = all
  for (let i = 0; i < 40; i++) w = closer(w, all, 1.5)
  assert.ok(Math.abs(Math.max(w.w, w.h) - 3) < 1e-6)
  assert.deepEqual(closer(w, all, 1.5), held(w, all))
})
test('the plan cannot be pushed out of sight', () => {
  const v = held({ x: 900, y: -900, w: 20, h: 10 }, all)
  assert.deepEqual([v.x + v.w / 2, v.y + v.h / 2], [200, 0])
})
test('in every room of the real museums, looked at alone, no two marks touch', () => {
  for (const id of ['stone', 'clay', 'hand-block']) {
    const m = JSON.parse(fs.readFileSync(`museums/${id}/manifest.json`, 'utf8')) as Manifest
    for (const r of m.rooms) {
      const px = metres(viewOf(boxOf([r])), 720, 600), gap = 19 * px
      const got = spread(m.stands.filter((s) => s.room === r.id && !s.wall).map((s) => ({ id: s.id, x: s.at[0], y: s.at[2] })), gap)
      got.forEach((a, i) => got.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 16 * px, `${id} ${r.id}: ${a.id} on ${b.id}`)))
      got.forEach((a) => { const s = m.stands.find((x) => x.id === a.id)!; assert.ok(Math.hypot(a.x - s.at[0], a.y - s.at[2]) < 60 * px, `${a.id} went far`) })
    }
  }
})
