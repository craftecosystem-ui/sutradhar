import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { PersonRow } from '../../src/shared/types'
import { readList, shown, toCsv } from '../../src/ui/lib/roster'

const ROLES = [{ id: 'owner', name: 'Owner' }, { id: 'editor', name: 'Editor' }]
const person = (p: Partial<PersonRow>): PersonRow => ({ pattern: 'a@example.org', name: null, known: false, lastSeen: null, grants: {}, shared: null, fixed: false, you: false, state: 'active', why: '', note: '', ends: null, addedBy: null, addedAt: null, askedAt: null, asks: 0, decidedBy: null, decidedAt: null, through: null, letter: null, ...p })

test('a pasted list: plain, as in a letter, several in a line, a table with a head, quotes', () => {
  assert.deepEqual(readList('A@example.org\n\n Asha Rao <asha@example.org> \n@example.org'), [{ pattern: 'a@example.org' }, { pattern: 'asha@example.org', name: 'Asha Rao' }, { pattern: '@example.org' }])
  assert.deepEqual(readList('a@example.org, b@example.org; c@example.org').map((l) => l.pattern), ['a@example.org', 'b@example.org', 'c@example.org'])
  assert.deepEqual(readList('Name,E-mail,Role\n"Rao, Asha",asha@example.org,Editor\nX\tx@example.org\towner', ROLES), [{ pattern: 'asha@example.org', name: 'Rao, Asha', role: 'editor' }, { pattern: 'x@example.org', name: 'X', role: 'owner' }])
  assert.deepEqual(readList('nonsense'), [{ pattern: 'nonsense' }], 'given back, so that the check says so')
})
test('the file: nothing in it is worked out by a sheet', () => {
  const csv = toCsv([person({ name: '=1+1', note: 'says "yes"', grants: { clay: 'editor' } }), person({ pattern: '@example.org' })], ROLES, (m) => m)
  assert.ok(csv.includes('"\'=1+1"') && csv.includes('"\'@example.org"') && csv.includes('says ""yes""') && csv.includes('Editor in clay'))
})
test('who waits is not in the list; a role in every museum counts for each', () => {
  const all = [person({ pattern: 'w@example.org', state: 'waiting' }), person({ pattern: 'e@example.org', grants: { '*': 'editor' } }), person({ pattern: 'c@example.org', grants: { clay: 'owner' }, ends: '2030-01-01' })]
  const f = { words: '', view: 'all' as const, museum: '', role: '' }, of = (o: object) => shown(all, { ...f, ...o }).map((p) => p.pattern[0]).join('')
  assert.deepEqual([of({}), of({ museum: 'stone' }), of({ role: 'owner' }), of({ view: 'guests' }), of({ words: 'c@ example' })], ['ec', 'e', 'c', 'c', 'c'])
})
