import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import type { Manifest } from '../../src/shared/manifest'
import { moves, onStands } from '../../src/ui/lib/stands'

const read = (id: string) => JSON.parse(fs.readFileSync(`museums/${id}/manifest.json`, 'utf8')) as Manifest
const row = (id: string, stand: string | null) => ({ type: 'sculptures', id, title: id, exhibition: 'x', base: 'b-' + id, stand })
test('two works change places in one request; one alone goes to an empty stand; without a place to give back it is said', () => {
  const m = read('stone'), [a, b] = m.stands.filter((s) => s.fits.includes('sculptures'))
  const both = moves(m, row('one', a.id), b, [row('two', b.id)])
  assert.ok(Array.isArray(both))
  assert.deepEqual(both.map((e) => [e.id, e.path, e.value, e.base]), [['one', 'slot', b.id, 'b-one'], ['two', 'slot', a.id, 'b-two']])
  assert.equal(moves(m, row('one', a.id), b, []).length, 1)
  assert.match(moves(m, row('new', null), b, [row('two', b.id)]) as string, /“two” stands here/)
})
test('only the stone museum speaks of built stands', () => assert.deepEqual(['stone', 'clay', 'hand-block'].map((id) => onStands(read(id))), [true, false, false]))
