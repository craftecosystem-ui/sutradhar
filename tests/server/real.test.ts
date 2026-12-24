/** The database for work on this computer, filled with what the museums' own builds bring. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { openLocal } from '../../src/server/db/local'
import { migrate } from '../../src/server/db/migrate'
import { setDb } from '../../src/server/db'
import { prepareLocal } from '../../src/server/dev/prepare'
import { ask, OWNER, signIn } from './world'
import { ownContent, photograph } from './museums'

let db: Db, me: string
before(async () => {
  process.env.SUTRADHAR_LOCAL_CONTENT = 'real'
  db = await openLocal(); await prepareLocal(db); await migrate(db); setDb(db); me = await signIn(db, OWNER)
})
after(async () => { delete process.env.SUTRADHAR_LOCAL_CONTENT; await db.close() })

for (const m of ['clay', 'hand-block', 'stone']) test(`${m}: every record is there as its build brings it, and its own checks refuse none`, async () => {
  const own = ownContent(m), man = (await ask('GET', `/museums/${m}/manifest`, me)).body
  for (const t of man.types) {
    const have = new Map<string, Record<string, unknown>>()
    for (let cursor = ''; ;) {
      const r = await ask('GET', `/museums/${m}/records?type=${t.id}&limit=100${cursor && `&cursor=${encodeURIComponent(cursor)}`}`, me)
      assert.equal(r.status, 200, JSON.stringify(r.body).slice(0, 300))
      for (const x of r.body.items) have.set(x.id, x.item)
      if (!(cursor = r.body.cursor ?? r.body.next ?? '')) break
    }
    // the makers of stone's build are the stand-ins of clay, and one name is one maker in all museums
    if (m === 'stone' && t.id === 'makers') { assert.equal(have.size, 0); continue }
    for (const r of own[t.id] ?? []) for (const [k, v] of Object.entries(r)) if (t.fields.some((f: { path: string }) => f.path === k)) assert.deepEqual(have.get(r.id)?.[k], v, `${m} ${t.id} ${r.id}.${k}`)
    if (t.many) assert.equal(have.size, own[t.id]?.length ?? 0, t.id)
  }
  let c = await ask('POST', `/museums/${m}/check`, me, {})
  for (let i = 0; !c.body.whole && i < 600; i++) { await new Promise((ok) => setTimeout(ok, 500)); c = await ask('POST', `/museums/${m}/check`, me, {}) }
  assert.equal(c.status, 200); assert.deepEqual(c.body.problems.filter((p: { level: string }) => p.level === 'block'), [])
})

test('metal has nothing yet, each museum has its picture, and a second start changes nothing', async () => {
  const l = (await ask('GET', '/museums', me)).body.items as { id: string; picture: string }[]
  for (const m of ['clay', 'hand-block', 'stone', 'metal']) assert.equal(l.find((x) => x.id === m)!.picture, `/sutradhar/museums/${m}.jpg`)
  assert.deepEqual((await ask('GET', '/museums/metal/manifest', me)).body.types, [])
  const was = await photograph(db); await prepareLocal(db); assert.deepEqual(await photograph(db), was)
})
