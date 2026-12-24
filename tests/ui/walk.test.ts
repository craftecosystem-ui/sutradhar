import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Manifest } from '../../src/shared/manifest'
import { bodyOf, type Pin } from '../../src/ui/lib/points'
import { heard, museumUrl, walkUrl, type Seen } from '../../src/ui/lib/walk'

const m = { id: 'clay', address: 'https://clay.example', rooms: [{ id: 'hall' }], types: [{ id: 'works' }], links: [{ opens: 'gallery', pattern: '/gallery{exhibition}' }, { opens: 'room', pattern: '/gallery{exhibition}#zone={id}' }] } as unknown as Manifest
const at: Seen = { room: 'hall', place: [1, 0, 3], look: { yawDeg: 90, pitchDeg: -5 }, hour: '18:00', quality: 'high', record: { type: 'works', id: 'a' }, picture: 'data:image/jpeg;base64,AAAA' }
const point = { sutradhar: 1, museum: 'clay', type: 'point', at }

test('what the museum says comes through whole', () => {
  assert.deepEqual(heard({ sutradhar: 1, museum: 'clay', type: 'ready' }, m, null), { type: 'ready' })
  assert.deepEqual(heard({ sutradhar: 1, museum: 'clay', type: 'escape' }, m, null), { type: 'escape' })
  assert.equal(heard({ sutradhar: 1, museum: 'stone', type: 'escape' }, m, null), null)
  assert.deepEqual(heard(point, m, null), { type: 'point', at })
  assert.deepEqual(heard({ ...point, type: 'look', id: 'q' }, m, 'q'), { type: 'look', at })
  assert.deepEqual(heard({ ...point, at: null }, m, null), { type: 'point', at: null })
})
test('what does not fit is as if nobody had spoken', () => {
  for (const bad of [null, 'point', [], { ...point, museum: 'stone' }, { ...point, sutradhar: 2 }, { ...point, type: 'delete' }, { ...point, at: undefined }, { ...point, at: { ...at, place: [1, 2] } }, { ...point, at: { ...at, place: [1, 2, NaN] } }, { ...point, at: { ...at, look: null } }, { ...point, type: 'look', id: 'q' }]) assert.equal(heard(bad, m, null), null)
  assert.equal(heard({ ...point, type: 'look', id: 'old' }, m, 'new'), null)
})
test('a value that is not right is left out, not shown', () => {
  const s = heard({ ...point, at: { ...at, room: 'x', record: { type: 'nothing', id: 'a' }, hour: 'x'.repeat(100) } }, m, null)
  assert.deepEqual(s, { type: 'point', at: { ...at, room: null, record: null, hour: null } })
  for (const picture of ['https://evil.example/a.jpg', 'data:image/svg+xml;base64,AAAA', 'data:image/jpeg;base64,AA") , url("https://evil.example', 'data:image/jpeg;base64,' + 'A'.repeat(2_100_000)]) assert.equal((heard({ ...point, at: { ...at, picture } }, m, null) as { at: Seen }).at.picture, null)
})
test('the museum is walked at its own site or from Sutradhar’s own address, never from another museum’s', () => {
  assert.equal(walkUrl(m, 'hall', null, 'https://sutradhar.example'), 'https://clay.example/gallery?review=&autostart=#zone=hall')
  assert.equal(walkUrl(m, 'hall', 'clay', 'https://www.clay.example'), 'https://www.clay.example/gallery?review=&autostart=#zone=hall')
  assert.equal(walkUrl(m, 'hall', 'stone', 'https://stone.example'), 'elsewhere')
  assert.equal(walkUrl({ ...m, address: undefined } as Manifest, 'hall', null, ''), undefined)
  assert.equal(walkUrl({ ...m, address: 'javascript:alert(1)//' } as Manifest, 'hall', null, ''), undefined)
})
test('one work is opened in its exhibition, with the drafts when there is a word for them', () => {
  const n = { ...m, exhibitions: [{ id: 'e1', slug: 'first', isDefault: true }, { id: 'e2', slug: 'two', isDefault: false }], links: [{ opens: 'works', pattern: '/gallery{exhibition}#work={id}' }] } as unknown as Manifest
  const url = (exhibition: string | null, preview: string | null) => museumUrl(n, { opens: 'works', id: 'a b', exhibition }, null, 'https://sutradhar.example', { preview })
  assert.equal(url(null, 'v1.x.y'), 'https://clay.example/gallery?preview=v1.x.y&autostart=#work=a%20b')
  assert.equal(url('e1', null), 'https://clay.example/gallery?autostart=#work=a%20b')
  assert.equal(url('e2', null), 'https://clay.example/gallery/two?autostart=#work=a%20b')
})
test('a point seen in the museum is handed over with its true place, look and record', () => {
  const pin: Pin = { key: 'k', room: 'hall', at: [1, 3], verdict: 'Wrong', kind: 'Light', words: ' dark ', mends: 'agent', picture: null, seen: at }
  const b = bodyOf(pin, 0)
  assert.deepEqual([b.place, b.look, b.hour, b.record, b.words], [[1, 0, 3], at.look, '18:00', at.record, 'dark'])
  assert.deepEqual(bodyOf({ ...pin, seen: undefined }, 5).place, [1, 5, 3])
})
