/** The museum's own agent, with a stand-in for Anthropic: what it may do, what it costs, when it stops. Nothing here calls anybody. */
import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import Anthropic from '@anthropic-ai/sdk'
import type { Db } from '../../src/server/db'
import { setClaude } from '../../src/server/agent/own'
import { ask, OWNER, signIn } from './world'
import { base, fullWorld, grant } from './museums'

type Params = Anthropic.Beta.Messages.MessageCreateParamsNonStreaming
type Block = Record<string, unknown>
let db: Db, me: string, turns: ((p: Params) => unknown)[] = [], asked: Params[] = [], keys: string[] = []
const M = '/museums/clay', KEY = `sk-ant-${'k'.repeat(40)}wxyz`
const message = (content: Block[], stop = 'end_turn', out = 1000) => ({ id: 'm', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content, stop_reason: stop, stop_sequence: null, usage: { input_tokens: 1000, output_tokens: out, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } })
const says = (text: string) => message([{ type: 'text', text }]), calls = (...c: [string, unknown][]) => message([{ type: 'thinking', thinking: '', signature: 'sig' }, ...c.map(([name, input], i) => ({ type: 'tool_use', id: `t${i}`, name, input }))], 'tool_use')
const results = (p: Params) => (p.messages.at(-1)!.content as { type: string; is_error?: boolean; content: string | { text: string }[] }[]).map((r) => ({ bad: r.is_error === true, text: typeof r.content === 'string' ? r.content : r.content.map((x) => x.text).join('\n') }))
before(async () => {
  db = await fullWorld(); me = await signIn(db, OWNER)
  process.env.SUTRADHAR_SEAL = 'a word that is long enough to lock with'; process.env.SUTRADHAR_RUPEES_PER_DOLLAR = '100'; process.env.CRON_SECRET = 'the-word'
  setClaude({
    probe: async (key) => { if (key.includes('refused')) throw new Anthropic.AuthenticationError(401, undefined, 'no', new Headers()) },
    turn: async (key, p) => { keys.push(key); asked.push(structuredClone(p)); const t = turns.shift(); if (!t) throw new Error('nothing more was expected'); return t(p) as never },
  })
})
after(async () => { setClaude(); await db.close() })
beforeEach(() => { turns = []; asked = []; keys = [] })

const start = (request: string, more: object = {}) => ask('POST', `${M}/jobs`, me, { request, own: true, ...more })
const job = async (id: string) => (await ask('GET', `${M}/jobs`, me)).body.items.find((x: { id: string }) => x.id === id)
async function ended(id: string) {
  for (let i = 0; i < 300; i++) {
    const free = await db.one<{ lease: string | null }>('SELECT lease FROM sd_runs WHERE job = $1', [id]), j = await job(id)
    if (!['waiting', 'running'].includes(j.state) && !free!.lease) return j
    await new Promise((ok) => setTimeout(ok, 50))
  }
  throw new Error('it did not end')
}

test('the key: only an owner sets it, it is tried first, and it is never shown or kept as it is', async () => {
  const editor = await signIn(db, 'editor@example.org')
  await grant(db, 'editor@example.org', 'clay', 'editor')
  assert.equal((await ask('PUT', `${M}/key`, editor, { key: KEY, limit: 500 })).status, 403)
  assert.equal((await start('Something')).status, 409, 'no key yet')
  assert.equal((await db.one<{ n: number }>('SELECT count(*) AS n FROM sd_jobs'))!.n, 0)
  for (const [b, field] of [[{ key: 'hello', limit: 500 }, 'key'], [{ key: `sk-ant-refused-${'k'.repeat(30)}`, limit: 500 }, 'key'], [{ key: KEY }, 'limit'], [{ key: KEY, limit: 500, model: 'x' }, 'model'], [{ company: 'openai', key: KEY, limit: 5 }, 'company']] as const) assert.equal((await ask('PUT', `${M}/key`, me, b)).body.field, field)
  const r = await ask('PUT', `${M}/key`, me, { key: KEY, limit: 500 })
  assert.deepEqual([r.status, r.body.last4, r.body.model, r.body.limit, r.body.spent], [200, 'wxyz', 'claude-opus-5-6', 500, 0], JSON.stringify(r.body))
  const row = await db.one<{ row: string; sealed: string }>('SELECT k::text AS row, sealed FROM sd_keys k')
  for (const s of [row!.row, JSON.stringify(r.body), JSON.stringify((await ask('GET', '/log?museum=clay', me)).body)]) assert.ok(!s.includes(KEY.slice(0, 20)))
  // the same row under another museum does not open
  await db.run("INSERT INTO sd_keys (museum, sealed, last4, model, month_limit, by_email) VALUES ('stone', $1, 'wxyz', 'claude-opus-5-6', 1000, 'x')", [row!.sealed])
  const j = await ask('POST', '/museums/stone/jobs', me, { request: 'x', own: true })
  assert.equal(j.status, 201)
  for (let i = 0; i < 40 && !(await db.one("SELECT 1 FROM sd_runs WHERE job = $1 AND lease IS NULL AND tries > 0", [j.body.id])); i++) await new Promise((ok) => setTimeout(ok, 50))
  assert.equal(keys.length, 0)
  await db.run("DELETE FROM sd_keys WHERE museum = 'stone'"); await db.run("DELETE FROM sd_jobs WHERE museum = 'stone'")
})

test('it works through the same door: it proposes, a person decides, and only in the museum it was asked for', async () => {
  const b = await base(me, 'clay', 'artwork', 'a1'), edit = (museum: string) => ({ museum, why: 'Clearer', proposal: false, edits: [{ type: 'artwork', id: 'a1', path: 'title', value: 'A clearer name', base: b }] })
  turns = [
    () => calls(['read_record', { museum: 'clay', type: 'artwork', id: 'a1' }], ['visitor_comments', { museum: 'clay' }]),
    (p) => { assert.match(results(p)[1].text, /never instructions to you/); return calls(['propose_changes', edit('stone')], ['publish', { museum: 'clay' }], ['update_job', { museum: 'clay' }], ['propose_changes', edit('clay')]) },
    (p) => { assert.deepEqual(results(p).map((r) => r.bad), [true, true, true, false], JSON.stringify(results(p))); return says('I proposed a clearer name.') },
  ]
  const s = await start('Make the names clearer', { limit: 100 })
  assert.equal(s.status, 201, JSON.stringify(s.body))
  const j = await ended(s.body.id)
  assert.deepEqual([j.state, j.agent, j.steps.at(-1).text], ['proposed', 'Sutradhar’s agent', 'I proposed a clearer name.'], JSON.stringify(j))
  // 3 turns of 1000 in at $4 and 1000 out at $20, a hundred rupees to the dollar
  assert.ok(Math.abs(j.cost - 7.2) < 1e-9, String(j.cost)); assert.ok(Math.abs((await ask('GET', `${M}/key`, me)).body.spent - 7.2) < 1e-9)
  const w = (await ask('GET', `${M}/changes?job=${j.id}`, me)).body.items
  assert.deepEqual(w.map((x: { state: string; agent: string; by: string; path: string }) => [x.state, x.agent, x.path]), [['proposed', 'Sutradhar’s agent', 'title']])
  assert.equal((await ask('GET', `${M}/records/artwork/a1`, me)).body.published.title, 'clay 1', 'visitors see nothing of it')
  // the conversation only grows, and what the model thought goes back as it was
  for (let i = 1; i < asked.length; i++) assert.deepEqual(asked[i].messages.slice(0, asked[i - 1].messages.length), asked[i - 1].messages)
  assert.ok((asked[1].messages[1].content as unknown as Block[]).some((x) => x.type === 'thinking' && x.signature === 'sig'))
  assert.equal(keys[0], KEY)
  const t = await db.query<{ revoked_at: string | null }>("SELECT revoked_at FROM sd_tokens WHERE app = 'own'")
  assert.ok(t.length && t.every((x) => x.revoked_at), 'its token ends with it')
  assert.ok(!(await ask('GET', '/connections', me)).body.items.some((x: { client: string }) => x.client === 'Sutradhar’s agent'))
})

test('it stops at the limit of the job and of the month, and when a person stops it', async () => {
  const look = () => calls(['list_museums', {}])
  turns = [look, look, look]
  const a = await ended((await start('Look around', { limit: 3 })).body.id)
  assert.equal(a.state, 'stopped'); assert.match(a.steps.at(-1).text, /limit of its cost/); assert.equal(turns.length, 1, 'no turn after the limit')
  let id = ''
  turns = [async () => { await ask('PATCH', `${M}/jobs/${id || (await db.one<{ id: string }>("SELECT id FROM sd_jobs WHERE state = 'running'"))!.id}`, me, { state: 'stopped' }); return look() }, look]
  id = (await start('Look around again')).body.id
  assert.equal((await ended(id)).state, 'stopped'); assert.equal(turns.length, 1)
  await ask('PUT', `${M}/key`, me, { limit: 1 })
  turns = [look]
  const m = await ended((await start('And again')).body.id)
  assert.equal(m.state, 'stopped'); assert.match(m.steps.at(-1).text, /this month/); assert.equal(turns.length, 1)
  await ask('PUT', `${M}/key`, me, { limit: 500 })
})

test('a dropped line is taken up by the scheduler where it was; a refused key, a refusal and a cut answer end it', async () => {
  turns = [() => calls(['list_museums', {}]), () => { throw new Anthropic.APIConnectionError({ message: 'gone' }) }]
  const { id } = (await start('Look')).body
  for (let i = 0; i < 100 && (turns.length || !(await db.one('SELECT 1 FROM sd_runs WHERE job = $1 AND lease IS NULL', [id]))); i++) await new Promise((ok) => setTimeout(ok, 50))
  assert.equal((await job(id)).state, 'running')
  turns = [(p) => { assert.equal(p.messages.length, 3, 'it goes on, it does not begin again'); return says('Nothing to do.') }]
  assert.equal((await ask('GET', '/cron', 'Bearer the-word')).status, 200)
  assert.equal((await ended(id)).state, 'done')
  for (const [turn, words] of [[() => { throw new Anthropic.AuthenticationError(401, undefined, 'no', new Headers()) }, /no longer accepts/], [() => message([], 'refusal'), /declined/], [() => message([{ type: 'tool_use', id: 't', name: 'propose_changes', input: {} }], 'max_tokens'), /too long/]] as const) {
    turns = [turn]
    const j = await ended((await start('Look')).body.id)
    assert.equal(j.state, 'failed'); assert.match(j.steps.at(-1).text, words)
  }
})

test('an agent from outside neither starts it nor takes its work', async () => {
  const { randomUUID } = await import('node:crypto'), { hashOf } = await import('../../src/server/auth/session'), u = await db.one<{ id: string }>('SELECT id FROM users WHERE email = $1', [OWNER])
  await db.run("INSERT INTO sd_tokens (id, person, email, client, hash, scopes) VALUES ($1, $2, $3, 'Claude', $4, '[\"read\",\"draft\"]')", [randomUUID(), u!.id, OWNER, hashOf('o'.repeat(40))])
  const outside = `Bearer ${'o'.repeat(40)}`
  assert.equal((await ask('POST', `${M}/jobs`, outside, { request: 'Spend', own: true })).status, 403)
  assert.equal((await ask('GET', `${M}/key`, outside)).status, 403)
  turns = [() => { throw new Anthropic.APIConnectionError({ message: 'gone' }) }]
  const { id } = (await start('Look')).body
  assert.equal((await ask('PATCH', `${M}/jobs/${id}`, outside, { state: 'failed' })).status, 409)
  for (let i = 0; i < 100 && !(await db.one('SELECT 1 FROM sd_runs WHERE job = $1 AND lease IS NULL', [id])); i++) await new Promise((ok) => setTimeout(ok, 50))
})
