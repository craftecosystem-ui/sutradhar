import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import type { Manifest } from '../../src/shared/manifest'
import { closer, held, metres, markSize, spread, viewOf } from '../../src/ui/lib/planview'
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
      const px = metres(viewOf(boxOf([r])), 720, 600), marks = m.stands.filter((s) => s.room === r.id && !s.wall).map((s) => ({ id: s.id, x: s.at[0], y: s.at[2] })), half = markSize(marks, px)
      const got = spread(marks, (half * 2 + 2) * px)
      got.forEach((a, i) => got.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > half * 1.9 * px, `${id} ${r.id}: ${a.id} on ${b.id}`)))
      got.forEach((a) => { const s = m.stands.find((x) => x.id === a.id)!; assert.ok(Math.hypot(a.x - s.at[0], a.y - s.at[2]) < 60 * px, `${a.id} went far`) })
    }
  }
})
test('seen as a whole, a mark of the stone museum stays near its stand', () => {
  const m = JSON.parse(fs.readFileSync('museums/stone/manifest.json', 'utf8')) as Manifest, rooms = m.rooms.filter((r) => r.level === m.levels[0].id), ids = new Set(rooms.map((r) => r.id))
  const marks = m.stands.filter((s) => ids.has(s.room) && !s.wall).map((s) => ({ id: s.id, x: s.at[0], y: s.at[2] }))
  for (const [w, h] of [[726, 666], [358, 570]]) {
    const px = metres(viewOf(boxOf(rooms)), w, h), half = markSize(marks, px), got = spread(marks, (half * 2 + 2) * px)
    const far = got.map((g, i) => Math.hypot(g.x - marks[i].x, g.y - marks[i].y) / px)
    assert.ok(Math.max(...far) < 14, `${w}: ${Math.max(...far).toFixed(1)} px away, half ${half}`)
  }
})
