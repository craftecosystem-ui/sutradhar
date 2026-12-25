/** For programmers: keys that read what a museum has published, and other systems that are told when something happens. */
import 'server-only'
import { createHmac, randomBytes, randomUUID } from 'node:crypto'
import { lookup, type LookupAddress, type LookupAllOptions } from 'node:dns'
import { request } from 'node:https'
import { isIP, type LookupFunction } from 'node:net'
import type { Hook, HookEvent, ReadKey } from '@/shared/types'
import { isInside } from '../agent/clients'
import type { Call, Route } from '../api/call'
import { limiter } from '../auth/limit'
import { hashOf } from '../auth/session'
import { seal, unseal } from '../auth/seal'
import { json, nowIso, type Db } from '../db'
import { bad, HttpError, notFound } from '../errors'
import { actorOf, log } from './log'
import { published } from './records'
import { findMuseum } from './registry'
import { exhibitionOf, typeIn } from './stores'

/* ------------------------------------------------------------------ keys that read */
interface KeyRow { id: string; name: string; last4: string; by_email: string; at: string; last_used: string | null }
const toKey = (r: KeyRow): ReadKey => ({ id: r.id, name: r.name, last4: r.last4, by: r.by_email, at: r.at, lastUsed: r.last_used })
const text = (v: unknown, field: string, max: number) => (typeof v === 'string' && v.trim() && v.trim().length <= max ? v.trim() : bad(`Between 1 and ${max} letters.`, field))
async function keys(c: Call): Promise<{ items: ReadKey[] }> { return { items: (await c.db.query<KeyRow>('SELECT * FROM sd_read_keys WHERE museum = $1 ORDER BY at DESC, id', [c.museum.id])).map(toKey) } }
async function addKey(c: Call): Promise<{ key: ReadKey; secret: string }> {
  const name = text((await c.json()).name, 'name', 80), secret = `sdr_${randomBytes(32).toString('base64url')}`, a = actorOf(c.who, c.museum.id)
  const r = (await c.db.one<KeyRow>('INSERT INTO sd_read_keys (id, museum, name, hash, last4, by_email, at) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *', [randomUUID(), c.museum.id, name, hashOf(secret), secret.slice(-4), a.email, nowIso()]))!
  await log(c.db, c.museum.id, a, 'outside', `Made the key “${name}”, which reads what is published`)
  c.status = 201
  return { key: toKey(r), secret }
}
async function dropKey(c: Call) {
  const r = (await c.db.one<{ name: string }>('DELETE FROM sd_read_keys WHERE museum = $1 AND id = $2 RETURNING name', [c.museum.id, c.params.id])) ?? notFound('There is no such key.')
  await log(c.db, c.museum.id, actorOf(c.who, c.museum.id), 'outside', `Ended the key “${r.name}”`)
  return { ok: true }
}
const perKey = limiter(120, 60_000), wrong = limiter(30, 60_000)
/** GET /v1/museums/:id/records?type&exhibition, header `Authorization: Bearer sdr_…`: records as visitors get them, without fields for the staff. */
async function read(c: Call) {
  const secret = /^Bearer (sdr_[\w-]{40,60})$/.exec(c.req.headers.get('authorization') ?? '')?.[1], from = c.req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'here'
  const k = secret && (await c.db.one<{ id: string; museum: string }>('SELECT id, museum FROM sd_read_keys WHERE hash = $1', [hashOf(secret)]))
  if (!k || k.museum !== c.params.id) { if (!wrong(from)) throw new HttpError(429, 'too_many', 'Too many at once. Please wait a minute.'); throw new HttpError(401, 'sign_in', 'This needs a key of this museum.') }
  if (!perKey(k.id)) throw new HttpError(429, 'too_many', 'At most 120 questions a minute.')
  await c.db.run("UPDATE sd_read_keys SET last_used = $2 WHERE id = $1 AND (last_used IS NULL OR last_used < $2::timestamptz - interval '1 minute')", [k.id, nowIso()])
  const m = await findMuseum(c.db, k.museum), t = typeIn(m, c.url.searchParams.get('type') ?? '')
  if (t.store.table === 'artisans' || t.settingsOnly) return notFound('This kind of record is not given out.')
  const ex = t.of === 'exhibition' ? (await exhibitionOf(c.db, m.id, c.url.searchParams.get('exhibition'))).id : null
  return { museum: m.id, type: t.id, exhibition: ex, items: await published(c.db, m, t, ex) }
}

/* ------------------------------------------------------------------ telling others */
const EVENTS: HookEvent[] = ['published', 'comment', 'enquiry'], FAILS = 30, AT_ONCE = 100
interface HookRow { id: string; museum: string; url: string; events: HookEvent[]; sealed: string; by_email: string; at: string; upto: string; last_at: string | null; last_status: string | null; fails: number }
const toHook = (r: HookRow): Hook => ({ id: r.id, url: r.url, events: r.events, by: r.by_email, at: r.at, lastAt: r.last_at, lastSaid: r.last_status, off: r.fails >= FAILS })

type Names = (host: string, o: LookupAllOptions, done: (e: NodeJS.ErrnoException | null, list: LookupAddress[]) => void) => void
let names: Names = lookup
/** Tests answer in place of the name server. */
export const setNames = (f?: Names) => { names = f ?? lookup }
/** The name is looked up once, and the call goes to the address that was judged: the connection itself asks here, and nowhere else. */
export const onlyOpen: LookupFunction = (host, o, done) => names(host, { ...o, all: true }, (e, list) => {
  const all = (list as { address: string; family: number }[] | undefined) ?? []
  if (e || !all.length || all.some((x) => isInside(x.address))) return done(e ?? Object.assign(new Error('not an open address'), { code: 'EINSIDE' }), '', 4)
  if ((o as { all?: boolean }).all) (done as unknown as (e: null, l: typeof all) => void)(null, all)
  else done(null, all[0].address, all[0].family)
})
const post = (url: string, body: string, headers: Record<string, string>) => new Promise<number>((resolve, reject) => {
  // no redirects are followed: request() does not
  const r = request(url, { method: 'POST', headers: { ...headers, 'content-length': Buffer.byteLength(body) }, lookup: onlyOpen, timeout: 10_000 }, (res) => { res.destroy(); resolve(res.statusCode ?? 0) })
  r.on('timeout', () => r.destroy(new Error('too slow'))); r.on('error', reject); r.end(body)
})
let sender = post
/** Tests listen in its place. */
export const setSender = (f?: typeof post) => { sender = f ?? post }

async function hooks(c: Call): Promise<{ items: Hook[] }> { return { items: (await c.db.query<HookRow>('SELECT * FROM sd_hooks WHERE museum = $1 ORDER BY at, id', [c.museum.id])).map(toHook) } }
async function addHook(c: Call): Promise<{ hook: Hook; secret: string }> {
  const b = await c.json(), raw = text(b.url, 'url', 500), url = URL.canParse(raw) ? new URL(raw) : bad('That is not an address.', 'url'), events = Array.isArray(b.events) ? EVENTS.filter((e) => (b.events as unknown[]).includes(e)) : []
  if (url.protocol !== 'https:' || url.username || url.password || (url.port && url.port !== '443') || isIP(url.hostname.replace(/^\[|\]$/g, '')) || !url.hostname.includes('.')) return bad('An address on the open net that begins with https://, by name and without a password.', 'url')
  if (!events.length) return bad('When should it be told?', 'events')
  if ((await c.db.one<{ n: number }>('SELECT count(*) AS n FROM sd_hooks WHERE museum = $1', [c.museum.id]))!.n >= 10) return bad('At most ten.')
  const secret = randomBytes(32).toString('base64url'), a = actorOf(c.who, c.museum.id), at = nowIso()
  const r = (await c.db.one<HookRow>('INSERT INTO sd_hooks (id, museum, url, events, sealed, by_email, at, upto) VALUES ($1, $2, $3, $4, $5, $6, $7, $7) RETURNING *', [randomUUID(), c.museum.id, url.href, json(events), seal(c.museum.id, secret), a.email, at]))!
  await log(c.db, c.museum.id, a, 'outside', `Tells ${url.hostname} when: ${events.join(', ')}`)
  c.status = 201
  return { hook: toHook(r), secret }
}
async function dropHook(c: Call) {
  const r = (await c.db.one<{ url: string }>('DELETE FROM sd_hooks WHERE museum = $1 AND id = $2 RETURNING url', [c.museum.id, c.params.id])) ?? notFound('There is no such address.')
  await log(c.db, c.museum.id, actorOf(c.who, c.museum.id), 'outside', `No longer tells ${new URL(r.url).hostname}`)
  return { ok: true }
}
/** What happened since a time. Only ids: whoever wants the words asks with a key, and visitors' words are never sent. */
const HAPPENED = `SELECT * FROM (
  SELECT 'published' AS event, number::text AS id, at FROM sd_batches WHERE museum = $1 AND state = 'published' AND at > $2
  UNION ALL SELECT 'comment', id, created_at FROM comments WHERE site = $1 AND created_at > $2
  UNION ALL SELECT 'enquiry', id, created_at FROM market_enquiries WHERE site = $1 AND created_at > $2) x WHERE at <= $3 ORDER BY at, id LIMIT ${AT_ONCE}`
/** For the scheduler. In order, and again until it is taken: the same event may come twice, with the same id. */
export async function tellOthers(db: Db): Promise<number> {
  let n = 0
  for (const h of await db.query<HookRow>('SELECT * FROM sd_hooks WHERE fails < $1 ORDER BY at, id', [FAILS])) {
    // rows saved in this very moment by a longer transaction come next time
    const list = (await db.query<{ event: HookEvent; id: string; at: string }>(HAPPENED, [h.museum, h.upto, new Date(Date.now() - 5000).toISOString()]))
    let upto = h.upto, said: string | null = null, fails = 0
    for (const e of list) {
      if (h.events.includes(e.event)) {
        const body = JSON.stringify({ museum: h.museum, event: e.event, id: e.id, at: e.at }), t = String(Math.floor(Date.now() / 1000))
        try { const s = await sender(h.url, body, { 'content-type': 'application/json', 'user-agent': 'Sutradhar', 'x-sutradhar-time': t, 'x-sutradhar-signature': createHmac('sha256', unseal(h.museum, h.sealed)).update(`${t}.${body}`).digest('hex') }); said = String(s); if (s < 200 || s > 299) fails = h.fails + 1 } catch (x) { said = (x as { code?: string }).code ?? 'no answer'; fails = h.fails + 1 }
        if (fails) break
        n++
      }
      upto = e.at
    }
    if (upto !== h.upto || said) await db.run('UPDATE sd_hooks SET upto = $2, last_at = CASE WHEN $3::text IS NULL THEN last_at ELSE $4 END, last_status = coalesce($3, last_status), fails = $5 WHERE id = $1', [h.id, upto, said, nowIso(), said ? fails : h.fails])
  }
  return n
}
const M = '/museums/:m'
export const outsideRoutes: Route[] = [
  { method: 'GET', path: `${M}/read-keys`, for: 'people', agents: 'never', writes: null, run: keys },
  { method: 'POST', path: `${M}/read-keys`, for: 'people', agents: 'never', fresh: true, writes: 'keys', run: addKey },
  { method: 'DELETE', path: `${M}/read-keys/:id`, for: 'people', agents: 'never', fresh: true, writes: 'keys', run: dropKey },
  { method: 'GET', path: `${M}/hooks`, for: 'people', agents: 'never', writes: null, run: hooks },
  { method: 'POST', path: `${M}/hooks`, for: 'people', agents: 'never', fresh: true, writes: 'keys', run: addHook },
  { method: 'DELETE', path: `${M}/hooks/:id`, for: 'people', agents: 'never', fresh: true, writes: 'keys', run: dropHook },
  { method: 'GET', path: '/v1/museums/:id/records', for: 'open', agents: 'never', writes: null, run: read },
]
