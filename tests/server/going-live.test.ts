/** What the first day on a server rests on: museums that can only be looked at, the scheduler's call, the count of the shared list, and settings that print no value. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { after, before, test } from 'node:test'
import { ROUTES } from '../../src/server/api/routes'
import type { Db } from '../../src/server/db'
import { doWhatIsDue } from '../../src/server/museum/clock'
import { setFiles } from '../../src/server/museum/storage'
import { tally } from '../../scripts/deploy/access'
import { change, fullWorld, memoryFiles, photograph, publish } from './museums'
import { ask, OWNER, signIn } from './world'

let db: Db, me: string
const files = memoryFiles(), env = process.env as Record<string, string | undefined>, ids = (r: { body: { changes: { id: number }[] } }) => r.body.changes.map((x) => x.id)
const TYPE: Record<string, string> = { clay: 'artwork', 'hand-block': 'artwork', stone: 'sculpture' }
const shared = async () => Object.fromEntries(Object.entries(await photograph(db)).map(([m, rows]) => [m, rows.filter((r) => !r.startsWith('sd_'))]))
before(async () => { db = await fullWorld(); me = await signIn(db, OWNER); setFiles(files.of); env.CRON_SECRET = 'the-word' })
after(async () => { setFiles(undefined); delete env.SUTRADHAR_LOOK_ONLY; await db.close() })

test('a museum that can only be looked at: an owner drafts, and nothing of the museum itself moves, by no address and not by the clock', async () => {
  const early = ids(await change(me, 'stone', 'sculpture', 'a2', 'title', 'Planned before'))
  const planned = await ask('POST', '/museums/stone/publish', me, { ids: early, at: new Date(Date.now() + 3600_000).toISOString(), digest: (await ask('POST', '/museums/stone/check', me, { ids: early })).body.digest })
  assert.ok(planned.status < 300, JSON.stringify(planned.body))
  await db.run("UPDATE sd_batches SET planned_for = now() - interval '1 minute' WHERE museum = 'stone' AND state = 'planned'")
  env.SUTRADHAR_LOOK_ONLY = '*, stone, metal'
  for (const m of ['clay', 'hand-block', 'stone']) {
    const card = (await ask('GET', '/museums', me)).body.items.find((x: { id: string }) => x.id === m)
    assert.match(card.lookOnly, m === 'stone' ? /until the museum’s next release/ : /has not been opened/)
    assert.equal((await ask('GET', `/museums/${m}`, me)).body.lookOnly, card.lookOnly)
    const draft = await change(me, m, TYPE[m], 'a1', 'title', 'Only a draft'); assert.equal(draft.status, 200, JSON.stringify(draft.body))
    assert.equal((await ask('POST', `/museums/${m}/check`, me, { ids: ids(draft) })).status, 200)
    const was = await shared(), kept = files.all.size
    const shut = ROUTES.filter((r) => r.path.startsWith('/museums/:m/') && !r.locked && (r.files || ['content', 'files', 'visitors'].includes(r.writes ?? '')))
    assert.ok(shut.length > 10); assert.deepEqual(ROUTES.filter((r) => r.locked).map((r) => `${r.method} ${r.path}`), ['POST /museums/:m/stories/off'], 'the one that passes: consent.test.ts')
    for (const r of shut) {
      const a = await ask(r.method, r.path.replace(':m', m).replace(/:\w+/g, 'a1'), me, r.method === 'GET' ? undefined : { ids: ids(draft), name: 'pot.jpg', size: 5 })
      assert.deepEqual([r.path, a.status, a.body.error, a.body.message], [r.path, 409, 'look_only', card.lookOnly])
    }
    assert.deepEqual(await shared(), was); assert.equal(files.all.size, kept)
  }
  const was = await shared(); await doWhatIsDue(db); assert.deepEqual(await shared(), was, 'the clock does not publish either')
  // opened for clay and hand block only
  env.SUTRADHAR_LOOK_ONLY = 'stone, metal'
  assert.equal((await ask('GET', '/museums/clay', me)).body.lookOnly, null)
  const c = await change(me, 'clay', 'artwork', 'a3', 'title', 'Open now'); assert.equal((await publish(me, 'clay', ids(c))).status, 200)
  assert.equal((await publish(me, 'stone', ids(await change(me, 'stone', 'sculpture', 'a3', 'title', 'Not yet')))).status, 409)
  delete env.SUTRADHAR_LOOK_ONLY
  await doWhatIsDue(db)
  assert.equal((await db.one<{ state: string }>("SELECT state FROM sd_batches WHERE museum = 'stone' ORDER BY number DESC LIMIT 1"))!.state, 'published', 'what was planned has waited')
})

test('the bin of a museum that can only be looked at: what is Sutradhar’s own goes back and goes for good, what is the museum’s stays', async () => {
  env.SUTRADHAR_LOOK_ONLY = '*'
  try {
    const M = '/museums/clay', bin = async () => (await ask('GET', `${M}/bin`, me)).body.items as { id: string; kind: string; item: string; title: string; canRestore: boolean; canRemove: boolean }[]
    const task = async (title: string) => { const t = (await ask('POST', `${M}/tasks`, me, { title })).body; assert.equal((await ask('DELETE', `${M}/tasks/${t.id}`, me)).status, 200); return t.id as string }
    const back = await task('To come back'), gone = await task('To go')
    const theirs = ['file', 'exhibition', 'comment', 'print', 'enquiry']
    for (const k of theirs) await db.run("INSERT INTO sd_bin (id, museum, kind, item, title, says, by_email, at, holds) VALUES ($1, 'clay', $1, 'x', 'x', '', 'x', now(), '[]')", [k])
    const was = await shared(), kept = files.all.size
    for (const b of await bin()) {
      const ours = !theirs.includes(b.kind)
      assert.deepEqual([b.kind, b.canRestore, b.canRemove], [b.kind, ours, ours])
      if (!ours) for (const [what, body] of [['restore', {}], ['gone', { title: 'x' }]] as const) { const r = await ask('POST', `${M}/bin/${b.id}/${what}`, me, body); assert.deepEqual([b.kind, r.status, r.body.error], [b.kind, 409, 'look_only']) }
    }
    const of = async (id: string) => (await bin()).find((b) => b.item === id)!
    assert.equal((await ask('POST', `${M}/bin/${(await of(back)).id}/restore`, me, {})).status, 200)
    assert.equal((await ask('POST', `${M}/bin/${(await of(gone)).id}/gone`, me, { title: 'To go' })).status, 200)
    assert.deepEqual((await ask('GET', `${M}/tasks`, me)).body.items.map((t: { title: string }) => t.title).filter((t: string) => /^To /.test(t)), ['To come back'])
    assert.deepEqual((await bin()).map((b) => b.kind).sort(), [...theirs].sort())
    // nor does the clock empty it. (The comment here is of nobody who has an account, and those are always forgotten)
    await db.run("UPDATE sd_bin SET going_at = now() - interval '1 hour' WHERE museum = 'clay'"); await doWhatIsDue(db)
    assert.equal((await db.one<{ n: number }>("SELECT count(*) AS n FROM sd_bin WHERE museum = 'clay' AND kind <> 'comment'"))!.n, theirs.length - 1)
    assert.deepEqual(await shared(), was); assert.equal(files.all.size, kept)
    await db.run("DELETE FROM sd_bin WHERE museum = 'clay'")
  } finally { delete env.SUTRADHAR_LOOK_ONLY }
})

test('Vercel’s scheduler: the address in vercel.json is asked with GET and the word, and answers nobody else', async () => {
  const v = JSON.parse(fs.readFileSync('vercel.json', 'utf8')), at = v.crons[0].path.replace('/sutradhar/api', '')
  assert.equal(v.git.deploymentEnabled, false)
  assert.equal((await ask('GET', at, 'Bearer the-word')).status, 200)
  for (const as of ['Bearer another', 'Bearer ', null, me]) assert.equal((await ask('GET', at, as)).status, 401)
  delete env.CRON_SECRET; assert.equal((await ask('GET', at, 'Bearer ')).status, 401); env.CRON_SECRET = 'the-word'
})

test('the count of the shared list writes nothing and names nobody', async () => {
  await db.run("INSERT INTO access_list (pattern, role) VALUES ('one@example.org', 'admin'), ('@example.net', 'curator'), ('owner@example.org', 'master')")
  const was = await photograph(db), out = await tally(db, ['Owner@example.org']), all = out.join('\n')
  assert.deepEqual(await photograph(db), was)
  assert.match(all, /admin: \d+ people, 0 whole domains/); assert.match(all, /curator: \d+ people, 1 whole domains/); assert.match(all, /Every owner is in it/)
  assert.doesNotMatch(all, /@/)
  assert.match((await tally(db, ['owner@example.org', 'other@example.org'])).join('\n'), /NOT every owner/)
})
