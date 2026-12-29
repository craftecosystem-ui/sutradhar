/**
 * Events sent to an address a program names (events/subscribe; Standard Webhooks). Shut in every museum until an owner opens it.
 *
 * An address gets nothing before it has answered a riddle of ours. Only https by name, never inside our own network: that is asked of the
 * very address the call goes to, at every call; no site can send us on, and nothing of its answer is told or kept but which kind of failure it was.
 * Each call asks again whether the owner still allows it, the person still sees this museum, and the program is still connected.
 * All that is known of a subscription lies in `sd_agent_hooks`: a server here remembers nothing.
 */
import 'server-only'
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { request } from 'node:https'
import type { AgentHook } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { rightsOf } from '../auth/access'
import { limiter } from '../auth/limit'
import { limitsOf, narrow } from '../auth/limits'
import { canSeal, seal, unseal } from '../auth/seal'
import { toSignedIn, type UserRow } from '../auth/session'
import type { AgentToken } from '../auth/tokens'
import { config } from '../config'
import { json, nowIso, type Db, type Param, type Q } from '../db'
import { bad, notFound } from '../errors'
import { unfit } from '../museum/links'
import { actorOf, log } from '../museum/log'
import { onlyOpen } from '../museum/outside'
import { museums } from '../museum/registry'
import { afterAnswer } from '../museum/whole'
import { after, asked, type Asked } from './events'
import { Protocol } from './kit/caller'
import { stopped } from './stop'

const MIN = 60_000, SHORTEST = 5 * MIN, USUAL = 60 * MIN, LONGEST = 24 * 60 * MIN, GRACE = 10 * MIN
/** After the first try: four in all, within a quarter of an hour. Then the event is given up; after three given up in a row nothing is sent until the program asks again. */
const WAITS = [MIN, 4 * MIN, 10 * MIN], GIVEN_UP = 3
const EACH = 12, ALL = 60, AT_ONCE = 20, ROUND_MS = 40_000, SIDE_BY_SIDE = 5, CALL_MS = 5000, ANSWER = 4096

interface Row { id: string; museum: string; person: string; app: string; client: string; name: string; url: string; sealed: string; old_sealed: string | null; old_until: string | null; until: string; upto: string | number; msg: string | null; tries: number; next_at: string; active: boolean; misses: number; last_at: string | null; last_error: Fault | null; failed_since: string | null; at: string }
type Fault = NonNullable<AgentHook['lastError']>

/* ------------------------------------------------------------------ the call */
export interface Said { status: number; text: string }
/** Never more than five seconds, nor more than a few letters of the answer. The name is looked up once, and the call goes to the address that was judged. */
export const callOut = (url: string, body: string, headers: Record<string, string>, ask = request): Promise<Said> => new Promise((resolve, reject) => {
  const why = unfit(url)
  if (why) return reject(Object.assign(new Error(why), { code: 'EINSIDE' }))
  let text = ''
  const end = (e: Error | null, status = 0) => { clearTimeout(clock); if (e) reject(e); else resolve({ status, text }); r.destroy() }
  const r = ask(url, { method: 'POST', agent: false, lookup: onlyOpen, headers: { ...headers, 'content-length': Buffer.byteLength(body) } }, (res) => {
    const status = res.statusCode ?? 0
    // whatever is not a yes is not read: least of all where it would send us
    if (status < 200 || status > 299) return end(null, status)
    res.setEncoding('utf8')
    res.on('data', (s: string) => { text += s; if (text.length > ANSWER) end(null, status) }); res.on('end', () => end(null, status)); res.on('error', (e) => end(e))
  })
  const clock = setTimeout(() => end(Object.assign(new Error('too slow'), { code: 'ESLOW' })), CALL_MS)
  r.on('error', (e) => end(e)); r.end(body)
})
let sender: (url: string, body: string, headers: Record<string, string>) => Promise<Said> = callOut
/** Tests listen in its place. */
export const setHookSender = (f?: typeof sender) => { sender = f ?? callOut }
let clock = () => Date.now()
/** For tests: what o'clock it is for the waits and the lifetimes. */
export const setHookClock = (f?: () => number) => { clock = f ?? (() => Date.now()) }
const later = (ms: number) => new Date(clock() + ms).toISOString()

const faultOf = (e: unknown): Fault => { const c = (e as { code?: string }).code ?? ''; return /^(ESLOW|ETIMEDOUT|ESOCKETTIMEDOUT)$/.test(c) ? 'timeout' : /CERT|TLS|SSL|SELF_SIGNED|ALTNAME|UNABLE_TO|EPROTO/.test(c) ? 'tls_error' : 'connection_refused' }
const sign = (secret: string, msg: string, t: string, body: string) => `v1,${createHmac('sha256', Buffer.from(secret.slice(6), 'base64')).update(`${msg}.${t}.${body}`).digest('base64')}`
async function send(r: Pick<Row, 'id' | 'url'>, secrets: string[], msg: string, what: object): Promise<Said> {
  const body = JSON.stringify(what), t = String(Math.floor(Date.now() / 1000))
  return sender(r.url, body, { 'content-type': 'application/json', 'user-agent': 'Sutradhar', 'webhook-id': msg, 'webhook-timestamp': t, 'webhook-signature': secrets.map((s) => sign(s, msg, t, body)).join(' '), 'x-mcp-subscription-id': r.id })
}
const secretsOf = (r: Row) => [unseal(r.museum, r.sealed), ...(r.old_sealed && r.old_until && Date.parse(r.old_until) > clock() ? [unseal(r.museum, r.old_sealed)] : [])]
const word = (kind: string) => `msg_${kind}${randomBytes(18).toString('hex')}`

/* ------------------------------------------------------------------ may it be */
const isOpen = async (q: Q, museum: string) => !!(await q.one("SELECT 1 FROM sd_values WHERE museum = $1 AND scope = 'hooks' AND key = 'agents' AND json->>'on' = 'true'", [museum]))
/** Whether an owner of any of these museums has opened this way. */
export async function anyOpen(q: Q, of: string[]): Promise<boolean> { if (!canSeal()) return false; for (const m of of) if (await isOpen(q, m)) return true; return false }
/** Until when a connection of this program stands for this person in this museum; null: none does. */
async function standsUntil(q: Q, museum: string, person: string, app: string): Promise<number | null> {
  const u = await q.one<UserRow>('SELECT * FROM users WHERE id = $1', [person])
  if (!u) return null
  const rights = await rightsOf(q, toSignedIn(u))
  if (!rights.admitted) return null
  let until: number | null = null
  for (const t of await q.query<{ limits: unknown; app: string | null; until: string | null }>('SELECT limits, app, coalesce(renew_until, expires_at) AS until FROM sd_tokens WHERE person = $1 AND coalesce(app, id) = $2 AND revoked_at IS NULL', [person, app])) {
    const end = t.until ? Date.parse(t.until) : Infinity
    if (end > clock() && narrow(rights, limitsOf(t.limits), t.app?.startsWith('helper:') ?? false).in(museum).rights.includes('read')) until = Math.max(until ?? 0, end)
  }
  return until
}

/* ------------------------------------------------------------------ what a program asks */
const wrongly = (m: string): never => { throw new Protocol(-32602, m) }
const deliveryOf = (p: Record<string, unknown>) => (typeof p.delivery === 'object' && p.delivery !== null && !Array.isArray(p.delivery) ? (p.delivery as Record<string, unknown>) : wrongly('“delivery” says where to.'))
/** One way of writing it, so that the same address is the same subscription. */
function addressOf(v: unknown): string {
  if (typeof v !== 'string' || v.length > 1000 || !URL.canParse(v)) return wrongly('“delivery.url” is an address that begins with https://.')
  const u = new URL(v); u.hash = ''
  return unfit(u.href) ? wrongly('“delivery.url” is an address on the open net that begins with https://, by name and without a password.') : u.href
}
function secretOf(v: unknown): string {
  const m = typeof v === 'string' ? /^whsec_([A-Za-z0-9+/]+={0,2})$/.exec(v) : null, b = m && Buffer.from(m[1], 'base64')
  return b && b.length >= 24 && b.length <= 64 && b.toString('base64').replace(/=+$/, '') === m[1].replace(/=+$/, '') ? (v as string) : wrongly('“delivery.secret” is “whsec_” and 24 to 64 random bytes in base64.')
}
const appOf = (who: AgentToken) => who.key.slice(who.person.id.length + 1)
/** The same for the same program, person, address and event, also after the server has been started anew. */
const idOf = (who: AgentToken, url: string, a: Pick<Asked, 'kind' | 'museum'>) => `sub_${createHash('sha256').update(JSON.stringify([who.key, url, a.kind.name, { museum: a.museum }])).digest('hex').slice(0, 32)}`
const hostOf = (url: string) => new URL(url).hostname.replace(/\.+$/, '')
const riddles = limiter(6, 60_000)

export async function subscribe(db: Db, who: AgentToken, p: Record<string, unknown>, sees: (museum: string) => Promise<boolean>) {
  const a = await asked(p, sees), d = deliveryOf(p)
  if (d.mode !== undefined && d.mode !== 'webhook') throw new Protocol(-32026, 'Only “webhook” is asked for in this way.', { feature: 'deliveryMode', value: String(d.mode).slice(0, 40) })
  const url = addressOf(d.url), secret = secretOf(d.secret), wish = p.ttlMs
  if (wish !== undefined && wish !== null && (typeof wish !== 'number' || !Number.isInteger(wish) || wish < 0)) return wrongly('“ttlMs” is a whole number.')
  if (!canSeal()) throw new Protocol(-32026, 'This server cannot keep a secret safe yet.', { feature: 'deliveryMode', value: 'webhook' })
  if (!(await isOpen(db, a.museum))) throw new Protocol(-32024, 'An owner of this museum has not allowed that events are sent out.', { reason: 'not_allowed' })
  const why = await stopped(db, a.museum)
  if (why) throw new Protocol(-32024, why, { reason: 'stopped' })
  const app = appOf(who), ends = await standsUntil(db, a.museum, who.person.id, app)
  if (ends === null) throw new Protocol(-32024, 'There is no such museum for this person.')
  const id = idOf(who, url, a), until = new Date(Math.min(ends, clock() + Math.min(LONGEST, Math.max(SHORTEST, typeof wish === 'number' ? wish : wish === null ? LONGEST : USUAL)))).toISOString()
  const had = await db.one<Row>('SELECT * FROM sd_agent_hooks WHERE museum = $1 AND id = $2 AND until > $3', [a.museum, id, later(0)])
  if (had) {
    const other = unseal(a.museum, had.sealed) !== secret
    const r = await db.one<Row>(`UPDATE sd_agent_hooks SET until = $3, active = true, misses = 0, tries = CASE WHEN active THEN tries ELSE 0 END, next_at = CASE WHEN active THEN next_at ELSE $4 END, client = $5${other ? ', old_sealed = sealed, sealed = $6, old_until = $7' : ''} WHERE museum = $1 AND id = $2 RETURNING *`, [a.museum, id, until, later(0), who.name, ...(other ? [seal(a.museum, secret), later(GRACE)] : [])])
    if (r) return { id, refreshBefore: new Date(until).toISOString(), cursor: String(r.upto), truncated: false, deliveryStatus: { active: had.active, lastDeliveryAt: had.last_at && new Date(had.last_at).toISOString(), lastError: had.last_error, ...(had.failed_since ? { failedSince: new Date(had.failed_since).toISOString() } : {}) } }
  }
  const host = hostOf(url), full = (max: number): never => { throw new Protocol(-32025, 'There are too many subscriptions already.', { limit: 'subscriptions', max }) }
  // of our own houses none is called: their addresses are open, but what lies behind them is ours
  const ours = [config.address, ...(await museums(db)).flatMap((m) => [m.address, m.manifest?.address])].flatMap((x) => (x && URL.canParse(x) ? [hostOf(x)] : []))
  if (ours.includes(host)) return wrongly('“delivery.url” is an address on the open net that begins with https://, by name and without a password.')
  await db.run('DELETE FROM sd_agent_hooks WHERE museum = $1 AND until <= $2', [a.museum, later(0)])
  const n = (await db.one<{ mine: number | string; n: number | string }>('SELECT count(*) AS n, count(*) FILTER (WHERE person = $2 AND app = $3) AS mine FROM sd_agent_hooks WHERE museum = $1', [a.museum, who.person.id, app]))!
  if (Number(n.mine) >= EACH) return full(EACH)
  if (Number(n.n) >= ALL) return full(ALL)
  // an address that has answered this program once, for this person, is not asked again for another event
  if (!(await db.one('SELECT 1 FROM sd_agent_hooks WHERE museum = $1 AND person = $2 AND app = $3 AND url = $4', [a.museum, who.person.id, app, url]))) {
    if (!riddles(host) || !riddles(who.key)) throw new Protocol(-32025, 'Too many addresses at once. Wait a minute.', { limit: 'verifications' })
    const fail = (reason: Fault): never => { throw new Protocol(-32027, 'This address did not show that it wants to be told.', { reason }) }
    const challenge = randomBytes(32).toString('base64url')
    let said: Said
    try { said = await send({ id, url }, [secret], word('verification_'), { type: 'verification', challenge }) } catch (e) { return fail(faultOf(e)) }
    if (said.status < 200 || said.status > 299) return fail(said.status >= 500 ? 'http_5xx' : 'http_4xx')
    let back: unknown
    try { back = (JSON.parse(said.text) as { challenge?: unknown } | null)?.challenge } catch { /* no answer to it */ }
    if (typeof back !== 'string' || back.length !== challenge.length || !timingSafeEqual(createHash('sha256').update(back).digest(), createHash('sha256').update(challenge).digest())) return fail('challenge_failed')
  }
  const first = await after(db, { ...a, most: 1 }), floor = a.maxAge === null || a.cursor === null ? 0 : Number((await db.one<{ n: number | string | null }>('SELECT max(id) AS n FROM sd_log WHERE museum = $1 AND at < $2', [a.museum, new Date(Date.now() - a.maxAge).toISOString()]))?.n ?? 0), upto = a.cursor === null ? first.cursor : String(Math.max(Number(a.cursor), floor))
  await db.tx(async (q) => {
    // while the address was thinking, an owner may have shut it
    if (!(await isOpen(q, a.museum))) throw new Protocol(-32024, 'An owner of this museum has not allowed that events are sent out.', { reason: 'not_allowed' })
    await q.run('INSERT INTO sd_agent_hooks (id, museum, person, app, client, name, url, sealed, until, upto, next_at, at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $11) ON CONFLICT (museum, id) DO UPDATE SET sealed = excluded.sealed, until = excluded.until', [id, a.museum, who.person.id, app, who.name, a.kind.name, url, seal(a.museum, secret), until, upto, later(0)])
    await log(q, a.museum, { id: who.person.id, email: who.person.email, agent: who.name }, 'outside', `Is told of “${a.kind.name}” at ${host}`)
  })
  return { id, refreshBefore: until, cursor: upto, truncated: first.truncated }
}
export async function unsubscribe(db: Db, who: AgentToken, p: Record<string, unknown>) {
  // whoever may no longer see the museum may still stop what is sent
  const a = await asked({ name: p.name, arguments: p.arguments }, async () => true), url = addressOf(deliveryOf(p).url)
  const r = await db.one<Row>('DELETE FROM sd_agent_hooks WHERE museum = $1 AND id = $2 AND person = $3 RETURNING *', [a.museum, idOf(who, url, a), who.person.id])
  if (!r) throw new Protocol(-32023, 'There is no such subscription.', { kind: 'subscription' })
  await log(db, a.museum, { id: who.person.id, email: who.person.email, agent: who.name }, 'outside', `Is no longer told of “${r.name}” at ${hostOf(r.url)}`)
  return {}
}

/* ------------------------------------------------------------------ sending */
/** Ended by us: said once to an address that had agreed, and never again. */
async function finish(db: Db, r: Row, message: string): Promise<void> {
  if (!(await db.run('DELETE FROM sd_agent_hooks WHERE museum = $1 AND id = $2', [r.museum, r.id]))) return
  await send(r, secretsOf(r), word('terminated_'), { type: 'terminated', error: { code: -32024, message } }).catch(() => {})
}
const TOLD_OFF = 'This may no longer be sent here.'
/** For the scheduler: what has happened since, to each address in its order. One that does not answer holds up no other. */
export async function tellPrograms(db: Db): Promise<number> {
  const till = Date.now() + ROUND_MS
  let n = 0
  for (const { museum } of await db.query<{ museum: string }>('SELECT DISTINCT museum FROM sd_agent_hooks')) {
    await db.run('DELETE FROM sd_agent_hooks WHERE museum = $1 AND until <= $2', [museum, later(0)])
    // held with all other work of agents; what happens meanwhile is told afterwards
    if (await stopped(db, museum)) continue
    const rows = await db.query<Row>('SELECT * FROM sd_agent_hooks WHERE museum = $1 AND active AND next_at <= $2 ORDER BY next_at, id', [museum, later(0)])
    const one = async () => { for (let r; Date.now() < till && (r = rows.shift()); ) { try { n += await tell(db, r, till) } catch (e) { console.error('[sutradhar] an event could not be sent:', (e as { code?: string }).code ?? (e as Error).stack) } } }
    await Promise.all(Array.from({ length: SIDE_BY_SIDE }, one))
  }
  return n
}
async function tell(db: Db, r: Row, till: number): Promise<number> {
  const may = async () => (await isOpen(db, r.museum)) && (await standsUntil(db, r.museum, r.person, r.app)) !== null
  if (!(await may())) { await finish(db, r, TOLD_OFF); return 0 }
  const got = await after(db, { ...(await asked({ name: r.name, arguments: { museum: r.museum }, cursor: String(r.upto) }, async () => true)), most: AT_ONCE }), set = (what: string, v: Param[]) => db.run(`UPDATE sd_agent_hooks SET ${what} WHERE museum = $1 AND id = $2`, [r.museum, r.id, ...v])
  let upto = String(r.upto), { msg, tries, misses } = r, n = 0
  for (const e of got.events) {
    if (Date.now() > till) return n
    if (n && !(await may())) { await finish(db, r, TOLD_OFF); return n }
    // its number is kept before it is sent, so that one that comes twice is known as the same
    if (!msg) { msg = word(''); if (!(await set('msg = $3', [msg]))) return n }
    let fault: Fault | null = null, never = false
    try { const s = (await send(r, secretsOf(r), msg, { eventId: e.eventId, name: e.name, timestamp: e.timestamp, data: e.data, cursor: upto })).status; if (s < 200 || s > 299) { fault = s >= 500 ? 'http_5xx' : 'http_4xx'; never = s === 410 || s === 413 } } catch (x) { fault = faultOf(x) }
    if (fault && !never && tries < WAITS.length) { await set('tries = $3, next_at = $4, last_error = $5, failed_since = coalesce(failed_since, $6)', [tries + 1, later(WAITS[tries]), fault, later(0)]); return n }
    misses = !fault ? 0 : never ? misses : misses + 1; upto = e.cursor; msg = null; tries = 0
    const rest = misses >= GIVEN_UP
    if (fault) await set('upto = $3, msg = NULL, tries = 0, misses = $4, active = $5, next_at = $6, last_error = $7, failed_since = coalesce(failed_since, $6)', [upto, misses, !rest, later(0), fault])
    else { await set('upto = $3, msg = NULL, tries = 0, misses = 0, next_at = $4, last_at = $4, last_error = NULL, failed_since = NULL', [upto, later(0)]); n++ }
    if (rest) return n
  }
  // a quiet time moves the place on too
  if (got.cursor !== upto && !got.hasMore) await set('upto = $3', [got.cursor])
  return n
}

/* ------------------------------------------------------------------ the owner */
const shown = (r: Row): AgentHook => ({ id: r.id, client: r.client, event: r.name, url: r.url, at: new Date(r.at).toISOString(), until: new Date(r.until).toISOString(), lastAt: r.last_at && new Date(r.last_at).toISOString(), lastError: r.last_error, off: !r.active })
async function list(c: Call) { return { on: await isOpen(c.db, c.museum.id), items: (await c.db.query<Row>('SELECT * FROM sd_agent_hooks WHERE museum = $1 AND until > $2 ORDER BY at, id', [c.museum.id, later(0)])).map(shown) } }
async function put(c: Call) {
  const b = await c.json(), on = typeof b.on === 'boolean' ? b.on : bad('Send { on: true or false }.', 'on'), m = c.museum.id
  if (on === (await isOpen(c.db, m))) return list(c)
  await c.db.tx(async (q) => {
    await q.run("INSERT INTO sd_values (museum, scope, key, json, updated_by, updated_at) VALUES ($1, 'hooks', 'agents', $2, $3, $4) ON CONFLICT (museum, scope, key) DO UPDATE SET json = excluded.json, updated_by = excluded.updated_by, updated_at = excluded.updated_at", [m, json({ on }), c.who.person.email, nowIso()])
    await log(q, m, actorOf(c.who, m), 'outside', on ? 'Programs of agents may have events sent to them' : 'Events are no longer sent to programs of agents')
  })
  if (!on) { const rows = await c.db.query<Row>('SELECT * FROM sd_agent_hooks WHERE museum = $1', [m]); await c.db.run('DELETE FROM sd_agent_hooks WHERE museum = $1', [m]); await afterAnswer(farewell(rows)) }
  return list(c)
}
const farewell = async (rows: Row[]) => { for (const r of rows) await send(r, secretsOf(r), word('terminated_'), { type: 'terminated', error: { code: -32024, message: TOLD_OFF } }).catch(() => {}) }
async function end(c: Call) {
  const r = (await c.db.one<Row>('DELETE FROM sd_agent_hooks WHERE museum = $1 AND id = $2 RETURNING *', [c.museum.id, c.params.id])) ?? notFound('There is no such address.')
  await log(c.db, c.museum.id, actorOf(c.who, c.museum.id), 'outside', `No longer tells ${r.client} at ${hostOf(r.url)}`)
  await afterAnswer(farewell([r]))
  return { ok: true }
}
const M = '/museums/:m/agent-hooks'
export const agentHookRoutes: Route[] = [
  { method: 'GET', path: M, for: 'people', agents: 'never', writes: null, run: list },
  { method: 'PUT', path: M, for: 'people', agents: 'never', fresh: true, writes: 'keys', run: put },
  { method: 'DELETE', path: `${M}/:id`, for: 'people', agents: 'never', fresh: true, writes: 'keys', run: end },
]
