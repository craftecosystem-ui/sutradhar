/** "I take over": who may, what agents still can, and that people go on as before. */
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'
import type { ChangesAnswer, Hold } from '../../src/shared/types'
import type { Db } from '../../src/server/db'
import { callTool } from '../../src/server/agent/tools'
import { hashOf } from '../../src/server/auth/session'
import { ask, OWNER, signIn } from './world'
import { base, change, fullWorld, grant } from './museums'

let db: Db, me: string, asha: string, token: string
const M = '/museums/clay', AT = `${M}/holds/artwork/a1`
before(async () => {
  db = await fullWorld(); me = await signIn(db, OWNER); await grant(db, 'asha@example.org', 'clay', 'curator'); asha = await signIn(db, 'asha@example.org'); await db.run("UPDATE users SET display_name = 'Asha' WHERE email = 'asha@example.org'"); token = randomBytes(32).toString('base64url')
  await db.run(`INSERT INTO sd_tokens (id, person, email, client, app, hash, scopes, expires_at) SELECT $1, id, email, 'Test agent', 'x', $2, '["read","propose","draft"]', now() + interval '1 hour' FROM users WHERE email = $3`, [randomUUID(), hashOf(token), OWNER])
})
after(async () => { await db.close() })
const agent = (method: string, path: string, body?: unknown) => ask(method, path, null, body, { authorization: `Bearer ${token}` })
const send = async (id: string, value: string, more: object = {}) => ({ type: 'artwork', id, path: 'title', value, base: await base(me, 'clay', 'artwork', id), ...more })
const holds = async (as = me) => (await ask<{ items: Hold[] }>('GET', `${M}/holds`, as)).body.items

test('one person takes a record over; another cannot, and only that person or one who may publish lets it go', async () => {
  const h = await ask<Hold>('PUT', AT, asha); assert.equal(h.status, 200, JSON.stringify(h.body)); assert.deepEqual([h.body.by, h.body.record.id, h.body.record.type], ['asha@example.org', 'a1', 'artwork']); assert.ok(h.body.record.exhibition)
  assert.deepEqual((await ask('PUT', AT, asha)).body, h.body, 'twice is once'); const no = await ask('PUT', AT, me); assert.equal(no.status, 409); assert.match(no.body.message, /asha@example\.org has taken over/)
  assert.deepEqual((await holds()).length, 1); assert.deepEqual((await ask('GET', `${M}/records/artwork/a1`, me)).body.hold, h.body); assert.equal((await ask('GET', `${M}/records/artwork/a2`, me)).body.hold, null)
  await grant(db, 'ravi@example.org', 'clay', 'curator'); const ravi = await signIn(db, 'ravi@example.org'); await grant(db, 'looks@example.org', 'clay', 'viewer'); const viewer = await signIn(db, 'looks@example.org')
  assert.equal((await ask('DELETE', AT, ravi)).status, 403); assert.equal((await ask('PUT', `${M}/holds/artwork/a2`, viewer)).status, 403); assert.equal((await ask('PUT', `${M}/holds/artwork/none`, me)).status, 404); assert.equal((await ask('PUT', `${M}/holds/nothing/a1`, me)).status, 404)
  for (const [m, p] of [['PUT', AT], ['DELETE', AT], ['GET', `${M}/holds`]]) assert.equal((await agent(m, p)).status, 403, 'no agent takes over or lets go')
})

test('an agent that may write drafts writes proposals there and drafts elsewhere, and is told', async () => {
  const r = await agent('POST', `${M}/changes`, { edits: [await send('a1', 'By an agent'), await send('a2', 'Elsewhere')] }), a = r.body as ChangesAnswer
  assert.equal(r.status, 200, JSON.stringify(a)); assert.deepEqual(a.changes.map((c) => [c.item, c.state]), [['a1', 'proposed'], ['a2', 'draft']]); assert.deepEqual(a.held!.map((h) => [h.record.id, h.by]), [['a1', 'Asha']])
  assert.notEqual((await ask('GET', `${M}/records/artwork/a1`, me)).body.draft.title, 'By an agent')
  const log = JSON.stringify((await ask('GET', '/log?museum=clay', me)).body); assert.match(log, /Proposed 1 change/); assert.match(log, /Made 1 change/)
  // nor does it take a proposal there, its own or another's
  const no = await agent('POST', `${M}/changes/decide`, { ids: [a.changes[0].id], take: true }); assert.equal(no.status, 409); assert.match(no.body.message, /^Asha has taken over/); assert.equal((await agent('POST', `${M}/changes/decide`, { ids: [a.changes[0].id], take: false })).status, 409)
  // only tried: the same is said
  const dry = (await agent('POST', `${M}/changes`, { dryRun: true, edits: [await send('a1', 'Tried')] })).body as ChangesAnswer; assert.deepEqual([dry.dryRun, dry.changes[0].state, dry.held!.length], [true, 'proposed', 1])
  // by the tools, whose answers are checked against what they promise
  const t = async (name: string, args: object) => { const x = (await callTool(name, { museum: 'clay', ...args }, { origin: 'http://localhost', token })) as { isError?: boolean; structuredContent: { hold?: Hold; held?: Hold[] } }; assert.ok(!x.isError, JSON.stringify(x)); return x.structuredContent }
  assert.equal((await t('read_record', { type: 'artwork', id: 'a1' })).hold!.by, 'Asha'); assert.equal((await t('propose_changes', { why: 'x', edits: [await send('a1', 'By a tool')] })).held!.length, 1)
})

test('people go on as before: a draft of another, and a proposal taken; once let go, agents draft again', async () => {
  const c = await change(me, 'clay', 'artwork', 'a1', 'title', 'By the owner'); assert.equal(c.body.changes[0].state, 'draft'); assert.equal(c.body.held, undefined)
  const p = (await agent('POST', `${M}/changes`, { edits: [await send('a1', 'Shall it be this?')] })).body.changes[0]; assert.equal((await ask('POST', `${M}/changes/decide`, asha, { ids: [p.id], take: true })).status, 200)
  assert.equal((await ask('DELETE', AT, me)).status, 200); assert.equal((await ask('DELETE', AT, me)).status, 404); assert.deepEqual(await holds(), [])
  const now = (await agent('POST', `${M}/changes`, { edits: [await send('a1', 'Free again')] })).body as ChangesAnswer; assert.deepEqual([now.changes[0].state, now.held], ['draft', undefined])
})
