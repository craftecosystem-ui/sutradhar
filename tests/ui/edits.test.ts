import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { change } from '../../src/ui/lib/edits'

const real = globalThis.fetch
after(() => void (globalThis.fetch = real))
const answer = (status: number, body: unknown) => void (globalThis.fetch = async () => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }))
const away = [{ type: 'piece', id: 'bracket', op: 'delete' as const, path: '', base: 's1' }]

test('a refusal without two versions keeps the words of the server, and is no clash with somebody else', async () => {
  answer(409, { error: 'conflict', message: 'The museum puts “Bracket” up itself.' })
  const o = await change('clay', away)
  assert.deepEqual(o, { kept: [], conflicts: [], refused: [{ edit: 'bracket', message: 'The museum puts “Bracket” up itself.' }] })
})

test('a clash with somebody else brings both versions', async () => {
  const theirs = { type: 'piece', id: 'bracket', path: 'title', yours: 'a', theirs: 'b' }
  answer(409, { error: 'conflict', message: 'Somebody else changed this meanwhile.', conflicts: [theirs] })
  const o = await change('clay', away)
  assert.equal(o.refused.length, 0)
  assert.deepEqual(o.conflicts, [theirs])
})
