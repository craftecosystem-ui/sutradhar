import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import type { Manifest } from '../../src/shared/manifest'
import { nowhere, shut } from '../../src/ui/lib/reach'

const read = (id: string) => JSON.parse(fs.readFileSync(`museums/${id}/manifest.json`, 'utf8')) as Manifest
test('in the real museums a way leads to every room', () => { for (const id of ['stone', 'clay', 'hand-block']) assert.deepEqual([...shut(read(id))], [], id) })
test('a work on no stand, on one that is gone, or behind no door is named; one that is leaving is not', () => {
  const m = read('stone'), s = m.stands[0], row = (id: string, stand: string | null, state: 'published' | 'leaving' = 'published') => ({ type: 'sculptures', id, stand, room: null, state })
  assert.deepEqual(nowhere(m, [row('good', s.id), row('none', null), row('gone', 'no-such-stand'), row('leaving', null, 'leaving')] as never).map((p) => p.on), ['none', 'gone'])
  const closed = { ...m, doors: m.doors.filter((d) => !d.between.includes(s.room)) }
  assert.match(nowhere(closed, [row('good', s.id)] as never)[0].message, /no door/)
})
