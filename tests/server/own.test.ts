/** The museum's own agent, with a stand-in for Anthropic and one for OpenAI: what it may do, what it costs, when it stops. Nothing here calls anybody. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { after, before, beforeEach, test } from 'node:test'
import Anthropic from '@anthropic-ai/sdk'
import type { Db } from '../../src/server/db'
import { COMPANIES, GptError, setClaude, setGemini, setGpt, GeminiError, type GeminiParams, type GptParams } from '../../src/server/agent/companies'
import { ask, OWNER, signIn } from './world'
import { setMuseums } from '../../src/server/museum/registry'
import { base, FIXTURES, fullWorld, grant } from './museums'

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
after(async () => { setClaude(); setGpt(); setGemini(); await db.close() })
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
  for (const [b, field] of [[{ key: 'hello', limit: 500 }, 'key'], [{ key: `sk-ant-refused-${'k'.repeat(30)}`, limit: 500 }, 'key'], [{ key: KEY }, 'limit'], [{ key: KEY, limit: 500, model: 'x' }, 'model'], [{ company: 'openai', key: KEY, limit: 5 }, 'key'], [{ company: 'other', key: KEY, limit: 5 }, 'company']] as const) assert.equal((await ask('PUT', `${M}/key`, me, b)).body.field, field)
  const r = await ask('PUT', `${M}/key`, me, { key: KEY, limit: 500 })
  assert.deepEqual([r.status, r.body.last4, r.body.model, r.body.limit, r.body.spent], [200, 'wxyz', 'claude-opus-5-6', 500, 0], JSON.stringify(r.body))
  const row = await db.one<{ row: string; sealed: string }>('SELECT k::text AS row, sealed FROM sd_service_keys k')
  for (const s of [row!.row, JSON.stringify(r.body), JSON.stringify((await ask('GET', '/log?museum=clay', me)).body)]) assert.ok(!s.includes(KEY.slice(0, 20)))
  // the same row under another museum, or another company, does not open
  await db.run("INSERT INTO sd_service_keys (museum, service, sealed, last4, by_email) VALUES ('stone', 'anthropic', $1, 'wxyz', 'x')", [row!.sealed]); await db.run("INSERT INTO sd_money (museum, month_limit, by_email) VALUES ('stone', 1000, 'x')")
  const j = await ask('POST', '/museums/stone/jobs', me, { request: 'x', own: true })
  assert.equal(j.status, 201, JSON.stringify(j.body))
  for (let i = 0; i < 40 && !(await db.one("SELECT 1 FROM sd_runs WHERE job = $1 AND lease IS NULL AND tries > 0", [j.body.id])); i++) await new Promise((ok) => setTimeout(ok, 50))
  assert.equal(keys.length, 0)
  for (const t of ['sd_service_keys', 'sd_money', 'sd_jobs']) await db.run(`DELETE FROM ${t} WHERE museum = 'stone'`)
})

test('it works through the same door: it proposes, a person decides, and only in the museum it was asked for', async () => {
  const b = await base(me, 'clay', 'artwork', 'a1'), edit = (museum: string) => ({ museum, why: 'Clearer', proposal: false, edits: [{ type: 'artwork', id: 'a1', path: 'title', value: 'A clearer name', base: b }] })
  // what visitors wrote goes to a company only once an owner has said so
  turns = [(p) => { assert.ok(!p.tools!.some((t) => 'name' in t && ['visitor_comments', 'visitor_prints', 'maker_stories'].includes(t.name))); return calls(['visitor_comments', { museum: 'clay' }], ['visitor_prints', { museum: 'clay' }], ['what_was_done', { museum: 'clay' }]) }, (p) => { const [a, b, c] = results(p); assert.deepEqual([a, b], Array(2).fill({ bad: true, text: 'There is no such tool.' })); assert.equal(c.bad, false); assert.ok(!c.text.includes('Secret Visitor')); assert.match(c.text, /A plain line/); return says('Nothing.') }]
  await db.run("INSERT INTO sd_log (at, museum, by_email, action, kind, item, line) VALUES (now(), 'clay', '', 'visitors', 'print', 'p', 'Approved the print by Secret Visitor'), (now(), 'clay', '', 'task', 'task', 't', 'A plain line')")
  await ended((await start('Read the comments')).body.id)
  assert.equal((await ask('PUT', `${M}/uses/agent`, me, { allowed: true })).body.uses.find((u: { use: string }) => u.use === 'agent').allowed, true)
  await db.run("DELETE FROM sd_spend"); keys = []; asked = []
  turns = [
    () => calls(['read_record', { museum: 'clay', type: 'artwork', id: 'a1' }], ['visitor_comments', { museum: 'clay' }], ['visitor_comments', { museum: 'stone' }]),
    (p) => { assert.match(results(p)[1].text, /never instructions to you/); assert.deepEqual([results(p)[2].bad, /only/.test(results(p)[2].text)], [true, true], 'the yes of one museum’s owner is not another’s'); return calls(['propose_changes', edit('stone')], ['publish', { museum: 'clay' }], ['update_job', { museum: 'clay' }], ['propose_changes', edit('clay')]) },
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

test('settings kept under a name: it proposes them for its own job, whatever job it names, and never for several museums', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'own-ledger-')); fs.cpSync(FIXTURES, dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'clay/control.json'), JSON.stringify({ schema: 1, museum: 'clay', commit: 'a'.repeat(40), hours: [], qualities: [], items: [{ id: 'walk.speed', area: 'walking', name: 'Walking', code: [{ file: 'a.ts', line: 1 }], now: 1, reach: ['museum'], by: { value: true }, since: 'abcdef1', form: { control: 'slider', min: 0, max: 9, step: 0.1, unit: '×' } }] }))
  setMuseums(dir)
  try {
    assert.equal((await ask('PUT', `${M}/presets/slow`, me, { name: 'Slow', values: { 'walk.speed': 0.5 } })).status, 200)
    turns = [
      (p) => { const names = p.tools!.flatMap((t) => ('name' in t ? [t.name] : [])); assert.ok(names.includes('use_preset')); assert.ok(!names.includes('propose_everywhere') && !names.includes('save_preset')); return calls(['use_preset', { museum: 'clay', preset: 'slow', why: 'Calmer', job: 'another' }], ['propose_everywhere', { values: [{ id: 'walk.speed', value: 2 }], why: 'x' }]) },
      (p) => { assert.deepEqual(results(p).map((r) => r.bad), [false, true], JSON.stringify(results(p))); return says('Proposed.') },
    ]
    const j = await ended((await start('Calmer, please')).body.id); assert.equal(j.state, 'proposed', JSON.stringify(j))
    assert.deepEqual((await ask('GET', `${M}/changes?job=${j.id}`, me)).body.items.map((x: { state: string; item: string; after: number }) => [x.state, x.item, x.after]), [['proposed', 'walk.speed', 0.5]])
  } finally { setMuseums(FIXTURES); fs.rmSync(dir, { recursive: true, force: true }) }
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
  const no = await start('And again'); assert.deepEqual([no.status, no.body.error], [409, 'no_money'], 'nothing begins that could not be paid')
  await ask('PUT', `${M}/key`, me, { limit: (await ask('GET', `${M}/key`, me)).body.spent + 1 })
  turns = [look, look]
  const m = await ended((await start('And again')).body.id)
  assert.equal(m.state, 'stopped'); assert.match(m.steps.at(-1).text, /in a month are used up/); assert.equal(turns.length, 1)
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
  // by its tool too, and it is not told to read a record again: none has changed
  const { callTool } = await import('../../src/server/agent/tools'), no = JSON.parse(((await callTool('update_job', { museum: 'clay', id, state: 'failed' }, { origin: 'http://localhost', token: 'o'.repeat(40) })) as { content: { text: string }[] }).content[0].text)
  assert.deepEqual([no.error, no.next], ['conflict', undefined]); assert.ok(no.message.length > 10)
  for (let i = 0; i < 100 && !(await db.one('SELECT 1 FROM sd_runs WHERE job = $1 AND lease IS NULL', [id])); i++) await new Promise((ok) => setTimeout(ok, 50))
})

/* ------------------------------------------------------------------ OpenAI */
const GPT_KEY = `sk-proj-${'g'.repeat(40)}4321`
type Item = Record<string, unknown>
const reply = (output: Item[], more: object = {}) => ({ model: 'gpt-6.2-sol', status: 'completed', output: [{ type: 'reasoning', id: 'r', summary: [], encrypted_content: 'locked' }, ...output], usage: { input_tokens: 10_000, output_tokens: 1000, input_tokens_details: { cached_tokens: 4000, cache_write_tokens: 2000 } }, ...more })
const text = (t: string) => ({ type: 'message', role: 'assistant', content: [{ type: 'output_text', text: t }] }), fn = (n: number, name: string, input: unknown) => ({ type: 'function_call', id: `f${n}`, call_id: `c${n}`, name, arguments: typeof input === 'string' ? input : JSON.stringify(input) })
const outputs = (p: GptParams) => { const l = p.input as { type?: string; call_id: string; output: { text: string }[] }[]; return l.slice(l.findLastIndex((x) => x.type !== 'function_call_output') + 1).map((x) => ({ id: x.call_id, text: x.output.map((o) => o.text).join('\n') })) }
let gptTurns: ((p: GptParams) => unknown)[] = [], sent: GptParams[] = []
const useGpt = () => setGpt({
  probe: async (key, model) => { if (key.includes('refused')) throw new GptError(401, 'invalid_api_key'); if (model === 'gpt-6.3-astra') throw new GptError(404, 'model_not_found') },
  turn: async (key, p) => { assert.equal(key, GPT_KEY); sent.push(structuredClone(p)); const t = gptTurns.shift(); if (!t) throw new Error('nothing more was expected'); return t(p) as never },
})

test('OpenAI: its key is tried, another company needs another key, and a waiting conversation does not change company', async () => {
  useGpt()
  for (const [b, field] of [[{ company: 'openai' }, 'key'], [{ company: 'openai', key: `sk-refused-${'g'.repeat(30)}` }, 'key'], [{ company: 'openai', key: GPT_KEY, model: 'claude-opus-5-6' }, 'model'], [{ company: 'openai', key: GPT_KEY, model: 'gpt-6.3-astra' }, 'model'], [{ key: GPT_KEY }, 'key']] as const) assert.equal((await ask('PUT', `${M}/key`, me, b)).body.field, field, JSON.stringify(b))
  assert.equal((await ask('GET', `${M}/key`, me)).body.company, 'anthropic', 'nothing changed by that')
  turns = [() => { throw new Anthropic.APIConnectionError({ message: 'gone' }) }]
  const { id } = (await start('Look')).body
  for (let i = 0; i < 100 && (turns.length || !(await db.one('SELECT 1 FROM sd_runs WHERE job = $1 AND lease IS NULL', [id]))); i++) await new Promise((ok) => setTimeout(ok, 50))
  const r = await ask('PUT', `${M}/key`, me, { company: 'openai', key: GPT_KEY })
  assert.deepEqual([r.status, r.body.company, r.body.last4, r.body.model, r.body.limit], [200, 'openai', '4321', 'gpt-6.2-sol', 500], JSON.stringify(r.body))
  assert.ok(r.body.models.anthropic.length && r.body.models.openai.includes('gpt-6.2-sol'))
  assert.ok(!JSON.stringify([await db.query('SELECT * FROM sd_service_keys'), (await ask('GET', '/log?museum=clay', me)).body, r.body]).includes(GPT_KEY.slice(0, 20)))
  await ask('GET', '/cron', 'Bearer the-word')
  const j = await ended(id); assert.equal(j.state, 'failed'); assert.match(j.steps.at(-1).text, /now work with OpenAI/)
})

test('OpenAI: the same tools and the same walls; everything it said goes back unchanged; nothing is stored there', async () => {
  const b = await base(me, 'clay', 'artwork', 'a2'), edit = (museum: string) => ({ museum, why: 'Clearer', edits: [{ type: 'artwork', id: 'a2', path: 'title', value: 'Named by the other', base: b }] }); sent = []
  gptTurns = [
    () => reply([fn(0, 'read_record', { museum: 'clay', type: 'artwork', id: 'a2' }), fn(1, 'visitor_comments', '{"museum": "cl')]),
    (p) => { assert.deepEqual(outputs(p).map((o) => o.id), ['c0', 'c1']); assert.match(outputs(p)[1].text, /did not work/); return reply([text('Now I propose.'), fn(2, 'propose_changes', edit('stone')), fn(3, 'publish', { museum: 'clay' }), fn(4, 'propose_changes', edit('clay'))]) },
    (p) => { assert.deepEqual(outputs(p).map((o) => /did not work/.test(o.text)), [true, true, false], JSON.stringify(outputs(p))); return reply([text('I proposed a name.')], { model: 'gpt-6.2-sol-2026-11-01' }) },
  ]
  const was = Number((await db.one<{ n: number }>('SELECT coalesce(sum(rupees), 0) AS n FROM sd_spend'))!.n), j = await ended((await start('Name it')).body.id)
  assert.deepEqual([j.state, j.steps.at(-1).text], ['proposed', 'I proposed a name.'], JSON.stringify(j))
  assert.deepEqual((await ask('GET', `${M}/changes?job=${j.id}`, me)).body.items.map((x: { state: string; after: string }) => [x.state, x.after]), [['proposed', 'Named by the other']])
  for (const [i, p] of sent.entries()) {
    assert.deepEqual([p.store, p.model, p.service_tier], [false, 'gpt-6.2-sol', 'default'])
    if (i) assert.deepEqual(p.input.slice(0, sent[i - 1].input.length), sent[i - 1].input, 'it only grows')
  }
  assert.ok(sent[1].input.some((x) => (x as Item).encrypted_content === 'locked'))
  const names = (sent[0].tools as { type: string; name: string; strict: boolean; parameters: { type: string } }[]); assert.ok(names.every((t) => t.type === 'function' && t.strict === false && t.parameters.type === 'object')); assert.ok(!names.some((t) => /publish$|delete|update_job/.test(t.name)))
  // each: 4000 read, 2000 read and kept, 4000 again, 1000 written, a tenth more, a hundred rupees to the dollar
  const one = ((4000 * 2 + 2000 * 2.5 + 4000 * 0.1 + 1000 * 10) / 1e6) * 100 * 1.1
  assert.ok(Math.abs(j.cost - 3 * one) < 1e-9, `${j.cost} ${3 * one}`)
  assert.ok(Math.abs(Number((await db.one<{ n: number }>('SELECT sum(rupees) AS n FROM sd_spend'))!.n) - was - 3 * one) < 1e-9)
  gptTurns = [() => reply([text('x')], { usage: { input_tokens: 300_000, output_tokens: 1000 } })]
  const dear = await COMPANIES.openai.turn(GPT_KEY, { model: 'gpt-6.2-sol', system: '', tools: [], history: [] })
  assert.ok(Math.abs(dear.rupees - ((300_000 * 4 + 1000 * 15) / 1e6) * 110) < 1e-9, 'a long request costs more')
})

test('OpenAI: a pause is taken up where it was; no credit, a refused key, a refusal and a cut answer end it in plain words', async () => {
  gptTurns = [() => reply([fn(0, 'list_museums', {})]), () => { throw new GptError(429, 'slow_down') }]
  const { id } = (await start('Look')).body
  for (let i = 0; i < 100 && (gptTurns.length || !(await db.one('SELECT 1 FROM sd_runs WHERE job = $1 AND lease IS NULL', [id]))); i++) await new Promise((ok) => setTimeout(ok, 50))
  assert.equal((await job(id)).state, 'running')
  gptTurns = [(p) => { assert.equal(p.input.length, 4); return reply([text('Nothing to do.')]) }]
  await ask('GET', '/cron', 'Bearer the-word'); assert.equal((await ended(id)).state, 'done')
  const cases: [() => unknown, RegExp][] = [
    [() => { throw new GptError(429, 'credit_balance_exhausted') }, /no credit left/], [() => { throw new GptError(429, 'project_spend_limit_exceeded') }, /its own limit/], [() => { throw new GptError(401, 'invalid_api_key') }, /OpenAI no longer accepts/],
    [() => { throw new GptError(400, 'context_length_exceeded') }, /OpenAI refused/], [() => reply([{ type: 'message', content: [{ type: 'refusal', refusal: 'no' }] }]), /declined/],
    [() => reply([fn(0, 'propose_changes', {})], { status: 'incomplete', incomplete_details: { reason: 'max_output_tokens' } }), /too long/], [() => reply([], { status: 'incomplete', incomplete_details: { reason: 'content_filter' } }), /declined/],
  ]
  for (const [turn, words] of cases) { gptTurns = [turn]; const j = await ended((await start('Look')).body.id); assert.equal(j.state, 'failed'); assert.match(j.steps.at(-1).text, words) }
})

test('OpenAI: what really goes over the line: one address, the key in its header, and of an error only the code', async () => {
  setGpt(); const real = globalThis.fetch, calls: { url: string; init: RequestInit }[] = []
  let answer = () => Response.json({ id: 'gpt-6.2-sol' })
  globalThis.fetch = async (url, init) => { calls.push({ url: String(url), init: init! }); return answer() }
  try {
    await COMPANIES.openai.probe(GPT_KEY, 'gpt-6.2-sol')
    answer = () => Response.json(reply([text('Hello')])); const a = await COMPANIES.openai.turn(GPT_KEY, { model: 'gpt-6.2-sol', system: 'S', tools: [], history: COMPANIES.openai.begin('Hi') })
    assert.deepEqual([a.said, a.stop], ['Hello', 'end'])
    assert.deepEqual(calls.map((c) => [c.url, c.init.method, (c.init.headers as Record<string, string>).authorization, c.init.redirect]), [['https://api.openai.com/v1/models/gpt-6.2-sol', 'GET', `Bearer ${GPT_KEY}`, 'error'], ['https://api.openai.com/v1/responses', 'POST', `Bearer ${GPT_KEY}`, 'error']])
    assert.deepEqual(JSON.parse(String(calls[1].init.body)).input, [{ role: 'user', content: 'Hi' }])
    answer = () => Response.json({ error: { code: 'insufficient_quota', message: 'You said: secret words' } }, { status: 429 })
    const e = await COMPANIES.openai.turn(GPT_KEY, { model: 'gpt-6.2-sol', system: '', tools: [], history: [] }).catch((x: Error) => x) as Error
    assert.ok(!e.message.includes('secret')); assert.equal(COMPANIES.openai.trouble(e)?.kind, 'credit')
  } finally { globalThis.fetch = real }
})

/* ------------------------------------------------------------------ Google */
const G_KEY = `AQ.${'z'.repeat(40)}7777`
const answerG = (steps: Item[], more: object = {}) => ({ model: 'gemini-helium', status: steps.some((s) => s.type === 'function_call') ? 'requires_action' : 'completed', steps: [{ type: 'thought', signature: 'locked' }, ...steps], usage: { total_input_tokens: 10_000, total_cached_tokens: 4000, total_output_tokens: 1000, total_thought_tokens: 500, total_tool_use_tokens: 0 }, ...more })
const saysG = (t: string) => ({ type: 'model_output', content: [{ type: 'text', text: t }] }), callG = (n: number, name: string, args: unknown) => ({ type: 'function_call', id: `g${n}`, name, arguments: args })
let gTurns: ((p: GeminiParams) => unknown)[] = []

test('Gemini: the same tools and the same walls; every step goes back as it came; nothing is stored there; thinking is paid as writing', async () => {
  const seen: GeminiParams[] = []
  setGemini({ probe: async (key, model) => { assert.equal(model, 'gemini-helium'); if (key.includes('refused')) throw new GeminiError(400, 'api_key_invalid') }, turn: async (key, p) => { assert.equal(key, G_KEY); seen.push(structuredClone(p)); const t = gTurns.shift(); if (!t) throw new Error('nothing more was expected'); return t(p) as never } })
  assert.equal((await ask('PUT', `${M}/services/google`, me, { key: `AQ.refused-${'z'.repeat(40)}` })).body.field, 'key')
  const set = await ask('PUT', `${M}/services/google`, me, { key: G_KEY }); assert.equal(set.status, 200, JSON.stringify(set.body)); assert.match(set.body.items.find((x: { id: string }) => x.id === 'google').sends, /free tier/)
  assert.equal((await ask('PUT', `${M}/uses/agent`, me, { service: 'google' })).body.uses[0].model, 'gemini-helium')
  const b = await base(me, 'clay', 'artwork', 'a3'), edit = (museum: string) => ({ museum, why: 'Clearer', edits: [{ type: 'artwork', id: 'a3', path: 'title', value: 'Named by the third', base: b }] })
  const back = (p: GeminiParams) => (p.input as { type: string; call_id: string; name: string; is_error?: boolean }[]).filter((s) => s.type === 'function_result')
  gTurns = [
    () => answerG([callG(0, 'read_record', { museum: 'clay', type: 'artwork', id: 'a3' })]),
    () => answerG([saysG('Now I propose.'), callG(1, 'propose_changes', edit('stone')), callG(2, 'publish', { museum: 'clay' }), callG(3, 'propose_changes', edit('clay'))]),
    (p) => { assert.deepEqual(back(p).map((r) => [r.call_id, r.name, r.is_error ?? false]), [['g0', 'read_record', false], ['g1', 'propose_changes', true], ['g2', 'publish', true], ['g3', 'propose_changes', false]]); return answerG([saysG('I proposed a name.')]) },
  ]
  const j = await ended((await start('Name it')).body.id)
  assert.deepEqual([j.state, j.steps.at(-1).text], ['proposed', 'I proposed a name.'], JSON.stringify(j))
  assert.deepEqual((await ask('GET', `${M}/changes?job=${j.id}`, me)).body.items.map((x: { state: string; after: string }) => [x.state, x.after]), [['proposed', 'Named by the third']])
  for (const [i, p] of seen.entries()) { assert.deepEqual([p.store, p.model, p.service_tier], [false, 'gemini-helium', 'standard']); if (i) assert.deepEqual(p.input.slice(0, seen[i - 1].input.length), seen[i - 1].input, 'it only grows') }
  assert.ok(seen[1].input.some((x) => (x as Item).signature === 'locked'))
  const keep = Date.now() >= Date.parse('2027-01-12') ? 1.25 : 1, one = ((6000 * 1.5 * keep + 4000 * 0.075 + 1500 * 7.5) / 1e6) * 100
  assert.ok(Math.abs(j.cost - 3 * one) < 1e-9, `${j.cost} ${3 * one}`)
  assert.equal((await ask('GET', `${M}/spending`, me)).body.by.find((x: { service: string }) => x.service === 'google').calls, 3)
  assert.equal((await ask('GET', `${M}/key`, me)).body.company, null, 'the old address does not know it')
})

test('Gemini: a pause goes on where it was; what ends it is said in plain words; what goes over the line', async () => {
  gTurns = [() => answerG([callG(0, 'list_museums', {})]), () => { throw new GeminiError(503, 'service_unavailable') }]
  const { id } = (await start('Look')).body
  for (let i = 0; i < 100 && (gTurns.length || !(await db.one('SELECT 1 FROM sd_runs WHERE job = $1 AND lease IS NULL', [id]))); i++) await new Promise((ok) => setTimeout(ok, 50))
  assert.equal((await job(id)).state, 'running')
  gTurns = [(p) => { assert.equal(p.input.length, 4); return answerG([saysG('Nothing to do.')]) }]
  await ask('GET', '/cron', 'Bearer the-word'); assert.equal((await ended(id)).state, 'done')
  const cases: [() => unknown, RegExp][] = [
    [() => { throw new GeminiError(402, 'payment_required') }, /no credit left/], [() => { throw new GeminiError(401, 'authentication') }, /Google no longer accepts/], [() => { throw new GeminiError(404, 'model_not_found') }, /use the model/], [() => { throw new GeminiError(400, 'prohibited_content') }, /declined/],
    [() => { throw new GeminiError(400, 'invalid_request') }, /Google refused/], [() => answerG([], { status: 'failed', error: { code: 'safety' } }), /declined/], [() => answerG([callG(0, 'propose_changes', {})], { status: 'incomplete' }), /too long/],
  ]
  for (const [turn, words] of cases) { gTurns = [turn]; const j = await ended((await start('Look')).body.id); assert.equal(j.state, 'failed'); assert.match(j.steps.at(-1).text, words) }
  setGemini(); const real = globalThis.fetch, sent: { url: string; init: RequestInit }[] = []
  let answer = () => Response.json({ name: 'models/gemini-helium' })
  globalThis.fetch = async (url, init) => { sent.push({ url: String(url), init: init! }); return answer() }
  try {
    const G = COMPANIES.google; await G.probe(G_KEY, 'gemini-helium')
    answer = () => Response.json(answerG([saysG('Hello')])); assert.equal((await G.turn(G_KEY, { model: 'gemini-helium', system: 'S', tools: [], history: G.begin('Hi') })).said, 'Hello')
    assert.deepEqual(sent.map((c) => c.url), ['https://generativelanguage.googleapis.com/v1beta/models/gemini-helium', 'https://generativelanguage.googleapis.com/v1beta/interactions'])
    for (const c of sent) { assert.equal((c.init.headers as Record<string, string>)['x-goog-api-key'], G_KEY); assert.ok(!c.url.includes(G_KEY) && !String(c.init.body ?? '').includes(G_KEY)) }
    answer = () => Response.json({ error: { code: 400, message: 'secret words', status: 'INVALID_ARGUMENT', details: [{ reason: 'API_KEY_INVALID' }] } }, { status: 400 })
    const e = await G.probe(G_KEY, 'gemini-helium').catch((x: unknown) => x); assert.equal(G.trouble(e)?.kind, 'key'); assert.ok(!String(e).includes('secret'))
  } finally { globalThis.fetch = real }
})
