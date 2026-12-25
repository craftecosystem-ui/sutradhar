/** Do the links still lead somewhere: which are called, how, and what is said of each. Nobody on the net is called here. */
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { request } from 'node:https'
import { after, before, beforeEach, test } from 'node:test'
import type { LinkCheck, Routine } from '../../src/shared/types'
import type { Db } from '../../src/server/db'
import { isInside } from '../../src/server/agent/clients'
import { hashOf } from '../../src/server/auth/session'
import { addressesIn, askOnce, goOnWithLinks, look, pacer, setCaller, unfit, type Said } from '../../src/server/museum/links'
import { setNames } from '../../src/server/museum/outside'
import { beginRoutines } from '../../src/server/museum/routines'
import { ask, OWNER, signIn } from './world'
import { base, change, fullWorld, grant, photograph, publish } from './museums'

let db: Db, me: string, token: string, calls: string[] = []
const L = '/museums/clay/links', free = async () => {}
let net: Record<string, number | string | [number, string]> = {}
/** A number is the answer to both questions; a word an error; a pair leads on. "GET url" is for that question alone. */
const fake = async (url: string, method: string): Promise<Said> => {
  calls.push(`${method} ${url}`)
  const a = net[`${method} ${url}`] ?? net[url] ?? 200
  if (typeof a === 'string') throw Object.assign(new Error(a), { code: a })
  return Array.isArray(a) ? { status: a[0], to: a[1] } : { status: a, to: null }
}
before(async () => {
  db = await fullWorld(); me = await signIn(db, OWNER); token = randomBytes(32).toString('base64url')
  await db.run(`INSERT INTO sd_tokens (id, person, email, client, app, hash, scopes, expires_at) SELECT $1, id, email, 'Test agent', 'x', $2, '["read","propose","draft"]', now() + interval '1 hour' FROM users WHERE email = $3`, [randomUUID(), hashOf(token), OWNER])
})
after(async () => { setCaller(); setNames(); await db.close() })
beforeEach(() => { calls = []; net = {}; setCaller(fake) })
const agent = (method: string, path: string, body?: unknown) => ask(method, path, null, body, { authorization: `Bearer ${token}` })
const now = async () => (await ask<{ check: LinkCheck | null }>('GET', L, me)).body.check
const done = async () => { for (let i = 0; i < 400; i++) { const c = await now(); if (c && !['waiting', 'running'].includes(c.state)) return c; await new Promise((ok) => setTimeout(ok, 25)) } throw new Error('it did not end') }
const free4all = async () => { for (let i = 0; i < 400; i++) { if (!(await db.one("SELECT 1 FROM sd_values WHERE scope = 'clock' AND key = 'links' AND (json->>'until')::numeric > 0"))) return; await new Promise((ok) => setTimeout(ok, 25)) } throw new Error('somebody is still at it') }

test('addresses in a text, without the sentence around them', () => {
  assert.deepEqual(addressesIn('See https://a.example/x. And (https://b.example/y_(z)), [here](https://c.example/q?a=1&b=2#part) or “https://d.example/”!'), ['https://a.example/x', 'https://b.example/y_(z)', 'https://c.example/q?a=1&b=2', 'https://d.example/'])
  assert.deepEqual(addressesIn('no address, https:// and mailto:x@example.org'), [])
})

test('what is never called: other protocols, passwords, ports, numbers, names of our own network', async () => {
  for (const u of ['http://a.example/', 'https://me:word@a.example/', 'https://a.example:8443/', 'https://127.0.0.1/', 'https://2130706433/', 'https://0x7f.1/', 'https://[::1]/', 'https://169.254.169.254/latest', 'https://localhost/', 'ftp://a.example/']) { assert.ok(unfit(u), u); assert.equal((await look(u, free)).found, 'skipped') }
  assert.equal(unfit('https://a.example:443/'), null); assert.deepEqual(calls, [])
  for (const ip of ['10.1.2.3', '172.16.0.1', '192.168.1.1', '127.0.0.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '::1', '::', 'fe80::1', 'fc00::1', 'fec0::1', '::ffff:10.0.0.1', '64:ff9b::a00:1', '64:ff9b:1::1', '2002:a00:1::', '2001:0:1::']) assert.ok(isInside(ip), ip)
  for (const ip of ['93.184.216.34', '2606:4700::1111']) assert.ok(!isInside(ip), ip)
  // the real caller, with a name that is this computer: it is resolved, judged and not connected to
  await assert.rejects(askOnce('https://localhost/', 'HEAD'), { code: 'EINSIDE' })
})

test('how one is asked: no cookie, no key, nothing read, five seconds at most', async () => {
  const seen: { headers: Record<string, string>; agent: unknown; method: string }[] = []; let closed = 0
  const start = (answers: boolean) => (_u: string, o: never, got: (r: never) => void) => { seen.push(o); let fail = (_e: Error) => {}; return { on: (_n: 'error', f: (e: Error) => void) => { fail = f }, end: () => { if (answers) got({ statusCode: 301, headers: { location: '/b' }, destroy: () => { closed++ } } as never) }, destroy: (e?: Error) => fail(e!) } }
  assert.deepEqual(await askOnce('https://a.example/', 'HEAD', start(true) as never), { status: 301, to: '/b' }); await askOnce('https://a.example/', 'GET', start(true) as never); assert.equal(closed, 2)
  assert.deepEqual(seen.map((s) => Object.keys(s.headers).sort()), [['accept', 'user-agent'], ['accept', 'range', 'user-agent']]); assert.ok(seen.every((s) => s.agent === false))
  await assert.rejects(askOnce('https://a.example/', 'HEAD', start(false) as never, 20), { code: 'ESLOW' })
})

test('the call goes to the very address that was judged: one look-up for each call, at each step too, in both families', async () => {
  // names whose second answer is this computer: whoever looked twice would go there. The open ones are kept for documentation, so nobody is reached
  const OPEN = [{ address: '192.0.2.7', family: 4 }, { address: '2001:db8::7', family: 6 }], looked: string[] = [], tried: string[] = []
  let answers: Record<string, { address: string; family: number }[][]> = {}
  setNames((host, _o, done) => { looked.push(host); setTimeout(() => done(null, answers[host]?.shift() ?? [{ address: '127.0.0.1', family: 4 }]), 5) })
  // the real request with the options as they are; it is only watched, and ended at the last address it tries
  const watched = (many: number) => ((url: string, o: object, got: () => void) => { const r = request(url, o, got); r.on('socket', (s) => s.on('connectionAttempt', (ip: string, port: number) => { tried.push(`${ip} ${port}`); if (tried.length === many) setImmediate(() => r.destroy(Object.assign(new Error('seen'), { code: 'ESEEN' }))) })); return r }) as never
  answers = { 'a.example': [OPEN] }; const failed = await askOnce('https://a.example/', 'HEAD', watched(2)).then(() => null, (e: Error & { errors?: { address: string; port: number }[] }) => e)
  // a computer without IPv6 gives that attempt up before it is announced; then the error names the address
  assert.ok(failed); for (const x of failed.errors ?? []) if (!tried.includes(`${x.address} ${x.port}`)) tried.push(`${x.address} ${x.port}`)
  assert.deepEqual(looked, ['a.example']); assert.deepEqual(tried.sort(), ['192.0.2.7 443', '2001:db8::7 443'])
  // one inside address among open ones is enough to call none of them; also written as IPv6
  for (const [address, family] of [['127.0.0.1', 4], ['10.0.0.1', 4], ['169.254.169.254', 4], ['::1', 6], ['fe80::1', 6], ['fe80::1%1', 6], ['fd00::1', 6], ['::ffff:10.0.0.1', 6], ['::ffff:7f00:1', 6], ['0:0:0:0:0:ffff:a00:1', 6], ['::7f00:1', 6], ['64:ff9b::7f00:1', 6], ['2002:7f00:1::', 6]] as const) {
    answers = { 'a.example': [[...OPEN, { address, family }]] }; tried.length = 0; await assert.rejects(askOnce('https://a.example/', 'HEAD', watched(1)), { code: 'EINSIDE' }, address); assert.deepEqual(tried, [], address)
  }
  // a site that sends us on: the next name is judged by its own look-up, and that address is the one that is called
  looked.length = tried.length = 0; answers = { 'b.example': [OPEN.slice(0, 1), OPEN.slice(0, 1)] }
  setCaller((url, m) => { tried.length = 0; return url.includes('a.example') ? Promise.resolve({ status: 302, to: 'https://b.example/y' }) : askOnce(url, m, watched(1)) })
  assert.equal((await look('https://a.example/x', free)).found, 'none'); assert.deepEqual(tried, ['192.0.2.7 443']); assert.deepEqual(looked, ['b.example', 'b.example'], 'HEAD and GET, each once')
  answers = {}; assert.equal((await look('https://a.example/x', free)).found, 'skipped'); assert.deepEqual(tried, [])
  setNames()
  for (const u of ['https://[::ffff:127.0.0.1]/', 'https://[::ffff:7f00:1]/', 'https://[fe80::1]/']) { setCaller(async () => ({ status: 302, to: u })); assert.equal((await look('https://a.example/x', free)).found, 'skipped', u) }
})

test('what is said of each: only the site’s own word makes a link dead', async () => {
  const A = 'https://a.example/x', is = async (n: typeof net) => { net = n; calls = []; const f = await look(A, free); return [f.found, f.code, f.to] }
  assert.deepEqual(await is({}), ['ok', 200, null]); assert.deepEqual(calls, [`HEAD ${A}`])
  assert.deepEqual(await is({ [A]: 404 }), ['dead', 404, null]); assert.equal(calls.length, 2, 'asked again with GET'); assert.deepEqual(await is({ [A]: 410 }), ['dead', 410, null])
  assert.deepEqual(await is({ [`HEAD ${A}`]: 404 }), ['ok', 200, null], 'some know no HEAD'); assert.deepEqual(await is({ [`HEAD ${A}`]: 'ECONNRESET' }), ['ok', 200, null])
  for (const s of [401, 403, 429]) assert.deepEqual(await is({ [A]: s }), ['refused', s, null]); assert.deepEqual(await is({ [A]: 503 }), ['trouble', 503, null]); assert.equal((await is({ [A]: 'CERT_HAS_EXPIRED' }))[0], 'trouble')
  for (const e of ['ESLOW', 'ENOTFOUND', 'ECONNREFUSED', 'EAI_AGAIN']) assert.deepEqual(await is({ [A]: e }), ['none', null, null]); assert.equal((await is({ [A]: 'EINSIDE' }))[0], 'skipped')
  // where it leads
  const B = 'https://b.example/y'
  assert.deepEqual(await is({ [A]: [301, B] }), ['moved', 200, B]); assert.deepEqual(await is({ [A]: [308, '/new'] }), ['moved', 200, 'https://a.example/new']); assert.deepEqual(await is({ [A]: [302, B] }), ['ok', 200, null]); assert.deepEqual(await is({ [A]: [301, B], [B]: [302, '/z'] }), ['ok', 200, null], 'not every step was for good')
  assert.deepEqual(await is({ [A]: [301, B], [B]: 404 }), ['dead', 404, null]); assert.deepEqual(await is({ [A]: [301, A] }), ['trouble', 301, null]); assert.equal(calls.length, 12)
  for (const inside of ['http://b.example/', 'https://127.0.0.1/', 'https://10.0.0.1/x', 'https://localhost/', 'file:///etc/passwd']) { assert.deepEqual(await is({ [A]: [302, inside] }), ['skipped', null, null]); assert.deepEqual(calls, [`HEAD ${A}`], 'the second is never called') }
  assert.equal((await is({ [A]: [302, B], [B]: 'EINSIDE' }))[0], 'skipped')
})

test('one question a second to a host, also where others lead there', async () => {
  const p = pacer(60), at: Record<string, number[]> = {}, turn = async (u: string) => { await p.turn(u); (at[new URL(u).hostname] ??= []).push(performance.now()) }
  net = { 'https://a.example/1': [302, 'https://b.example/9'] }
  await Promise.all(['https://a.example/1', 'https://a.example/2', 'https://b.example/1', 'https://b.example/2'].map((u) => look(u, turn)))
  assert.deepEqual([at['a.example'].length, at['b.example'].length], [2, 3]); for (const t of Object.values(at)) for (let i = 1; i < t.length; i++) assert.ok(t[i] - t[i - 1] > 45, String(t[i] - t[i - 1]))
})

test('a check: published and drafted by people, each place named; what an agent wrote is named and not called', async () => {
  const p = await change(me, 'clay', 'artwork', 'a1', 'title', 'Out https://out.example/1'); assert.equal((await publish(me, 'clay', [p.body.changes[0].id])).status, 200)
  await change(me, 'clay', 'artwork', 'a2', 'title', 'Mine https://mine.example/2, https://out.example/1')
  const by = await agent('POST', '/museums/clay/changes', { edits: [{ type: 'artwork', id: 'a1', path: 'title', value: 'https://agent.example/?said=secret https://out.example/1', base: await base(me, 'clay', 'artwork', 'a1') }] }); assert.equal(by.body.changes[0].state, 'draft')
  await agent('POST', '/museums/clay/changes', { proposal: true, edits: [{ type: 'artwork', id: 'a2', path: 'title', value: 'https://proposed.example/', base: await base(me, 'clay', 'artwork', 'a2') }] })
  await db.run("INSERT INTO comments (id, user_id, body, site, created_at) SELECT 'c-l', id, 'https://visitor.example/', 'clay', now() FROM users WHERE email = $1", [OWNER])
  net = { 'https://out.example/1': 404 }; const was = await photograph(db)
  assert.equal(await now(), null); const s = await ask('POST', L, me); assert.equal(s.status, 201, JSON.stringify(s.body)); assert.equal((await ask('POST', L, me)).status, 409)
  const c = await done(), of = (u: string) => c.items.find((i) => i.url.startsWith(u))
  assert.equal(c.state, 'done'); assert.equal(c.looked, c.total); assert.equal(c.items[0].url, 'https://out.example/1', 'the worst first'); assert.deepEqual([c.counts.dead, c.by], [1, OWNER])
  assert.deepEqual(of('https://out.')!.places.map((x) => [x.id, x.path, x.draft]).sort(), [['a1', 'title', false], ['a2', 'title', true]])
  assert.deepEqual([of('https://mine.')!.found, of('https://agent.')!.found, of('https://proposed.'), of('https://visitor.')], ['ok', 'skipped', undefined, undefined]); assert.match(of('https://agent.')!.said!, /An agent has written it/)
  assert.ok(!calls.some((x) => /agent\.example|proposed|visitor/.test(x)), calls.join('\n')); assert.deepEqual((await photograph(db)).stone, was.stone); await free4all()
})

test('who may, stopping it, and going on after a server was cut off', async () => {
  await grant(db, 'looks@example.org', 'clay', 'viewer'); const viewer = await signIn(db, 'looks@example.org')
  assert.equal((await ask('POST', L, viewer)).status, 403); assert.equal((await ask('GET', L, viewer)).status, 200); for (const m of ['GET', 'POST', 'PATCH']) assert.equal((await agent(m, L, m === 'GET' ? undefined : { state: 'stopped' })).status, 403)
  let go = () => {}; const gate = new Promise<void>((ok) => { go = ok }); setCaller(async (u, m) => { await gate; return fake(u, m) })
  assert.equal((await ask('POST', L, me)).status, 201); const h = await ask('PATCH', L, me, { state: 'stopped' }); assert.equal(h.body.check.state, 'stopped'); assert.equal((await ask('PATCH', L, me, { state: 'stopped' })).status, 404); go(); await free4all(); assert.equal((await now())!.state, 'stopped'); assert.ok(calls.length <= 4, 'what was asked already comes back, no more')
  // cut off in the middle: the scheduler looks at what is left, and at nothing twice
  setCaller(fake); await db.run("UPDATE sd_link_checks SET state = 'running', ended_at = NULL"); await db.run("UPDATE sd_links_seen SET found = CASE WHEN url LIKE 'https://out.%' THEN 'ok' WHEN url LIKE 'https://mine.%' THEN NULL ELSE coalesce(found, 'ok') END"); calls = []
  assert.equal(await goOnWithLinks(db), 1); assert.deepEqual(calls, ['HEAD https://mine.example/2']); assert.equal((await now())!.state, 'done')
})

test('a planned check: no request, no limit, no key, and not held by “stop all agents”', async () => {
  const r = await ask<Routine>('POST', '/museums/clay/routines', me, { does: 'links', name: 'Links', when: { every: 'week', day: 1, at: '09:30' } }); assert.equal(r.status, 201, JSON.stringify(r.body)); assert.deepEqual([r.body.does, r.body.request, r.body.limit, r.body.when], ['links', '', 0, { every: 'week', day: 1, at: '09:30' }])
  assert.equal((await ask('PATCH', `/museums/clay/routines/${r.body.id}`, me, { name: 'All links' })).body.does, 'links')
  assert.equal((await ask('POST', '/museums/clay/routines', me, { does: 'x', name: 'Links', when: { every: 'day', at: '09:30' } })).body.field, 'does')
  assert.equal((await ask('PUT', '/museums/clay/stop', me, { on: true })).status, 200); const old = (await now())!.id, jobs = async () => (await db.one<{ n: number }>('SELECT count(*) AS n FROM sd_jobs'))!.n, n = await jobs()
  await db.run("UPDATE sd_routines SET next = now() - interval '1 minute' WHERE id = $1", [r.body.id]); assert.equal(await beginRoutines(db), 1); const c = (await now())!; assert.notEqual(c.id, old); assert.equal(c.state, 'waiting'); assert.equal(await jobs(), n)
  await goOnWithLinks(db); assert.equal((await now())!.state, 'done')
  const it = (await ask('GET', '/museums/clay/routines', me)).body.items[0]; assert.equal(it.last.job, c.id); assert.equal(it.failed, null)
  // made into a job for the agent, it needs what such a one needs
  assert.equal((await ask('PATCH', `/museums/clay/routines/${r.body.id}`, me, { does: 'agent' })).body.field, 'request')
})
