/** Works of the same name are told apart by a number, the same whatever one looks for. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { RecordRow } from '../../src/shared/types'
import type { Db } from '../../src/server/db'
import { ask, OWNER, signIn } from './world'
import { change, fullWorld } from './museums'

let db: Db, me: string
before(async () => { db = await fullWorld(); me = await signIn(db, OWNER) })
after(async () => { await db.close() })
const list = async (more = '') => (await ask('GET', `/museums/clay/records?type=artwork${more}`, me)).body.items as RecordRow[]

test('of the same name: the first of two, the second of two; alone: no number', async () => {
  const was = await list(); assert.ok(was.length > 1); assert.ok(was.every((r) => was.filter((x) => x.title === r.title).length > 1 || r.twin === undefined))
  for (const id of ['twin-10', 'twin-9']) { const c = await change(me, 'clay', 'artwork', id, '', { title: 'Lantern' }, { op: 'create' }); assert.equal(c.status, 200, JSON.stringify(c.body)) }
  const of = async (more = '') => Object.fromEntries((await list(more)).filter((r) => r.id.startsWith('twin')).map((r) => [r.id, r.twin]))
  assert.deepEqual(await of(), { 'twin-9': { at: 1, of: 2 }, 'twin-10': { at: 2, of: 2 } })
  assert.deepEqual(await of('&q=twin-10'), { 'twin-10': { at: 2, of: 2 } }, 'a search does not count anew')
  assert.deepEqual(await of('&sort=title&down=1'), await of())
})
