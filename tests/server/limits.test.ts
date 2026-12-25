/** What the museum's own agent is kept to in a day: money, acts, kinds, languages, areas. With a stand-in for Anthropic. */
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { after, before, beforeEach, test } from 'node:test'
import type { AgentLimits } from '../../src/shared/types'
import type { Db } from '../../src/server/db'
import { setClaude } from '../../src/server/agent/companies'
import { hashOf } from '../../src/server/auth/session'
import { mayEdit } from '../../src/server/museum/changes'
import { findMuseum } from '../../src/server/museum/registry'
import { ask, OWNER, signIn } from './world'
import { base, grant, HOME, realWorld } from './museums'

let db: Db, me: string, own: string, other: string, turns: (() => unknown)[] = [], asked = 0
const M = '/museums/clay', L = `${M}/agent/limits`, A = 'clay-c-01'
const says = (text: string, content: object[] = [{ type: 'text', text }], stop = 'end_turn') => ({ id: 'm', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content, stop_reason: stop, usage: { input_tokens: 1000, output_tokens: 1000 } })
async function tokenFor(app: string) {
  const t = randomBytes(32).toString('base64url')
  await db.run(`INSERT INTO sd_tokens (id, person, email, client, app, hash, scopes, expires_at) SELECT $1, id, email, 'Sutradhar’s agent', $4, $2, '["read","propose"]', now() + interval '1 hour' FROM users WHERE email = $3`, [randomUUID(), hashOf(t), OWNER, app]); return t
}
before(async () => {
  db = await realWorld(); me = await signIn(db, OWNER); own = await tokenFor('own'); other = await tokenFor('some-program')
  process.env.SUTRADHAR_SEAL = 'a word that is long enough to lock with'; process.env.SUTRADHAR_RUPEES_PER_DOLLAR = '100'
  setClaude({ probe: async () => {}, turn: async () => { asked++; const t = turns.shift(); if (!t) throw new Error('nothing more was expected'); return t() as never } })
  assert.equal((await ask('PUT', `${M}/key`, me, { key: `sk-ant-${'k'.repeat(40)}wxyz`, limit: 5000 })).status, 200)
})
after(async () => { setClaude(); await db.close() })
beforeEach(() => { turns = []; asked = 0 })
const as = (t: string, method: string, path: string, body?: unknown) => ask(method, path, null, body, { authorization: `Bearer ${t}` })
const set = async (b: object): Promise<AgentLimits> => { const r = await ask<AgentLimits>('PUT', L, me, b); assert.equal(r.status, 200, JSON.stringify(r.body)); return r.body }
const today = async () => (await ask<AgentLimits>('GET', L, me)).body.today
const edits = async (n: number, path = 'title', type = 'artworks') => { const b = await base(me, 'clay', type, A); return { edits: Array.from({ length: n }, (_, i) => ({ type, id: A, exhibition: HOME.clay, path, value: `No. ${i} ${Math.random()}`, base: b })) } }
const rest = async (id: string) => { for (let i = 0; i < 300; i++) { const j = (await ask('GET', `${M}/jobs/${id}`, me)).body, r = await db.one<{ lease: string | null }>('SELECT lease FROM sd_runs WHERE job = $1', [id]); if (!['waiting', 'running'].includes(j.state) && !r!.lease) return j; await new Promise((ok) => setTimeout(ok, 40)) } throw new Error('it did not end') }

test('an owner sets them, nobody else and no agent, its own least of all; what cannot be is refused', async () => {
  const n = (await ask<AgentLimits>('GET', L, me)).body; assert.deepEqual([n.money, n.acts, n.types, n.langs, n.areas, n.by, n.today.acts], [null, null, null, null, null, null, 0])
  await grant(db, 'editor@example.org', 'clay', 'editor'); const editor = await signIn(db, 'editor@example.org'); assert.equal((await ask('PUT', L, editor, { acts: 5 })).status, 403); assert.equal((await ask('GET', L, editor)).status, 200)
  for (const t of [own, other]) { assert.equal((await as(t, 'PUT', L, { acts: 1000 })).body.error, 'person_only'); assert.equal((await as(t, 'GET', L)).status, 403) }
  for (const [b, field] of [[{ money: 0 }, 'money'], [{ acts: 1.5 }, 'acts'], [{ types: ['x'] }, 'types'], [{ types: [] }, 'types'], [{ langs: ['xx'] }, 'langs'], [{ areas: ['everything'] }, 'areas'], [{ more: 1 }, 'more']] as const) assert.equal((await ask('PUT', L, me, b)).body.field, field)
  const s = await set({ money: 20, acts: 5 }); assert.deepEqual([s.money, s.acts, s.by], [20, 5, OWNER]); assert.equal((await set({ acts: 5 })).money, null, 'what is left out is no limit')
})

test('acts of a day: all or none, a refused one is not counted, points count too, and other programs are not under it', async () => {
  await set({ acts: 4 }); const was = (await today()).acts
  assert.equal((await as(own, 'POST', `${M}/changes`, await edits(3))).status, 200); assert.equal((await today()).acts, was + 3)
  const bad = await edits(1); bad.edits[0].base = 'old~0'; assert.equal((await as(own, 'POST', `${M}/changes`, bad)).status, 409); assert.equal((await as(own, 'POST', `${M}/changes`, { ...(await edits(1)), dryRun: true })).status, 200); assert.equal((await today()).acts, was + 3)
  const rows = async () => (await db.one<{ n: number }>('SELECT count(*) AS n FROM sd_changes'))!.n, had = await rows(), no = await as(own, 'POST', `${M}/changes`, await edits(2)); assert.deepEqual([no.status, no.body.error], [409, 'day_full']); assert.match(no.body.message, /4 acts in a day; 3 are done/); assert.equal(await rows(), had)
  assert.equal((await as(own, 'POST', `${M}/points`, { room: '', words: 'Dark' })).status, 201); assert.equal((await as(own, 'POST', `${M}/points`, { room: '', words: 'Dark' })).body.error, 'day_full')
  // a program that has taken its name is another program
  assert.equal((await as(other, 'POST', `${M}/changes`, await edits(2))).status, 200); assert.equal((await today()).acts, 4)
  // two at once cannot both take the last one
  await set({ acts: 5 }); const e = await Promise.all([edits(1), edits(1)]), two = await Promise.all(e.map((x) => as(own, 'POST', `${M}/changes`, x))); assert.deepEqual(two.map((r) => r.status).sort(), [200, 409])
  await db.run("UPDATE sd_acts SET day = '2026-01-01'"); assert.equal((await today()).acts, 0); assert.equal((await as(own, 'POST', `${M}/changes`, await edits(1))).status, 200, 'another day')
})

test('the day’s money: the job is paused, no other begins, and it goes on where it was when there is more', async () => {
  await set({ money: 2 }); let n = 0
  turns = [() => says('', [{ type: 'tool_use', id: 't', name: 'who_am_i', input: {} }], 'tool_use'), () => { n++; return says('Done.') }]
  const id = (await ask('POST', `${M}/jobs`, me, { request: 'Look', own: true })).body.id, j = await rest(id)
  assert.equal(j.state, 'paused', JSON.stringify(j.steps)); assert.match(j.pausedBy, /₹2 .*in a day are used up/); assert.deepEqual([asked, n], [1, 0]); assert.ok((await today()).money >= 2.4)
  const no = await ask('POST', `${M}/jobs`, me, { request: 'Another', own: true }); assert.deepEqual([no.status, no.body.error], [409, 'no_money']); assert.equal((await ask('PATCH', `${M}/jobs/${id}`, me, { state: 'waiting' })).status, 409)
  await set({ money: 100 }); assert.equal((await ask('PATCH', `${M}/jobs/${id}`, me, { state: 'waiting' })).status, 200); assert.equal((await rest(id)).state, 'done'); assert.equal(asked, 2, 'the first turn is not asked again')
  // the money of yesterday, by India's clock, is not today's
  await db.run("UPDATE sd_spend SET at = (date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata') - interval '1 minute'"); assert.equal((await today()).money, 0)
})

test('kinds, languages and areas, set while a job is at work, hold at once', async () => {
  await set({}); const b = await base(me, 'clay', 'artworks', A), propose = (path: string, value: string) => says('', [{ type: 'tool_use', id: randomUUID(), name: 'propose_changes', input: { museum: 'clay', why: 'x', edits: [{ type: 'artworks', id: A, exhibition: HOME.clay, path, value, base: b }] } }], 'tool_use')
  const mine = async (id: string) => (await ask('GET', `${M}/changes?job=${id}`, me)).body.items.map((x: { path: string }) => x.path)
  turns = [() => propose('title', 'First'), async () => { await set({ langs: ['hi'] }); return propose('title', 'Second') }, () => propose('i18n.hi.title', 'तीसरा'), () => propose('title', 'Fourth'), async () => { await set({ types: ['makers'] }); return says('Looked.') }]
  const id = (await ask('POST', `${M}/jobs`, me, { request: 'Names', own: true })).body.id; await rest(id)
  assert.deepEqual((await mine(id)).sort(), ['i18n.hi.title', 'title'], 'only the first, and the one in Hindi')
  // by areas of the ledger: a line by itself, and one that lies in a record
  const lines = (await ask('GET', `${M}/controls`, me)).body.items as { id: string; area: string }[], sky = lines.find((l) => l.area === 'sky')!, sound = lines.find((l) => l.area === 'sound')!
  await set({ areas: ['sky'] }); await db.run(`UPDATE sd_tokens SET limits = '{"museums":null,"types":null,"langs":null,"areas":["sky"]}' WHERE hash = $1`, [hashOf(own)])
  const to = async (l: string) => (await as(own, 'POST', `${M}/changes`, { edits: [{ type: 'value', id: l, path: 'museum', value: 'x', base: 'new~0' }] })).body.message as string
  assert.match(await to(sound.id), /kept to other areas/); assert.doesNotMatch(await to(sky.id), /other areas/)
  // the records too: a work's title is a line of "works", and so is all of a new one
  const send = async (path = 'title') => as(own, 'POST', `${M}/changes`, await edits(1, path)), keep = (areas: string) => db.run(`UPDATE sd_tokens SET limits = '{"museums":null,"types":null,"langs":null,"areas":["${areas}"]}' WHERE hash = $1`, [hashOf(own)])
  for (const path of ['title', 'i18n.hi.title']) { const r = await send(path); assert.equal(r.status, 403, path); assert.match(r.body.message, /other areas than/) }
  const fresh = await as(own, 'POST', `${M}/changes`, { edits: [{ type: 'artworks', id: 'new-one', exhibition: HOME.clay, op: 'create', path: '', value: { title: 'New' }, base: 'new~0' }] }); assert.equal(fresh.status, 403, JSON.stringify(fresh.body)); assert.match(fresh.body.message, /other areas than/)
  await keep('works'); const r = await send(); assert.equal(r.status, 200, JSON.stringify(r.body))
  // the ledger lists every field of today's museums; one it did not list would be shut, unless its kind is chosen
  const clay = await findMuseum(db, 'clay'), kind = { ...clay.manifest!.types.find((t) => t.id === 'artworks')!, id: 'unlisted' }, may = (types: string[] | null) => () => mayEdit({ museum: clay, access: { role: 'owner', from: [], rights: ['read', 'works', 'words'] }, who: { agent: { limits: { museums: null, types, langs: null, areas: ['works'] } } } } as never, kind, 'title', 'set')
  assert.throws(may(null), /in none of them/); assert.doesNotThrow(may(['unlisted']))
})
