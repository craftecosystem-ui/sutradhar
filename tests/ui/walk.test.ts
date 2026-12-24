import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Manifest } from '../../src/shared/manifest'
import { bodyOf, type Pin } from '../../src/ui/lib/points'
import { heard, walkUrl } from '../../src/ui/lib/walk'

const m = { address: 'https://clay.example', rooms: [{ id: 'hall' }], types: [{ id: 'works' }], links: [{ opens: 'room', pattern: '/walk?room={id}' }] } as unknown as Manifest
const N = 'n-1'
const point = { sutradhar: 1, nonce: N, kind: 'point', room: 'hall', place: [1, 2, 3], look: { from: [0, 1, 0], at: [1, 2, 3] }, hour: '18:00', quality: 'high', record: { type: 'works', id: 'a' }, picture: 'data:image/jpeg;base64,AAAA' }

test('a point from the museum comes through whole', () => {
  assert.deepEqual(heard(point, N, m), { kind: 'point', room: 'hall', place: [1, 2, 3], look: { from: [0, 1, 0], at: [1, 2, 3] }, hour: '18:00', quality: 'high', record: { type: 'works', id: 'a' }, picture: 'data:image/jpeg;base64,AAAA' })
  assert.deepEqual(heard({ sutradhar: 1, nonce: N, kind: 'room', room: 'hall' }, N, m), { kind: 'room', room: 'hall' })
})
test('what does not fit is as if nobody had spoken', () => {
  for (const bad of [null, 'point', [], { ...point, nonce: 'other' }, { ...point, sutradhar: 2 }, { ...point, place: [1, 2] }, { ...point, place: [1, 2, NaN] }, { ...point, look: null }, { ...point, kind: 'delete' }, { sutradhar: 1, nonce: N, kind: 'room', room: 'elsewhere' }]) assert.equal(heard(bad, N, m), null)
  assert.equal(heard({ ...point, nonce: '' }, '', m), null)
})
test('a value that is not right is left out, not shown', () => {
  const p = heard({ ...point, room: 'x', record: { type: 'nothing', id: 'a' }, picture: 'data:image/svg+xml;base64,AAAA', hour: 'x'.repeat(100) }, N, m)
  assert.deepEqual(p, { kind: 'point', room: null, place: [1, 2, 3], look: point.look, hour: null, quality: 'high', record: null, picture: null })
  for (const picture of ['https://evil.example/a.jpg', 'data:image/jpeg;base64,AA") , url("https://evil.example', 'data:image/png;base64,' + 'A'.repeat(2_100_000)]) assert.equal((heard({ ...point, picture }, N, m) as { picture: unknown }).picture, null)
})
test('the walk opens at the museum, or at the door one came in by, with its number', () => {
  assert.equal(walkUrl(m, 'hall', N, null), 'https://clay.example/walk?room=hall&review=n-1')
  assert.equal(walkUrl(m, 'hall', N, 'https://www.clay.example'), 'https://www.clay.example/walk?room=hall&review=n-1')
  assert.equal(walkUrl({ ...m, address: undefined } as Manifest, 'hall', N, null), undefined)
  assert.equal(walkUrl({ ...m, address: 'javascript:alert(1)//' } as Manifest, 'hall', N, null), undefined)
})
test('a point seen in the museum is handed over with its true place, look and record', () => {
  const pin: Pin = { key: 'k', room: 'hall', at: [1, 3], verdict: 'Wrong', kind: 'Light', words: ' dark ', mends: 'agent', picture: null, seen: { place: [1, 2, 3], look: point.look, hour: '18:00', quality: null, record: point.record } }
  const b = bodyOf(pin, 0)
  assert.deepEqual([b.place, b.look, b.hour, b.record, b.words], [[1, 2, 3], point.look, '18:00', point.record, 'dark'])
  assert.deepEqual(bodyOf({ ...pin, seen: undefined }, 5).place, [1, 5, 3])
})
