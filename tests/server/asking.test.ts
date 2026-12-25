/** Who may set the museum's own agent to work, what it can see, and who reads what it answers about all museums. With a stand-in for Anthropic; nothing here calls anybody. */
import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import type Anthropic from '@anthropic-ai/sdk'
import { setClaude } from '../../src/server/agent/companies'
import { callTool, listTools } from '../../src/server/agent/tools'
import { ROUTES } from '../../src/server/api/routes'
import { hashOf } from '../../src/server/auth/session'
import type { Db } from '../../src/server/db'
import { beginRoutines } from '../../src/server/museum/routines'
import { ask, OWNER, signIn } from './world'
import { fullWorld, grant } from './museums'

type Params = Anthropic.Beta.Messages.MessageCreateParamsNonStreaming
type Block = Record<string, unknown>
let db: Db, me: string, turns: ((p: Params) => unknown)[] = [], asked: Params[] = []
const M = '/museums/clay'
const message = (content: Block[], stop = 'end_turn') => ({ id: 'm', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content, stop_reason: stop, stop_sequence: null, usage: { input_tokens: 1000, output_tokens: 1000, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } })
const says = (text: string) => message([{ type: 'text', text }]), calls = (...c: [string, unknown][]) => message(c.map(([name, input], i) => ({ type: 'tool_use', id: `t${i}`, name, input })), 'tool_use')
const results = (p: Params) => (p.messages.at(-1)!.content as { is_error?: boolean; content: { text: string }[] }[]).map((r) => ({ bad: r.is_error === true, text: r.content.map((x) => x.text).join('\n') }))
const as: Record<string, string> = {}
before(async () => {
  db = await fullWorld(); me = await signIn(db, OWNER)
  process.env.SUTRADHAR_SEAL = 'a word that is long enough to lock with'; process.env.SUTRADHAR_RUPEES_PER_DOLLAR = '100'; process.env.CRON_SECRET = 'the-word'
  setClaude({ probe: async () => {}, turn: async (_key, p) => { asked.push(structuredClone(p)); const t = turns.shift(); if (!t) throw new Error('nothing more was expected'); return (await t(p)) as never } })
  assert.equal((await ask('PUT', `${M}/key`, me, { key: `sk-ant-${'k'.repeat(40)}wxyz`, limit: 5000 })).status, 200)
  for (const r of ['owner', 'editor', 'curator', 'translator', 'viewer']) { await grant(db, `${r}.clay@example.org`, 'clay', r); as[r] = await signIn(db, `${r}.clay@example.org`) }
})
after(async () => { setClaude(); await db.close() })
beforeEach(() => { turns = []; asked = [] })

const start = (who: string, more: object = {}, request = 'Look') => ask('POST', `${M}/jobs`, who, { request, own: true, ...more })
async function rest(id: string) {
  for (let i = 0; i < 300; i++) {
    const free = await db.one<{ lease: string | null; talk: { text: string }[] }>('SELECT lease, talk FROM sd_runs WHERE job = $1', [id]), j = (await db.one<{ state: string; steps: { text: string }[] }>('SELECT state, steps FROM sd_jobs WHERE id = $1', [id]))!
    if (!['waiting', 'running'].includes(j.state) && !free!.lease) return { ...j, talk: free!.talk }
    await new Promise((ok) => setTimeout(ok, 50))
  }
  throw new Error('it did not end')
}
const people = (who: string) => ask('GET', `${M}/agent/people`, who), tick = (address: string, limit: number | null, who = me) => ask('PUT', `${M}/agent/people`, who, { address, limit })
const T = 'translator.clay@example.org'

test('the museum’s own agent sees that museum alone, whoever asks, by no tool and no other name of a museum', async () => {
  turns = [
    () => calls(['list_museums', {}], ['read_record', { museum: 'stone', type: 'sculpture', id: 'a1' }], ['describe_museum', { museum: 'stone' }], ['search', { q: 'stone' }], ['copy_controls', { museum: 'clay', from: { museum: 'stone', at: 'museum' }, to: ['museum'], why: 'x' }], ['use_preset', { museum: 'clay', fromMuseum: 'stone', preset: 'x', why: 'x' }], ['what_was_done', { museum: 'stone' }], ['what_was_done', {}], ['who_am_i', {}]),
    (p) => {
      const r = results(p), names = listTools({ for: 'own' }).map((t) => t.name)
      for (const n of ['list_museums', 'read_record', 'describe_museum', 'search', 'copy_controls', 'use_preset', 'what_was_done']) assert.ok(names.includes(n), n)
      assert.equal(r[0].bad, false); assert.match(r[0].text, /"clay"/); assert.ok(!/"stone"/.test(r[0].text), r[0].text)
      for (const i of [1, 2, 4, 5, 6]) assert.equal(r[i].bad, true, `${i} ${r[i].text}`)
      assert.match(r[1].text, /that one alone/)
      for (const i of [3, 7, 8]) assert.ok(!/stone 1|"stone"/.test(r[i].text), `${i} ${r[i].text}`)
      return says('Only one is to be seen.')
    },
  ]
  await db.run("INSERT INTO sd_log (at, museum, by_email, action, kind, item, line) VALUES (now(), 'stone', 'x@example.org', 'task', 'task', 't', 'A line of stone 1')")
  const s = await start(me); assert.equal(s.status, 201, JSON.stringify(s.body))
  const j = await rest(s.body.id); assert.deepEqual([j.state, j.steps.at(-1)!.text], ['done', 'Only one is to be seen.'], JSON.stringify(j))
})

test('its token itself is as narrow, for every tool that looks', async () => {
  await db.run("INSERT INTO sd_tokens (id, person, email, client, app, hash, scopes, expires_at, limits) SELECT 'narrow', id, email, 'Sutradhar’s agent', 'own', $1, '[\"read\",\"propose\"]', now() + interval '1 hour', '{\"museums\":[\"clay\"],\"types\":null,\"langs\":null}' FROM users WHERE email = $2", [hashOf('n'.repeat(43)), OWNER])
  const own = await callTool('read_record', { museum: 'clay', type: 'artwork', id: 'a1' }, { origin: 'http://localhost', token: 'n'.repeat(43) }); assert.match(JSON.stringify(own), /clay 1/, 'the key itself is good')
  for (const t of listTools({ for: 'own' })) if ((t.inputSchema as { properties: object }).properties && 'museum' in (t.inputSchema as { properties: object }).properties) {
    const r = await callTool(t.name, { museum: 'stone', type: 'sculpture', id: 'a1', q: 'stone' }, { origin: 'http://localhost', token: 'n'.repeat(43) })
    assert.ok(r && 'content' in r); assert.ok(r.isError || !/stone 1/.test(JSON.stringify(r.content)), `${t.name} ${JSON.stringify(r.content).slice(0, 300)}`)
  }
})

const MARK = 'Marigold-of-Stone'
test('about all museums: only an owner of every museum asks, it only looks, and nobody else finds a word of it', async () => {
  for (const r of ['owner', 'editor', 'curator']) { const a = await start(as[r], { wide: true }); assert.equal(a.status, 403, r) }
  for (const more of [{ wide: true, own: false }, { wide: true, trial: true }]) assert.equal((await start(me, more)).status, 400)
  turns = [
    (p) => { assert.match(JSON.stringify(p.messages), /This is about all museums/); assert.ok(!p.tools!.some((t) => 'name' in t && t.name === 'propose_changes')); return calls(['read_record', { museum: 'stone', type: 'sculpture', id: 'a1' }], ['propose_changes', { museum: 'clay', why: 'x', edits: [] }], ['my_plan', { steps: [{ text: `Compare ${MARK}`, done: false }] }]) },
    (p) => { const r = results(p); assert.deepEqual(r.map((x) => x.bad), [false, true, false], JSON.stringify(r)); assert.match(r[0].text, /stone 1/); return says(`In the other museum it is called ${MARK}.`) },
  ]
  const s = await start(me, { wide: true, where: { room: 'x' } }, `Where is ${MARK}?`); assert.equal(s.status, 201, JSON.stringify(s.body)); assert.deepEqual([s.body.wide, s.body.museum], [true, 'clay'])
  const id = s.body.id as string, j = await rest(id); assert.equal(j.state, 'done', JSON.stringify(j))
  await db.run('INSERT INTO sd_says (job, museum, text) VALUES ($1, $2, $3)', [id, 'clay', MARK])
  // an owner of every museum: in the list, by itself, and goes on
  const mine = (await ask('GET', `${M}/jobs`, me)).body; assert.ok(mine.items.some((x: { id: string; wide?: boolean }) => x.id === id && x.wide)); assert.match(JSON.stringify((await ask('GET', `${M}/jobs/${id}`, me)).body.talk), new RegExp(MARK))
  assert.ok(!(await ask('GET', '/museums/stone/jobs', me)).body.items.some((x: { id: string }) => x.id === id), 'it stands where it was asked')
  turns = [() => says(`More of ${MARK}`)]; assert.equal((await ask('POST', `${M}/jobs/${id}/say`, me, { text: `And ${MARK}?` })).status, 200); await rest(id)
  assert.ok(!(await ask('GET', `${M}/jobs`, as.owner)).body.items.some((x: { id: string }) => x.id === id))
  // everybody else, at every address that is read, and a program of the owner's
  const programs = 'p'.repeat(43)
  await db.run("INSERT INTO sd_tokens (id, person, email, client, hash, scopes, expires_at) SELECT 'program', id, email, 'A program', $1, '[\"read\",\"propose\"]', now() + interval '1 hour' FROM users WHERE email = $2", [hashOf(programs), OWNER])
  let looked = 0
  for (const r of ROUTES) if (r.method === 'GET' && (r.path.startsWith('/museums') || ['/log', '/search', '/me', '/me/named'].includes(r.path))) for (const who of ['owner', 'editor', 'curator', 'translator', 'viewer']) {
    const a = await ask('GET', `${r.path.replace(':m', 'clay').replace(/:id\b/, id).replace(/:\w+/g, 'artwork')}${r.path === '/search' ? '?q=Marigold' : r.path === '/log' ? '?museum=clay' : ''}`, as[who])
    looked++; assert.ok(!JSON.stringify(a.body ?? null).includes(MARK), `${who} ${r.path}`)
    if (r.path === '/museums/:m/jobs/:id') assert.equal(a.status, 404)
  }
  assert.ok(looked > 200, String(looked))
  for (const who of ['owner', 'editor', 'curator', 'translator']) { for (const [m, p, b] of [['PATCH', '', { state: 'stopped' }], ['POST', '/say', { text: 'x' }], ['POST', '/undo', {}]] as const) assert.equal((await ask(m, `${M}/jobs/${id}${p}`, as[who], b)).status, 404, `${who} ${m} ${p}`) }
  assert.match(JSON.stringify(await callTool('list_jobs', { museum: 'clay' }, { origin: 'http://localhost', token: programs })), /"items"/)
  for (const t of listTools()) if (t.annotations.readOnlyHint) { const r = await callTool(t.name, { museum: 'clay', q: 'Marigold', job: id, id, type: 'job' }, { origin: 'http://localhost', token: programs }).catch(() => null); assert.ok(!JSON.stringify(r).includes(MARK) || t.name === 'search' && !JSON.stringify(r).includes(`${MARK}.`), `${t.name} ${JSON.stringify(r).slice(0, 400)}`) }
  // what the letters, the events and the log are made of
  assert.ok(!JSON.stringify(await db.query('SELECT line FROM sd_log')).includes(MARK))
  assert.ok((await db.query<{ line: string }>("SELECT line FROM sd_log WHERE museum = 'clay'")).some((x) => x.line === 'Asked the museum’s own agent about all museums'))
  const spent = (await ask('GET', `${M}/spending`, me)).body; assert.ok(!JSON.stringify(spent).includes(MARK)); assert.ok(spent.jobs.some((x: { job: string; title: string }) => x.job === id && x.title === 'Asked about all museums'))
  // no owner of all any more: it goes no further
  await grant(db, 'all@example.org', '*', 'owner'); const all = await signIn(db, 'all@example.org')
  turns = [async () => { await db.run("DELETE FROM sd_grants WHERE pattern = 'all@example.org'"); await grant(db, 'all@example.org', 'clay', 'owner'); return calls(['list_museums', {}]) }]
  const k = await start(all, { wide: true }), e = await rest(k.body.id); assert.equal(e.state, 'stopped'); assert.match(e.steps.at(-1)!.text, /no owner of every museum/)
})

test('owners, editors and curators ask without a tick; a translator only with one, by name; a viewer never', async () => {
  for (const r of ['owner', 'editor', 'curator']) { turns = [() => says('Yes.')]; const a = await start(as[r]); assert.equal(a.status, 201, r); await rest(a.body.id); assert.deepEqual((await people(as[r])).body.you, { may: true, why: null, limit: null, spent: null, all: false }) }
  const no = await start(as.translator); assert.deepEqual([no.status, no.body.error], [403, 'not_allowed']); assert.match(no.body.message, /only when an owner has allowed it by name/)
  assert.equal((await start(as.viewer)).status, 403)
  assert.deepEqual([(await people(as.translator)).body.you.may, (await people(as.viewer)).body.you.may, (await people(as.translator)).body.people], [false, false, []])
  // an agent of their own is asked as before
  assert.equal((await ask('POST', `${M}/jobs`, as.translator, { request: 'x' })).status, 201)
  // only an owner ticks, only a translator of this museum, and not without a limit
  for (const r of ['editor', 'curator', 'translator', 'viewer']) assert.equal((await tick(T, 10, as[r])).status, 403, r)
  for (const [a, l] of [['editor.clay@example.org', 10], ['nobody@example.org', 10]] as const) assert.equal((await tick(a, l)).status, 404, a)
  for (const l of [0, -1, 1e9, 'x', undefined]) assert.equal((await tick(T, l as number)).status, 400, String(l))
  const on = await tick('Translator.Clay@Example.org', 3, as.owner); assert.deepEqual([on.status, on.body.people.map((x: { address: string; limit: number; spent: number }) => [x.address, x.limit, x.spent])], [200, [[T, 3, 0]]], JSON.stringify(on.body))
  assert.equal((await ask('GET', '/museums/stone/agent/people', me)).body.people.length, 0, 'in this museum alone')
})

test('a translator’s own limit counts what is done for them, whoever began it, and a tick taken away holds at once', async () => {
  // a turn costs ₹2.40: the second reaches ₹3
  turns = [() => calls(['list_museums', {}]), () => calls(['list_museums', {}]), () => says('Never said.')]
  const a = await start(as.translator); assert.equal(a.status, 201, JSON.stringify(a.body))
  const j = await rest(a.body.id); assert.equal(j.state, 'stopped'); assert.match(j.steps.at(-1)!.text, /₹3 a month that an owner allows this person/); assert.equal(turns.length, 1)
  const you = (await people(as.translator)).body.you; assert.equal(you.may, false); assert.ok(Math.abs(you.spent - 4.8) < 1e-9, JSON.stringify(you))
  assert.deepEqual([(await start(as.translator)).status, (await ask('POST', `${M}/jobs/${a.body.id}/say`, as.translator, { text: 'Go on' })).status, (await ask('PATCH', `${M}/jobs/${a.body.id}`, as.translator, { state: 'waiting' })).status], [409, 409, 409])
  // a job of somebody else, gone on with: it is theirs from then on
  turns = [() => says('For the owner.')]; const o = (await start(me)).body.id as string; await rest(o); await tick(T, 7)
  turns = [() => says('For the translator.')]; assert.equal((await ask('POST', `${M}/jobs/${o}/say`, as.translator, { text: 'More', limit: 1000 })).status, 200); await rest(o)
  assert.ok(Math.abs((await people(me)).body.people[0].spent - 7.2) < 1e-9); assert.equal((await start(as.translator)).status, 409)
  await tick(T, 100)
  turns = [async () => { assert.equal((await tick(T, null)).status, 200); return calls(['list_museums', {}]) }]
  const b = await rest((await start(as.translator)).body.id); assert.equal(b.state, 'stopped'); assert.match(b.steps.at(-1)!.text, /only when an owner has allowed it/)
})

test('with the role goes the tick: whoever comes back begins without', async () => {
  const role = (to: string | null) => ask('PATCH', '/people', me, { pattern: T, museum: 'clay', role: to })
  for (const away of [async () => { assert.equal((await role(null)).status, 200) }, async () => { assert.equal((await role('viewer')).status, 200) }, async () => { assert.equal((await ask('DELETE', `/people/person?pattern=${encodeURIComponent(T)}`, me)).status, 200) }]) {
    assert.equal((await tick(T, 100)).status, 200); await away()
    assert.equal((await ask('POST', '/people', me, { pattern: T, museum: 'clay', role: 'translator' })).status < 300 || (await role('translator')).status === 200, true)
    assert.deepEqual((await people(me)).body.people.map((x: { limit: number | null }) => x.limit), [null]); assert.equal((await db.query('SELECT 1 FROM sd_agent_people')).length, 0)
  }
})

test('a planned job of somebody who became a translator does not begin', async () => {
  await db.run("INSERT INTO sd_routines (id, museum, name, request, begins, cost_limit, is_on, person, by_email, next, upto, at) SELECT 'r1', 'clay', 'Every day', 'Look', '{\"every\":\"day\",\"at\":\"09:00\"}', 5, true, id, email, now() - interval '1 minute', now(), now() FROM users WHERE email = $1", [T])
  assert.equal(await beginRoutines(db), 0); assert.ok((await db.one<{ failed: string }>("SELECT failed FROM sd_routines WHERE id = 'r1'"))!.failed)
})
