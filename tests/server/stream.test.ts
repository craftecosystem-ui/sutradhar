/** Answers that come piece by piece: seen while they come, stopped in the middle, broken off. The net is played at its lowest: bytes, cut anywhere. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { COMPANIES, setClaude, setGemini, setGpt, type AgentService, type Answer } from '../../src/server/agent/companies'
import { setBeat } from '../../src/server/agent/own'
import { Broken, events } from '../../src/server/agent/stream'
import type { Db } from '../../src/server/db'
import { doWhatIsDue } from '../../src/server/museum/clock'
import type { JobAnswer } from '../../src/shared/types'
import { ask, OWNER, signIn } from './world'
import { fullWorld } from './museums'

type E = Record<string, unknown>
const real = globalThis.fetch, HINDI = 'नमस्ते, यह मिट्टी का घड़ा है।'
let sent: { url: string; body: E; signal: AbortSignal }[] = [], net: (body: E, signal: AbortSignal) => Response
globalThis.fetch = async (url, init) => { const s = (init!.signal ?? new AbortController().signal) as AbortSignal, body = JSON.parse(String(init!.body ?? '{}')) as E; sent.push({ url: String(url), body, signal: s }); return net(body, s) }
/** `size` bytes at a time; then it ends, breaks, or stays silent until somebody hangs up. */
function stream(list: E[], o: { size?: number; nl?: string; then?: 'end' | 'break' | 'wait'; signal?: AbortSignal } = {}): Response {
  const nl = o.nl ?? '\n', all = new TextEncoder().encode(list.map((e) => `event: ${String(e.type ?? e.event_type)}${nl}data: ${JSON.stringify(e)}${nl}${nl}`).join('')), size = o.size ?? 7
  let i = 0
  return new Response(new ReadableStream({
    start(c) { o.signal?.addEventListener('abort', () => { try { c.error(o.signal!.reason) } catch { /* it has ended */ } }) },
    async pull(c) { if (i < all.length) { c.enqueue(all.slice(i, i + size)); i += size } else if (o.then === 'break') c.error(new Error('ECONNRESET')); else if (o.then === 'wait') await new Promise(() => {}); else c.close() },
  }), { headers: { 'content-type': 'text/event-stream' } })
}
let db: Db, me: string
before(async () => {
  db = await fullWorld(); me = await signIn(db, OWNER); setBeat(20)
  process.env.SUTRADHAR_SEAL = 'a word that is long enough to lock with'; process.env.SUTRADHAR_RUPEES_PER_DOLLAR = '100'
  setClaude({ probe: async () => {} }); setGpt(); setGemini()
})
after(async () => { globalThis.fetch = real; setBeat(); setClaude(); await db.close() })

/* ------------------------------------------------------------------ the three forms */
const ARGS = { museum: 'clay', q: 'घड़ा' }, cutArgs = [JSON.stringify(ARGS).slice(0, 12), JSON.stringify(ARGS).slice(12)], use = { input_tokens: 1000, output_tokens: 100, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 }
const claude = (...blocks: E[]) => [
  { type: 'message_start', message: { id: 'm', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content: [], stop_reason: null, stop_sequence: null, usage: { ...use, output_tokens: 1 } } }, { type: 'ping' } as E,
  ...blocks.flatMap((b, index): E[] => b.type === 'text'
    ? [{ type: 'content_block_start', index, content_block: { type: 'text', text: '' } }, ...[(b.text as string).slice(0, 5), (b.text as string).slice(5)].map((text) => ({ type: 'content_block_delta', index, delta: { type: 'text_delta', text } })), { type: 'content_block_stop', index }]
    : [{ type: 'content_block_start', index, content_block: { ...b, input: {} } }, ...[JSON.stringify(b.input).slice(0, 9), JSON.stringify(b.input).slice(9)].map((partial_json) => ({ type: 'content_block_delta', index, delta: { type: 'input_json_delta', partial_json } })), { type: 'content_block_stop', index }]),
]
const claudeEnd = (stop_reason: string): E[] => [{ type: 'message_delta', delta: { stop_reason, stop_sequence: null }, usage: { output_tokens: 100 } }, { type: 'message_stop' }]
const text = (t: string) => ({ type: 'text', text: t }), tool = (name: string, input: unknown, id = 't1') => ({ type: 'tool_use', id, name, input })

const gptWhole = { model: 'gpt-6.2-sol', status: 'completed', output: [{ type: 'reasoning', id: 'r', encrypted_content: 'locked' }, { type: 'message', role: 'assistant', content: [{ type: 'output_text', text: HINDI }] }, { type: 'function_call', call_id: 'c1', name: 'search', arguments: JSON.stringify(ARGS) }], usage: { input_tokens: 1000, output_tokens: 100, input_tokens_details: { cached_tokens: 0 } } }
const gptPieces: E[] = [{ type: 'response.created', response: { ...gptWhole, status: 'in_progress', output: [] } }, ...[HINDI.slice(0, 4), HINDI.slice(4)].map((delta) => ({ type: 'response.output_text.delta', output_index: 1, content_index: 0, delta })), ...cutArgs.map((delta) => ({ type: 'response.function_call_arguments.delta', output_index: 2, delta }))]
// as on Google's page on streaming: the end has the cost and no steps
const gSteps = [{ type: 'thought', signature: 'locked', summary: [{ type: 'text', text: 'I look.' }] }, { type: 'model_output', content: [{ type: 'text', text: HINDI }] }, { type: 'function_call', id: 'g1', name: 'search', arguments: ARGS }, { type: 'function_call', id: 'g2', name: 'my_plan', arguments: {} }]
const gUsage = { total_input_tokens: 1000, total_output_tokens: 60, total_thought_tokens: 40, total_cached_tokens: 0, total_tool_use_tokens: 0 }
const g = (event_type: string, more: E) => ({ ...more, event_type }), delta = (index: number, d: E) => g('step.delta', { index, delta: d })
const gPieces: E[] = [
  g('interaction.created', { interaction: { id: 'v1', status: 'in_progress', model: 'gemini-helium' } }), g('interaction.status_update', { interaction_id: 'v1', status: 'in_progress' }),
  g('step.start', { index: 0, step: { type: 'thought' } }), delta(0, { type: 'thought_summary', content: { type: 'text', text: 'I look.' } }), delta(0, { type: 'thought_signature', signature: 'locked' }), g('step.stop', { index: 0 }),
  g('step.start', { index: 1, step: { type: 'model_output' } }), delta(1, { type: 'text', text: HINDI.slice(0, 4) }), delta(1, { type: 'text', text: HINDI.slice(4) }), g('step.stop', { index: 1 }),
  g('step.start', { index: 2, step: { type: 'function_call', id: 'g1', name: 'search', arguments: {} } }), ...cutArgs.map((a) => delta(2, { type: 'arguments_delta', arguments: a })), g('step.stop', { index: 2 }),
  g('step.start', { index: 3, step: { type: 'function_call', id: 'g2', name: 'my_plan', arguments: {} } }), g('step.stop', { index: 3 }),
]
const cases: { s: AgentService; model: string; whole: E; pieces: E[]; end: E[] }[] = [
  { s: 'openai', model: 'gpt-6.2-sol', whole: gptWhole, pieces: gptPieces, end: [{ type: 'response.completed', response: gptWhole }] },
  { s: 'google', model: 'gemini-helium', whole: { model: 'gemini-helium', status: 'requires_action', steps: gSteps, usage: gUsage }, pieces: gPieces, end: [g('interaction.completed', { interaction: { id: 'v1', model: 'gemini-helium', status: 'requires_action', usage: gUsage } })] },
]
const turn = (s: AgentService, model: string, said?: string[], signal = new AbortController().signal) => COMPANIES[s].turn('key', { model, system: 'S', tools: [], history: COMPANIES[s].begin('Hello'), ...(said ? { live: { say: (t: string) => said.push(t), signal } } : {}) })

test('events are read whole wherever the net cuts them, also in the middle of a letter and with other line ends', async () => {
  for (const nl of ['\n', '\r\n', '\r']) for (const size of [1, 2, 3, 5, 1000]) { const got: string[] = []; for await (const e of events(stream([{ type: 'a', t: HINDI }, { type: 'b' }], { nl, size }).body as never)) got.push(e); assert.deepEqual(got.map((x) => JSON.parse(x)), [{ type: 'a', t: HINDI }, { type: 'b' }], `${JSON.stringify(nl)} ${size}`) }
})

test('what comes in pieces is in the end exactly what would have come whole, and costs the same', async () => {
  for (const c of cases) for (const size of [1, 64]) {
    net = (b) => (b.stream ? stream([...c.pieces, ...c.end], { size }) : Response.json(c.whole)); sent = []
    const said: string[] = [], whole = await turn(c.s, c.model), live: Answer = await turn(c.s, c.model, said)
    assert.deepEqual(live, whole, c.s); assert.deepEqual([said[0], said.at(-1), live.said, live.stop], [HINDI.slice(0, 4), HINDI, HINDI, 'tools']); assert.deepEqual([sent[0].body.stream, sent[1].body.stream], [undefined, true]); assert.equal(sent[0].url, sent[1].url)
  }
  const said: string[] = []; net = () => stream([...claude(text(HINDI), tool('search', ARGS)), ...claudeEnd('tool_use')]); const a = await turn('anthropic', 'claude-opus-5-6', said)
  assert.deepEqual([a.said, a.stop, said.at(-1), a.tokens.in, a.tokens.out], [HINDI, 'tools', HINDI, 1000, 100]); assert.deepEqual((a.entries[0] as { content: E[] }).content.map((x) => [x.type, x.input]), [['text', undefined], ['tool_use', ARGS]])
})

test('without its end there is no answer, however much had come; it is counted, and a refusal stays a refusal', async () => {
  const all = [...cases, { s: 'anthropic' as const, model: 'claude-opus-5-6', pieces: claude(text(HINDI), tool('search', ARGS)), end: [] as E[] }]
  for (const c of all) for (const then of ['end', 'break'] as const) {
    net = () => stream(c.pieces, { then }); const e = await turn(c.s, c.model, []).then(() => null, (x: unknown) => x)
    assert.ok(e instanceof Broken, `${c.s} ${then}: ${String(e)}`); assert.ok(e.rupees > 0); assert.ok(e.tokens.in > 0 && e.tokens.out > 20); if (c.s === 'anthropic') assert.equal(e.tokens.in, 1000)
  }
  net = () => stream([...gptPieces, { type: 'error', code: 'server_error', message: 'secret words' }]); let e = (await turn('openai', 'gpt-6.2-sol', []).catch((x: unknown) => x)) as Broken; assert.equal(COMPANIES.openai.trouble(e.why)?.kind, 'later'); assert.ok(!String((e.why as Error).message).includes('secret'))
  net = () => stream([...gPieces.slice(0, 3), g('error', { error: { code: 'safety', message: 'secret words' } })]); e = (await turn('google', 'gemini-helium', []).catch((x: unknown) => x)) as Broken; assert.equal(COMPANIES.google.trouble(e.why)?.kind, 'refused')
  // a kind of piece we do not know is not guessed at
  net = () => stream([...gPieces.slice(0, 3), delta(0, { type: 'something_new', x: 1 }), ...cases[1].end]); assert.ok((await turn('google', 'gemini-helium', []).catch((x: unknown) => x)) instanceof Broken)
  // an answer that never began costs nothing
  net = () => Response.json({ error: { code: 'rate_limit_exceeded' } }, { status: 429 }); for (const [s, m] of [['openai', 'gpt-6.2-sol'], ['google', 'gemini-helium']] as const) { const x = await turn(s, m, []).catch((y: unknown) => y); assert.ok(!(x instanceof Broken)); assert.equal(COMPANIES[s].trouble(x)?.kind, 'later') }
})

/* ------------------------------------------------------------------ in the museum's own agent */
const M = '/museums/clay', get = async (id: string) => (await ask<JobAnswer>('GET', `${M}/jobs/${id}`, me)).body
const until = async <T>(what: () => Promise<T | false | null | undefined>, why: string): Promise<T> => { for (let i = 0; i < 400; i++) { const x = await what(); if (x) return x; await new Promise((ok) => setTimeout(ok, 20)) } throw new Error(`never: ${why}`) }
const free = (id: string) => until(async () => (await db.one<{ lease: string | null }>('SELECT lease FROM sd_runs WHERE job = $1', [id]))!.lease === null, 'free')
const start = async (request: string) => { const r = await ask('POST', `${M}/jobs`, me, { request, own: true }); assert.equal(r.status, 201, JSON.stringify(r.body)); return r.body.id as string }
const paid = async (id: string) => (await db.query<{ rupees: number }>('SELECT rupees FROM sd_spend WHERE job = $1 ORDER BY at', [id])).map((x) => Number(x.rupees))

test('one sees it come; a pause ends it in the middle; it is counted, nothing is lost, and it goes on', async () => {
  assert.equal((await ask('PUT', `${M}/key`, me, { key: `sk-ant-${'k'.repeat(40)}wxyz`, limit: 5000 })).status, 200)
  sent = []; net = (_b, signal) => stream(claude(text('The first pot was made')), { then: 'wait', signal, size: 50 }); const id = await start('Tell me')
  const j = await until(async () => { const x = await get(id); return x.writing ? x : null }, 'its words'); assert.equal(j.writing, 'The first pot was made'); assert.equal(j.talk.length, 1, 'not said yet')
  assert.equal((await ask('PATCH', `${M}/jobs/${id}`, me, { state: 'paused' })).status, 200); await free(id); assert.equal(sent[0].signal.aborted, true)
  const p = await get(id); assert.deepEqual([p.state, p.writing, p.talk.length], ['paused', null, 1]); assert.ok(!p.steps.some((s) => s.text.startsWith('No answer'))); assert.equal((await db.query('SELECT 1 FROM sd_says')).length, 0)
  const cost = await paid(id); assert.equal(cost.length, 1); assert.ok(cost[0] > 0); assert.ok(Math.abs(p.cost! - cost[0]) < 1e-9); assert.equal((await db.one<{ tries: number }>('SELECT tries FROM sd_runs WHERE job = $1', [id]))!.tries, 0)
  net = () => stream([...claude(text('Here it is.')), ...claudeEnd('end_turn')]); assert.equal((await ask('PATCH', `${M}/jobs/${id}`, me, { state: 'waiting' })).status, 200)
  await until(async () => (await get(id)).state === 'done', 'the end'); const d = await get(id); assert.deepEqual(d.talk.map((s) => s.text), ['Tell me', 'Here it is.']); assert.equal(d.writing, null); assert.deepEqual(sent[1].body.messages, sent[0].body.messages, 'asked from the same place'); assert.equal((await paid(id)).length, 2)
})

test('“stop all agents” ends it in the middle too, and it goes on when they may again', async () => {
  sent = []; net = (_b, signal) => stream(claude(text('I am at it')), { then: 'wait', signal, size: 50 }); const id = await start('Something'); await until(async () => (await get(id)).writing, 'its words')
  await ask('PUT', `${M}/stop`, me, { on: true }); await free(id); assert.equal(sent[0].signal.aborted, true); assert.equal((await get(id)).state, 'running'); assert.equal((await get(id)).writing, null)
  net = () => stream([...claude(text('Done.')), ...claudeEnd('end_turn')]); await ask('PUT', `${M}/stop`, me, { on: false }); await doWhatIsDue(db); await until(async () => (await get(id)).state === 'done', 'the end')
})

test('a line that breaks after a whole order: the order is not carried out, it is paid, and asked again', async () => {
  const order = tool('my_plan', { steps: [{ text: 'Never', done: false }] }); sent = []; net = () => stream(claude(text('I plan'), order), { then: 'break', size: 50 }); const id = await start('Plan it'); await until(async () => (await paid(id)).length, 'the first bill'); await free(id)
  const j = await get(id); assert.deepEqual([j.state, j.plan, j.writing], ['running', [], null]); assert.equal(j.steps.at(-1)!.text, 'No answer just now. It goes on in a few minutes.'); assert.equal((await paid(id)).length, 1); assert.ok(j.cost! > 0)
  let n = 0; net = () => (n++ ? stream([...claude(text('Planned.')), ...claudeEnd('end_turn')]) : stream([...claude(order), ...claudeEnd('tool_use')])); await doWhatIsDue(db); await until(async () => (await get(id)).state === 'done', 'the end')
  const d = await get(id); assert.deepEqual(d.plan, [{ text: 'Never', done: false }]); assert.deepEqual(sent[1].body.messages, sent[0].body.messages); assert.equal((await paid(id)).length, 3)
})
