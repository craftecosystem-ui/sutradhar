/** Events sent to an address a program names: who may have it, what the address has to do first, the signature, the tries, the end, and where no call ever goes. */
import assert from 'node:assert/strict'
import { createHmac, randomBytes } from 'node:crypto'
import { EventEmitter } from 'node:events'
import { request } from 'node:https'
import { after, before, beforeEach, test } from 'node:test'
import { setSettled } from '../../src/server/agent/events'
import { callOut, setHookClock, setHookSender, tellPrograms } from '../../src/server/agent/hooks'
import { agent } from '../../src/server/agent/mcp'
import { hashOf } from '../../src/server/auth/session'
import type { Db } from '../../src/server/db'
import { setNames } from '../../src/server/museum/outside'
import type { AgentHooks } from '../../src/shared/types'
import { fullWorld, grant } from './museums'
import { ask, OWNER, signIn } from './world'

const V = 'io.modelcontextprotocol/', E = 'point.made', secret = () => `whsec_${randomBytes(32).toString('base64')}`
interface Heard { url: string; body: Record<string, unknown>; raw: string; h: Record<string, string> }
let db: Db, me: string, all: string, URL_ = '', nth = 0, heard: Heard[] = [], says: (x: Heard) => { status: number; text: string } | Error, now = 0
/** An address that agrees. */
const agrees = (x: Heard) => ({ status: 200, text: x.body.type === 'verification' ? JSON.stringify({ challenge: x.body.challenge }) : 'SECRET ANSWER' })
const events = () => heard.filter((x) => !x.body.type), kinds = () => heard.map((x) => x.body.type ?? 'event')
async function token(email: string, o: { app?: string; limits?: object; ends?: string } = {}): Promise<string> {
  const t = randomBytes(32).toString('base64url'), u = await db.one<{ id: string }>('SELECT id FROM users WHERE email = $1', [email])
  await db.run('INSERT INTO sd_tokens (id, hash, person, email, client, scopes, app, limits, expires_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)', [randomBytes(8).toString('hex'), hashOf(t), u!.id, email, 'Test agent', '["read"]', o.app ?? null, o.limits ? JSON.stringify(o.limits) : null, o.ends ?? null])
  return t
}
interface Out { result?: { id: string; refreshBefore: string; cursor: string; truncated: boolean; deliveryStatus?: { active: boolean; lastError: string | null }; events?: { delivery: string[] }[] }; error?: { code: number; message: string; data?: { reason?: string; limit?: string } } }
async function raw(method: string, params: Record<string, unknown>, as = all): Promise<Out> {
  const r = await agent(new Request('http://localhost:3400/agent', { method: 'POST', headers: { host: 'localhost:3400', 'content-type': 'application/json', authorization: `Bearer ${as}`, 'mcp-protocol-version': '2026-07-28', 'mcp-method': method, ...(typeof params.name === 'string' ? { 'mcp-name': params.name } : {}) }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params: { ...params, _meta: { [`${V}protocolVersion`]: '2026-07-28', [`${V}clientInfo`]: { name: 'raw', version: '1' }, [`${V}clientCapabilities`]: {} } } }) }))
  return (await r.json()) as Out
}
const S = secret(), want = (o: { url?: string; secret?: unknown; name?: string; museum?: string; as?: string } & Record<string, unknown> = {}) => { const { url = URL_, secret: s = S, name = E, museum = 'clay', as, ...more } = o; return raw('events/subscribe', { name, arguments: { museum }, delivery: { mode: 'webhook', url, secret: s }, cursor: null, ...more }, as) }
const open = (on: boolean, m = 'clay') => ask<AgentHooks>('PUT', `/museums/${m}/agent-hooks`, me, { on }), list = async () => (await ask<AgentHooks>('GET', '/museums/clay/agent-hooks', me)).body
const point = (words: string, m = 'clay') => ask('POST', `/museums/${m}/points`, me, { words })
const signed = (x: Heard, s: string) => x.h['webhook-signature'].split(' ').includes(`v1,${createHmac('sha256', Buffer.from(s.slice(6), 'base64')).update(`${x.h['webhook-id']}.${x.h['webhook-timestamp']}.${x.raw}`).digest('base64')}`)

before(async () => {
  process.env.SUTRADHAR_SEAL = 'a word that is long enough to lock with'
  db = await fullWorld(); me = await signIn(db, OWNER); setSettled(0); setHookClock(() => Date.now() + now)
  setHookSender(async (url, body, h) => { const x = { url, raw: body, body: JSON.parse(body) as Record<string, unknown>, h }; heard.push(x); const a = says(x); if (a instanceof Error) throw a; return a })
})
// an address and a program of its own for each test: only so many addresses are asked in a minute
beforeEach(async () => { URL_ = `https://hears${nth++}.example.org/hook?k=1`; all = await token(OWNER); heard = []; says = agrees; now = 0; await db.run('DELETE FROM sd_agent_hooks') })
after(async () => { setSettled(); setHookClock(); setHookSender(); setNames(); await db.close() })

test('shut until an owner opens it, for one museum; no agent can open it, nor anybody who is not an owner', async () => {
  const modes = async () => (await raw('events/list', {})).result!.events!.map((e) => e.delivery.includes('webhook'))
  assert.ok((await modes()).every((x) => !x)); const no = await want(); assert.deepEqual([no.error?.code, no.error?.data?.reason], [-32024, 'not_allowed']); assert.equal(heard.length, 0, 'nobody is called')
  await grant(db, 'curator@example.org', 'clay', 'curator'); const cur = await signIn(db, 'curator@example.org')
  for (const as of [cur, `Bearer ${all}`]) for (const [method, at] of [['GET', ''], ['PUT', ''], ['DELETE', '/x']] as const) assert.ok([401, 403].includes((await ask(method, `/museums/clay/agent-hooks${at}`, as, method === 'PUT' ? { on: true } : undefined)).status), `${method} ${as.slice(0, 8)}`)
  assert.deepEqual((await open(true)).body, { on: true, items: [] }); assert.ok((await modes()).every(Boolean)); assert.equal((await want({ museum: 'stone' })).error?.code, -32024, 'the other museum stays shut')
})

test('an address gets nothing before it has answered the riddle, signed with the program’s own word', async () => {
  for (const [a, reason] of [[{ status: 200, text: '{}' }, 'challenge_failed'], [{ status: 200, text: 'hello' }, 'challenge_failed'], [{ status: 302, text: '' }, 'http_4xx'], [{ status: 500, text: '' }, 'http_5xx'], [Object.assign(new Error('x'), { code: 'EINSIDE' }), 'connection_refused'], [Object.assign(new Error('x'), { code: 'ESLOW' }), 'timeout'], [Object.assign(new Error('x'), { code: 'CERT_HAS_EXPIRED' }), 'tls_error']] as const) {
    says = () => a; const r = await want({ url: `https://${reason.replace('_', '-')}${heard.length}.example.org/`, as: await token(OWNER) }); assert.deepEqual([r.error?.code, r.error?.data?.reason], [-32027, reason], JSON.stringify(r)); assert.ok(!JSON.stringify(r).includes('hello'))
  }
  assert.deepEqual((await list()).items, []); says = agrees; heard = []
  const r = await want(), x = heard[0]; assert.ok(r.result, JSON.stringify(r)); assert.equal(heard.length, 1); assert.equal(x.url, URL_)
  assert.match(String(x.h['webhook-id']), /^msg_verification_\w+$/); assert.equal(x.h['x-mcp-subscription-id'], r.result.id); assert.ok(signed(x, S)); assert.ok(!signed(x, secret()))
  // for another event, or once more, it is not asked again; another program has to
  assert.ok((await want({ name: 'job.moved' })).result); const again = await want(); assert.equal(again.result!.id, r.result.id); assert.equal(heard.length, 1); assert.equal(again.result!.deliveryStatus?.active, true)
  assert.notEqual((await want({ as: await token(OWNER, { app: 'another' }) })).result!.id, r.result.id); assert.equal(heard.length, 2)
  assert.equal((await list()).items.length, 3); assert.ok(!JSON.stringify([await db.query('SELECT * FROM sd_agent_hooks'), await db.query('SELECT * FROM sd_log'), await list()]).includes(S.slice(6)), 'the word is nowhere to be read')
})

test('what is refused: addresses, words, times, too many', async () => {
  for (const url of ['http://a.example.org/', 'https://127.0.0.1/', 'https://[::1]/', 'https://2130706433/', 'https://localhost/', 'https://a:b@a.example.org/', 'https://a.example.org:8443/', 'x', 7, `https://a.example.org/${'x'.repeat(1000)}`]) assert.equal((await want({ url: url as string })).error?.code, -32602, String(url).slice(0, 50))
  const site = (await ask('GET', '/museums/stone', me)).body.address as string | null; if (site) assert.equal((await want({ url: `${site}/x` })).error?.code, -32602, 'a museum’s own site')
  for (const s of [undefined, null, 'abc', 'whsec_', `whsec_${randomBytes(23).toString('base64')}`, `whsec_${randomBytes(65).toString('base64')}`, `sec_${randomBytes(32).toString('base64')}`]) assert.equal((await raw('events/subscribe', { name: E, arguments: { museum: 'clay' }, delivery: { mode: 'webhook', url: URL_, secret: s } })).error?.code, -32602, String(s))
  assert.equal((await want({ ttlMs: -1 })).error?.code, -32602); assert.equal((await want({ name: 'no.such' })).error?.code, -32023); assert.equal((await want({ museum: 'nowhere' })).error?.code, -32024)
  assert.equal((await raw('events/subscribe', { name: E, arguments: { museum: 'clay' }, delivery: { mode: 'push', url: URL_, secret: S } })).error?.code, -32026); assert.equal(heard.length, 0, 'none of them was called')
  const mins = (r: Out) => Math.round((Date.parse(r.result!.refreshBefore) - Date.now()) / 60_000), T = await token(OWNER)
  for (const [ttlMs, m] of [[1000, 5], [30 * 60_000, 30], [undefined, 60], [null, 1440], [1e12, 1440]] as const) assert.equal(mins(await want({ ttlMs, as: T })), m, String(ttlMs))
  assert.ok(mins(await want({ ttlMs: null, as: await token(OWNER, { ends: new Date(Date.now() + 20 * 60_000).toISOString() }) })) <= 20, 'never longer than the connection')
  // six addresses a minute, and twelve subscriptions
  const many = await token(OWNER); let last: Out = {}; for (let i = 0; i < 7; i++) last = await want({ url: `https://n${i}.example.org/`, as: many }); assert.deepEqual([last.error?.code, last.error?.data?.limit], [-32025, 'verifications'])
  await db.run("INSERT INTO sd_agent_hooks (id, museum, person, app, client, name, url, sealed, until, upto, next_at) SELECT 'x' || n, museum, person, app, client, name, url, sealed, until, upto, next_at FROM sd_agent_hooks, generate_series(1, 12) n WHERE url = 'https://n0.example.org/'")
  assert.deepEqual((await want({ url: 'https://n0.example.org/', name: 'job.moved', as: many })).error?.data?.limit, 'subscriptions')
})

test('events arrive signed and in order, each once, only of this museum; the place is said that is safe to keep', async () => {
  const r = await want(), from = r.result!.cursor; await point('One'); await point('Elsewhere', 'stone'); await point('Two'); heard = []
  assert.equal(await tellPrograms(db), 2); assert.equal(await tellPrograms(db), 0); const [a, b] = events()
  assert.deepEqual(events().map((x) => [x.body.name, (x.body.data as { museum: string }).museum]), [[E, 'clay'], [E, 'clay']]); assert.ok(signed(a, S)); assert.notEqual(a.h['webhook-id'], b.h['webhook-id'])
  assert.deepEqual([a.body.cursor, `log-${b.body.cursor}`], [from, a.body.eventId], 'only what was taken before it'); assert.ok(Object.keys(a.body).every((k) => ['eventId', 'name', 'timestamp', 'data', 'cursor'].includes(k)))
  // another word: for ten minutes both hold
  const S2 = secret(); assert.ok((await want({ secret: S2 })).result); await point('Three'); await tellPrograms(db); assert.ok(signed(events()[2], S) && signed(events()[2], S2))
  now = 11 * 60_000; await point('Four'); await tellPrograms(db); assert.ok(!signed(events()[3], S) && signed(events()[3], S2)); now = 0
  // begun again from an older place
  assert.deepEqual((await raw('events/unsubscribe', { name: E, arguments: { museum: 'clay' }, delivery: { url: URL_ } })).error, undefined); assert.equal((await raw('events/unsubscribe', { name: E, arguments: { museum: 'clay' }, delivery: { url: URL_ } })).error?.code, -32023)
  assert.ok((await want({ cursor: from })).result); heard = []; assert.equal(await tellPrograms(db), 4)
})

test('no answer: four tries with growing waits and one number, then the next; after three given up it rests until the program asks', async () => {
  assert.ok((await want()).result); await point('A'); heard = []; says = () => ({ status: 503, text: 'SECRET ANSWER' }); const at: number[] = []
  for (let m = 0; m <= 30; m++) { now = m * 60_000 + 500 * m; const n = heard.length; await tellPrograms(db); if (heard.length > n) at.push(m) }
  assert.deepEqual(at, [0, 1, 5, 15]); assert.equal(new Set(heard.map((x) => x.h['webhook-id'])).size, 1, 'known as the same')
  const one = (await list()).items[0]; assert.deepEqual([one.lastError, one.off], ['http_5xx', false]); assert.ok(!JSON.stringify([one, await db.query('SELECT * FROM sd_agent_hooks')]).includes('SECRET'))
  // what is gone is not sent again, and counts for nothing
  says = (x) => ({ status: events().length === 5 ? 410 : 200, text: String(x) }); await point('B'); await point('C'); assert.equal(await tellPrograms(db), 1); assert.equal(events().length, 6); assert.equal((await list()).items[0].lastError, null)
  // three given up in a row
  says = () => Object.assign(new Error('no'), { code: 'ECONNREFUSED' }); for (const w of ['D', 'E', 'F', 'G']) await point(w)
  for (let m = 31; m < 58; m++) { now = m * 60_000 * 1.02; await tellPrograms(db) } await db.run("UPDATE sd_agent_hooks SET until = now() + interval '9 hours'")
  for (let m = 60; m < 120; m++) { now = m * 60_000 * 1.02; await tellPrograms(db) }
  assert.equal((await list()).items[0].off, true); const n = heard.length; now += 3600_000; await tellPrograms(db); assert.equal(heard.length, n, 'it rests')
  says = agrees; const back = await want(); assert.deepEqual([back.result!.deliveryStatus?.active, back.result!.deliveryStatus?.lastError], [false, 'connection_refused']); heard = []; assert.equal(await tellPrograms(db), 1); assert.match(JSON.stringify(events()[0].body.data), /G/)
})

test('it ends: by its time, by the owner, with the connection, with the person’s access; it waits while agents are stopped', async () => {
  const left = async () => (await db.query('SELECT 1 FROM sd_agent_hooks')).length
  await want(); now = 61 * 60_000; await point('late'); heard = []; assert.equal(await tellPrograms(db), 0); assert.deepEqual([heard.length, await left()], [0, 0]); now = 0
  // stopped: nothing is sent, nothing is lost
  await want(); assert.equal((await ask('PUT', '/museums/clay/stop', me, { on: true })).status, 200); await point('held'); heard = []; assert.equal(await tellPrograms(db), 0); assert.equal((await want({ name: 'job.moved' })).error?.data?.reason, 'stopped')
  assert.equal((await ask('PUT', '/museums/clay/stop', me, { on: false })).status, 200); assert.equal(await tellPrograms(db), 1)
  // the owner ends one, or shuts it for all
  heard = []; assert.equal((await ask('DELETE', `/museums/clay/agent-hooks/${(await list()).items[0].id}`, me)).status, 200); await new Promise((r) => setTimeout(r, 50)); assert.deepEqual(kinds(), ['terminated']); assert.equal(await left(), 0)
  await want(); await point('unsent'); heard = []; assert.deepEqual((await open(false)).body, { on: false, items: [] }); await new Promise((r) => setTimeout(r, 50)); assert.equal(await tellPrograms(db), 0); assert.deepEqual(kinds(), ['terminated']); await open(true)
  // the connection is ended; or kept to another museum
  for (const cut of ['revoked_at = now()', `limits = '{"museums":["stone"],"types":null,"langs":null}'`, "expires_at = now() - interval '1 minute'"]) { const t = await token(OWNER, { app: `app ${cut.length}` }); assert.ok((await want({ as: t, url: `https://cut${cut.length}.example.org/` })).result, cut); await db.run(`UPDATE sd_tokens SET ${cut} WHERE hash = $1`, [hashOf(t)]); await point('not for it'); heard = []; assert.equal(await tellPrograms(db), 0); assert.deepEqual([kinds(), await left()], [['terminated'], 0], cut) }
  // the person may no longer see the museum
  await grant(db, 'goes@example.org', 'clay', 'viewer'); await signIn(db, 'goes@example.org'); assert.ok((await want({ as: await token('goes@example.org') })).result); await db.run("DELETE FROM sd_grants WHERE pattern = 'goes@example.org'"); await point('not for them'); heard = []
  await tellPrograms(db); assert.deepEqual([kinds(), await left()], [['terminated'], 0])
})

test('the call itself: to the address that was judged, never inside, never on to another, five seconds at most', async () => {
  // public when it was asked for, inside when it is sent to: the name is looked up at the call, once, and nothing is reached
  for (const address of ['127.0.0.1', '10.1.2.3', '169.254.169.254', '::1', '::ffff:10.0.0.1', 'fd00::1']) { let looked = 0; setNames((_h, _o, done) => { looked++; done(null, [{ address: '192.0.2.7', family: 4 }, { address, family: address.includes(':') ? 6 : 4 }]) }); await assert.rejects(callOut('https://moves.example.org/', '{}', {}), { code: 'EINSIDE' }, address); assert.equal(looked, 1) }
  setNames((_h, _o, done) => { setTimeout(() => done(null, [{ address: '192.0.2.7', family: 4 }]), 5) }); const tried: string[] = []
  await callOut('https://open.example.org/', '{}', {}, ((u: string, o: object, got: () => void) => { const r = request(u, o, got); r.on('socket', (s) => s.on('connectionAttempt', (ip: string, port: number) => { tried.push(`${ip} ${port}`); setImmediate(() => r.destroy(Object.assign(new Error('seen'), { code: 'ESEEN' }))) })); return r }) as never).catch(() => {}); assert.deepEqual(tried, ['192.0.2.7 443'])
  for (const u of ['https://127.0.0.1/', 'https://[::1]/', 'http://a.example.org/', 'https://a.example.org:444/']) await assert.rejects(callOut(u, '{}', {}, (() => assert.fail('called')) as never), { code: 'EINSIDE' }, u)
  let calls = 0; const fake = (status: number, parts: string[] | null) => ((_u: string, o: { agent: unknown; lookup: unknown }, got: (r: object) => void) => { calls++; assert.equal(o.agent, false); assert.ok(o.lookup); const r = Object.assign(new EventEmitter(), { end: () => { if (!parts) return; const s = Object.assign(new EventEmitter(), { statusCode: status, headers: { location: 'https://127.0.0.1/' }, setEncoding() {} }); got(s); setImmediate(() => { for (const p of parts) s.emit('data', p); s.emit('end') }) }, destroy: () => {} }); return r }) as never
  assert.deepEqual(await callOut('https://a.example.org/', '{}', {}, fake(302, ['x'])), { status: 302, text: '' }); assert.equal(calls, 1, 'it is not followed')
  assert.ok((await callOut('https://a.example.org/', '{}', {}, fake(200, Array.from({ length: 100 }, () => 'y'.repeat(1000))))).text.length <= 6000); await assert.rejects(callOut('https://a.example.org/', '{}', {}, fake(200, null)), { code: 'ESLOW' })
})
