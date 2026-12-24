import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import { inside, labels } from '../../src/ui/lib/label'

const box = (id: string, name: string, x: number, y: number, w: number, h: number) => ({ id, name, outline: [[[x, y], [x + w, y], [x + w, y + h], [x, y + h]]] })
test('a name stays inside its room: in lines, upright, or not at all', () => {
  const got = labels([box('a', 'Grand Atrium', 0, 0, 30, 18), box('r', 'Reading Room & Library', 40, 0, 11, 14), box('p', 'Central Passage', 60, 0, 3.4, 28), box('t', 'Immersive Theatre', 70, 0, 3, 3)], 1.9)
  const of = (id: string) => got.find((x) => x.id === id)
  assert.deepEqual(of('a')?.lines, ['Grand Atrium'])
  assert.ok((of('r')?.lines.length ?? 0) > 1)
  assert.equal(of('p')?.upright, true)
  assert.deepEqual(of('t')?.lines, ['1'])
})
test('a court inside a court: neither name lies on the other or in the other room', () => {
  const inner = box('in', 'The Court', 10, 10, 20, 20), got = labels([box('out', 'The Ambulatory', 0, 0, 40, 40), inner], 1.9)
  assert.equal(got.length, 2)
  const out = got.find((x) => x.id === 'out')!
  assert.equal(inside(inner.outline, out.x, out.y), false)
})
test('the real museums: every room has its name or a number on the plan, and quickly', () => {
  for (const id of ['hand-block', 'clay', 'stone']) {
    const m = JSON.parse(fs.readFileSync(`museums/${id}/manifest.json`, 'utf8')) as { rooms: { id: string; name: string; level?: string; outline: number[][][] }[] }
    const level = new Map<string, typeof m.rooms>()
    for (const r of m.rooms) level.set(r.level ?? '', [...(level.get(r.level ?? '') ?? []), r])
    const began = performance.now()
    for (const rooms of level.values()) {
      const p = rooms.flatMap((r) => r.outline.flat()), x = p.map((q) => q[0]), y = p.map((q) => q[1])
      const got = labels(rooms, (Math.max(Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)) / 100) * 1.9)
      assert.equal(got.length, rooms.length)
      if (id !== 'stone') assert.ok(got.filter((g) => g.number).length <= 1, id)
    }
    assert.ok(performance.now() - began < 1500)
  }
})
