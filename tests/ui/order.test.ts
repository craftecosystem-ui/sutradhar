/** How lists are put in order, and how that stands in an address. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { inOrder, look, narrowed } from '../../src/shared/order'
import type { MuseumCard } from '../../src/shared/types'
import { lineOf, renewed, saidIn } from '../../src/ui/lib/useList'
import { NAME, TIME, waysOf } from '../../src/ui/shell/Order'

const m = (id: string, name: string, craft: string, opened: string | null, made: string | null, more: Partial<MuseumCard> = {}) => ({ id, name, craft, state: 'live', opened, made, changedAt: null, place: null, counts: { records: 0 }, ...more }) as MuseumCard
const all = [
  m('hand-block', 'Hand Block Printing', 'Textiles', '2026-09-23', '2026-09-23', { place: 1, changedAt: '2026-12-20T08:00:00.000Z' }),
  m('wood', 'the turned bowl', 'Wood', null, '2026-12-28T10:00:00.000Z', { state: 'draft' }),
  m('stone', 'The Carved Mountain', 'Stone', '2026-12-23', '2026-12-23', { changedAt: '2026-12-29T08:00:00.000Z' }),
  m('glass', 'Glass', 'Glass', null, null, { state: 'building' }),
  m('metal', 'The Great Bell', 'Metal', '2026-12-29', '2026-12-24', { place: 2 }),
  m('clay', 'Clay Traditions', 'Clay', '2026-11-01', '2026-10-31'),
]
const ids = (l: { id: string }[]) => l.map((x) => x.id).join(' ')
test('museums: the one that opened last first, those not open after them; what is not known is last both ways', () => {
  assert.equal(ids(inOrder(all)), 'metal stone clay hand-block wood glass')
  assert.equal(ids(inOrder(all, 'opened')), 'hand-block clay stone metal wood glass')
  assert.equal(ids(inOrder(all, 'name')), 'clay glass hand-block stone metal wood'); assert.equal(ids(inOrder(all, 'name', true)), 'wood metal stone hand-block glass clay')
  assert.equal(ids(inOrder(all, 'changed', true)), 'stone hand-block metal clay wood glass'); assert.equal(ids(inOrder(all, 'changed')), 'hand-block stone metal clay wood glass')
  assert.equal(ids(inOrder(all, 'made', true)), 'wood metal stone clay hand-block glass')
  assert.equal(ids(inOrder(all, 'own')), 'hand-block metal stone clay wood glass', 'those without a place follow in the usual order')
  assert.equal(ids(inOrder(all, 'constructor')), ids(inOrder(all)))
})
test('museums: by state, craft and words in any order', () => {
  assert.equal(ids(narrowed(all, { state: 'draft' })), 'wood'); assert.equal(ids(narrowed(all, { craft: 'metal' })), 'metal')
  assert.equal(ids(look(all, { q: 'the LIVE' })), 'metal stone'); assert.equal(ids(look(all, { q: 'being glass' })), 'glass'); assert.equal(look(all, { q: 'zzz' }).length, 0)
})
test('in the address stand the choices of this list, beside what else is there; the words typed are not kept', () => {
  const keys = ['sort', 'down', 'q', 'state']
  assert.equal(saidIn(new URLSearchParams('all=1'), keys), null)
  assert.deepEqual(saidIn(new URLSearchParams('all=1&sort=name&down=1'), keys), { sort: 'name', down: '1' })
  assert.equal(renewed('?all=1&sort=name&down=1', keys, { state: 'live' }), 'all=1&state=live'); assert.equal(renewed('?sort=name', keys, {}), '')
  // two lists on one page do not take each other's words
  assert.deepEqual(saidIn(new URLSearchParams('sort=name&past.sort=made'), keys, 'past.'), { sort: 'made' }); assert.equal(renewed('?sort=name', keys, { sort: 'made' }, 'past.'), 'sort=name&past.sort=made')
  assert.equal(lineOf({ state: 'live', sort: 'name', q: 'bell', down: '' }), 'sort=name&state=live')
})
test('both directions of a way have their words', () => assert.deepEqual(waysOf([{ key: 'opened', name: 'Opened', ...TIME }, { key: 'name', name: 'Name', ...NAME }, { key: 'own', name: 'Own order' }]).map((x) => `${x.value}: ${x.label}`), ['opened.down: Opened, newest first', 'opened: Opened, oldest first', 'name: Name, A to Z', 'name.down: Name, Z to A', 'own: Own order']))
