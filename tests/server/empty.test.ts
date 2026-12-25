/** A museum that has its rooms and no exhibition yet, as metal before its release: nothing is wrong, there is only nothing. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { ask, emptyWorld, OWNER, signIn } from './world'

let db: Db, me: string
before(async () => { db = await emptyWorld(); me = await signIn(db, OWNER); process.env.SUTRADHAR_PREVIEW_SECRET = 'p'.repeat(40) })
after(() => db.close())

test('without an exhibition there are no drafts to show and no visits to count; one that is named and not there is still an error', async () => {
  await db.run("DELETE FROM exhibitions WHERE site = 'metal'")
  assert.equal((await db.one<{ n: number }>("SELECT count(*) AS n FROM exhibitions WHERE site = 'metal'"))!.n, 0)
  const p = await ask('POST', '/museums/metal/preview', me, {}); assert.deepEqual([p.status, p.body], [200, { token: null, ends: null }])
  const f = await ask('GET', '/museums/metal/figures?days=7', me); assert.deepEqual([f.status, f.body.visits, f.body.rooms, f.body.works], [200, 0, [], []], JSON.stringify(f.body)); assert.ok(f.body.days.length >= 7)
  assert.equal((await ask('POST', '/museums/metal/preview', me, { exhibition: 'nothing' })).status, 404); assert.equal((await ask('GET', '/museums/metal/figures?days=7&exhibition=nothing', me)).status, 404)
})
