/** One button that holds every agent: connected ones, the museum's own, and paid work. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { setClaude, type ClaudeMessage } from '../../src/server/agent/companies'
import type { Db } from '../../src/server/db'
import { doWhatIsDue } from '../../src/server/museum/clock'
import { fullWorld, grant } from './museums'
import { token } from './connector'
import { ask, OWNER, signIn } from './world'

let db: Db, me: string, bot: string, turns = 0
const M = '/museums/clay', end = () => ({ id: 'm', type: 'message', role: 'assistant', model: 'claude-opus-5-6', stop_reason: 'end_turn', content: [{ type: 'text', text: 'Done.' }], usage: { input_tokens: 10, output_tokens: 5 } }) as unknown as ClaudeMessage
before(async () => {
  db = await fullWorld(); me = await signIn(db, OWNER); bot = `Bearer ${await token(db, OWNER)}`
  process.env.SUTRADHAR_SEAL = 'a word that is long enough to lock with'; process.env.SUTRADHAR_RUPEES_PER_DOLLAR = '100'
  setClaude({ probe: async () => {}, turn: async () => { turns++; return end() } })
  await ask('PUT', `${M}/services/anthropic`, me, { key: `sk-ant-${'k'.repeat(44)}` }); await ask('PUT', `${M}/money`, me, { limit: 100 })
})
after(async () => { setClaude(); await db.close() })
const propose = async (m: string) => ask('POST', `/museums/${m}/changes`, bot, { edits: [{ type: 'artwork', id: 'a1', path: 'title', value: `T${Math.random()}`, base: (await ask('GET', `/museums/${m}/records/artwork/a1`, me)).body.base }], proposal: true })
const state = async (id: string) => (await db.one<{ state: string; steps: { text: string }[] }>('SELECT state, steps FROM sd_jobs WHERE id = $1', [id]))!

test('stopped in one museum: agents look and do not write there; people go on, other museums too', async () => {
  const s = await ask('PUT', `${M}/stop`, me, { on: true, why: 'Strange proposals' }); assert.deepEqual([s.status, s.body.on, s.body.all, s.body.by], [200, true, false, OWNER])
  const r = await propose('clay'); assert.deepEqual([r.status, r.body.error], [409, 'stopped']); assert.match(r.body.message, /Strange proposals/)
  assert.equal((await ask('GET', `${M}/records/artwork/a1`, bot)).status, 200); assert.equal((await propose('hand-block')).status, 200)
  assert.equal((await ask('POST', `${M}/tasks`, me, { title: 'By a person' })).status, 201)
  assert.equal((await ask('POST', `${M}/jobs`, me, { request: 'Look', own: true })).status, 409, 'nothing that is paid begins')
})

test('whoever works there stops, only an owner lets them go on; who only looks, and an agent, do neither', async () => {
  await grant(db, 'curator@example.org', 'clay', 'curator'); await grant(db, 'viewer@example.org', 'clay', 'viewer'); const curator = await signIn(db, 'curator@example.org'), viewer = await signIn(db, 'viewer@example.org')
  assert.equal((await ask('PUT', `${M}/stop`, curator, { on: false })).status, 403); assert.equal((await ask('GET', `${M}/stop`, viewer)).body.on, true); assert.equal((await ask('PUT', `${M}/stop`, viewer, { on: true })).status, 403); assert.equal((await ask('PUT', `${M}/stop`, bot, { on: false })).status, 403)
  assert.equal((await ask('PUT', '/stop', curator, { on: true })).status, 403)
  assert.equal((await ask('PUT', `${M}/stop`, me, { on: false })).body.on, false); assert.equal((await propose('clay')).status, 200)
  assert.equal((await ask('PUT', `${M}/stop`, curator, { on: true })).body.on, true); await ask('PUT', `${M}/stop`, me, { on: false })
})

test('a job under way waits, costs nothing meanwhile, and goes on by itself; the stop of all holds every museum', async () => {
  // it stands as a server left it: begun, and to be gone on with
  const id = (await ask('POST', `${M}/jobs`, me, { request: 'Look', own: true })).body.id; for (let i = 0; i < 200 && (await state(id)).state !== 'done'; i++) await new Promise((r) => setTimeout(r, 25)); assert.equal((await state(id)).state, 'done')
  await db.run("UPDATE sd_jobs SET state = 'running' WHERE id = $1", [id]); await db.run('UPDATE sd_runs SET lease = NULL, messages = $2 WHERE job = $1', [id, '[]'])
  assert.equal((await ask('PUT', '/stop', me, { on: true })).body.all, true); for (const m of ['clay', 'hand-block']) assert.equal((await propose(m)).body.error, 'stopped')
  const n = turns; await doWhatIsDue(db); await doWhatIsDue(db); const held = await state(id); assert.deepEqual([turns, held.state, held.steps.filter((x) => /stopped in all museums/.test(x.text)).length], [n, 'running', 1])
  await ask('PUT', '/stop', me, { on: false }); await doWhatIsDue(db); assert.deepEqual([turns, (await state(id)).state], [n + 1, 'done'])
})
