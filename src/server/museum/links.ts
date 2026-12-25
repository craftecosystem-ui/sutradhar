/**
 * Do the links in a museum's texts still lead somewhere? A person asks, or a planned job. Only addresses that stand in what is published or in
 * drafts written by people: one an agent has written is not called before a person has published it, or an agent could carry something out by it.
 * Only https, never an address inside our own network, looked at after the name is resolved and again at every step a site sends us on; no cookie, no key, one question a
 * second to one host. "No answer" is not "dead": only a site that says itself that the page is not there makes a link dead.
 */
import 'server-only'
import { randomUUID } from 'node:crypto'
import { request } from 'node:https'
import { isIP, type LookupFunction } from 'node:net'
import type { LinkCheck, LinkFound, LinkPlace } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { json, nowIso, type Db, type Q } from '../db'
import { bad, clash, notFound } from '../errors'
import { alone } from './alone'
import { apply, byRecord, keyOf, openChanges } from './drafts'
import { actorOf, log, type Actor } from './log'
import { onlyOpen } from './outside'
import { titleOf } from './paths'
import type { MuseumInfo } from './registry'
import { readAll, typesOf } from './stores'
import { afterAnswer } from './whole'
import { working } from './work'

const MOST = 2000, PLACES = 20, HOPS = 5, WAIT_MS = 5000, LINK_MS = 20_000, APART_MS = 1000, HOSTS = 6
/** After an answer, and in a round of the scheduler, which has other work too. */
const SESSION_MS = 40_000, ROUND_MS = 25_000

/* ------------------------------------------------------------------ which */
const WEB = /https?:\/\/[^\s<>"'`\\]+/gi
/** The addresses in a text, without what closes the sentence around them, and without the place inside a page. */
export function addressesIn(text: string): string[] {
  return (text.match(WEB) ?? []).flatMap((raw) => {
    let u = raw
    for (;;) { const c = u.at(-1)!; if (/[.,;:!?…’”»*_|]/.test(c) || (c === ')' && u.split(')').length > u.split('(').length) || (c === ']' && u.split(']').length > u.split('[').length) || c === '}') u = u.slice(0, -1); else break }
    if (!URL.canParse(u)) return []
    const x = new URL(u); x.hash = ''
    return x.href.length <= 2000 ? [x.href] : []
  })
}
/** Why an address is not called at all; null: it may be. The name itself is looked at when it is resolved. */
export function unfit(address: string): string | null {
  const u = URL.canParse(address) ? new URL(address) : null
  if (!u) return 'This cannot be read as an address.'
  if (u.protocol !== 'https:') return 'It is not https, so it is not looked at.'
  if (u.username || u.password) return 'It has a password in it, so it is not looked at.'
  if (u.port || isIP(u.hostname.replace(/^\[|\]$/g, '')) || !u.hostname.includes('.')) return 'It is no ordinary address of the open net, so it is not looked at.'
  return null
}
function strings(v: unknown, path: string, out: (path: string, text: string) => void): void {
  if (typeof v === 'string') out(path, v)
  else if (Array.isArray(v)) v.forEach((x, i) => strings(x, `${path}[${i}]`, out))
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) strings(x, path ? `${path}.${k}` : k, out)
}
async function gather(q: Q, m: MuseumInfo): Promise<Map<string, { places: LinkPlace[]; agents: boolean }>> {
  const open = byRecord(await openChanges(q, m.id)), exs = (await q.query<{ id: string }>('SELECT id FROM exhibitions WHERE site = $1 ORDER BY is_default DESC, sort, id', [m.id])).map((x) => x.id), all = new Map<string, { places: LinkPlace[]; agents: boolean }>()
  for (const t of typesOf(m).types) {
    // people of the crafts are not texts of the museum
    if (t.store.table === 'artisans') continue
    for (const ex of t.of === 'exhibition' ? exs : [null]) {
      const stored = await readAll(q, m, t, ex), have = new Set(stored.map((s) => s.id))
      const ids = [...stored.map((s) => ({ id: s.id, item: s.item })), ...[...open.values()].filter((l) => l[0].type === t.id && l[0].exhibition === ex && !have.has(l[0].item)).map((l) => ({ id: l[0].item, item: null }))]
      for (const s of ids) {
        const l = (open.get(keyOf(t.id, ex, s.id)) ?? []).filter((x) => x.state === 'draft'), seen = new Set<string>()
        // the second reading is what people have drafted, the third only names what an agent has
        for (const [now, draft, agents] of [[s.item, false, false], [l.length ? apply(t, s.id, s.item, l.filter((x) => !x.agent)) : null, true, false], [l.some((x) => x.agent) ? apply(t, s.id, s.item, l) : null, true, true]] as const) {
          if (now) strings(now, '', (path, text) => {
            for (const url of addressesIn(text)) {
              if (seen.has(`${path} ${url}`)) continue
              seen.add(`${path} ${url}`)
              const x = all.get(url) ?? { places: [], agents: true }
              x.agents &&= agents
              if (x.places.length < PLACES) x.places.push({ type: t.id, id: s.id, exhibition: ex, title: titleOf(t, now, s.id), path, draft })
              all.set(url, x)
            }
          })
        }
      }
    }
  }
  return all
}

/* ------------------------------------------------------------------ asking */
export interface Said { status: number; to: string | null }
type Starter = (url: string, o: { method: string; headers: Record<string, string>; lookup: LookupFunction; agent: false }, got: (r: { statusCode?: number; headers: { location?: string }; destroy(): void }) => void) => { on(e: 'error', f: (x: Error) => void): unknown; end(): void; destroy(e?: Error): void }
/** The only place that calls anybody: one question, without following, and without reading what comes. */
export const askOnce = (url: string, method: 'HEAD' | 'GET', start: Starter = request as never, wait = WAIT_MS) => new Promise<Said>((resolve, reject) => {
  const r = start(url, { method, agent: false, lookup: onlyOpen, headers: { 'user-agent': 'Sutradhar link check', accept: '*/*', ...(method === 'GET' ? { range: 'bytes=0-1023' } : {}) } }, (res) => { clearTimeout(t); resolve({ status: res.statusCode ?? 0, to: res.headers.location ?? null }); res.destroy() })
  const t = setTimeout(() => r.destroy(Object.assign(new Error('too slow'), { code: 'ESLOW' })), wait)
  r.on('error', (e) => { clearTimeout(t); reject(e) }); r.end()
})
let caller: (url: string, method: 'HEAD' | 'GET') => Promise<Said> = askOnce
/** Tests answer in its place. */
export const setCaller = (f?: typeof caller) => { caller = f ?? askOnce }

export interface Found { found: LinkFound; code: number | null; said: string | null; to: string | null }
const sleep = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms))
/** One question a second to a host, whoever leads there. */
export function pacer(apart = APART_MS) {
  const next = new Map<string, number>()
  return { turn: async (url: string) => { const h = new URL(url).hostname, now = Date.now(), at = Math.max(now, next.get(h) ?? 0); next.set(h, at + apart); if (at > now) await sleep(at - now) }, rest: () => sleep(Math.max(0, ...[...next.values()].map((t) => t - Date.now()))) }
}
export async function look(address: string, turn: (url: string) => Promise<void>, end = Date.now() + LINK_MS): Promise<Found> {
  const not = (found: LinkFound, said: string, code: number | null = null): Found => ({ found, code, said, to: null })
  let last = not('none', 'No answer.')
  for (const method of ['HEAD', 'GET'] as const) {
    let url = address, forGood = false
    for (let hop = 0; ; hop++) {
      const why = unfit(url)
      if (why) return not('skipped', hop ? `It leads on to another address. ${why}` : why)
      if (Date.now() > end) return not('none', 'It took too long.')
      await turn(url)
      let r: Said
      try { r = await caller(url, method) } catch (e) {
        const code = (e as { code?: string }).code ?? ''
        if (code === 'EINSIDE') return not('skipped', `${hop ? 'It leads on to a name that' : 'Its name'} belongs to no address of the open net, so it is not looked at.`)
        last = /CERT|SELF_SIGNED|ALTNAME|UNABLE_TO/.test(code) ? not('trouble', 'Its certificate is not in order, so browsers warn of it.') : not('none', code === 'ENOTFOUND' ? 'Its name is not known just now.' : code === 'ESLOW' ? 'No answer within five seconds.' : 'No answer.')
        break
      }
      if (r.status >= 300 && r.status < 400 && r.to && r.status !== 304) {
        if (hop >= HOPS) { last = not('trouble', 'It leads on and on.', r.status); break }
        if (!URL.canParse(r.to, url)) { last = not('trouble', 'It leads on to something that is no address.', r.status); break }
        // only when every step so far was for good is the new address the right one to write down
        forGood = (hop === 0 || forGood) && (r.status === 301 || r.status === 308)
        const to = new URL(r.to, url); to.hash = ''; url = to.href
        continue
      }
      if (r.status < 400 && r.status >= 200) return forGood && url !== address ? { found: 'moved', code: r.status, said: 'It has moved for good.', to: url.slice(0, 2000) } : { found: 'ok', code: r.status, said: null, to: null }
      last = r.status === 404 || r.status === 410 ? not('dead', 'The site says that this page is not there.', r.status) : r.status >= 500 || r.status < 200 ? not('trouble', 'The site has trouble just now.', r.status) : not('refused', 'The site answers, but does not show the page to a program.', r.status)
      break
    }
  }
  return last
}

/* ------------------------------------------------------------------ a check */
/** One at a time in a museum. The one before goes. In a transaction. */
export async function startCheck(q: Q, m: MuseumInfo, a: Pick<Actor, 'id' | 'email' | 'agent'>): Promise<string> {
  await q.query('SELECT pg_advisory_xact_lock($1, hashtext($2))', [72_2709, m.id])
  if (await q.one("SELECT 1 FROM sd_link_checks WHERE museum = $1 AND state IN ('waiting', 'running')", [m.id])) return clash('The links are being looked at already.')
  const all = [...(await gather(q, m))], rows = all.slice(0, MOST).map(([url, x]) => { const why = unfit(url) ?? (x.agents ? 'An agent has written it, and nobody has published it yet, so it is not looked at.' : null); return { url, places: x.places, found: why && 'skipped', said: why } }), id = randomUUID(), at = nowIso()
  await q.run('DELETE FROM sd_link_checks WHERE museum = $1', [m.id])
  await q.run('INSERT INTO sd_link_checks (id, museum, state, by_email, at, left_out) VALUES ($1, $2, $3, $4, $5, $6)', [id, m.id, 'waiting', a.email, at, all.length - rows.length])
  await q.run('INSERT INTO sd_links_seen (check_id, museum, url, places, found, said) SELECT $1, $2, x.url, x.places, x.found, x.said FROM jsonb_to_recordset($3::jsonb) AS x(url text, places jsonb, found text, said text)', [id, m.id, json(rows)])
  await log(q, m.id, a, 'links', `Had the links looked at: ${rows.length} ${rows.length === 1 ? 'address' : 'addresses'}`)
  return id
}
/** What waits or was cut off, of every museum: one server at a time, so that no host is asked by two. */
export const goOnWithLinks = async (db: Db, most = ROUND_MS): Promise<number> => (await alone(db, 'links', () => round(db, Date.now() + most))) ?? 0
async function round(db: Db, stop: number): Promise<number> {
  const pace = pacer()
  let n = 0
  while (Date.now() < stop) {
    const k = await db.one<{ id: string }>("UPDATE sd_link_checks SET state = 'running' WHERE id = (SELECT id FROM sd_link_checks WHERE state IN ('waiting', 'running') ORDER BY at, id LIMIT 1) AND state IN ('waiting', 'running') RETURNING id")
    if (!k) break
    const left = await db.query<{ url: string }>('SELECT url FROM sd_links_seen WHERE check_id = $1 AND found IS NULL ORDER BY url', [k.id]), hosts = [...Map.groupBy(left, (l) => new URL(l.url).hostname).values()]
    let stopped = false
    await Promise.all(Array.from({ length: HOSTS }, async () => {
      for (let h = hosts.shift(); h; h = hosts.shift()) for (const { url } of h) {
        if (stopped || Date.now() > stop) return
        // stopped by a person, or gone for a new one
        if (!(await db.one("SELECT 1 FROM sd_link_checks WHERE id = $1 AND state = 'running'", [k.id]))) { stopped = true; return }
        const f = await look(url, pace.turn)
        await db.run('UPDATE sd_links_seen SET found = $3, code = $4, said = $5, leads_to = $6, at = $7 WHERE check_id = $1 AND url = $2', [k.id, url, f.found, f.code, f.said, f.to, nowIso()])
        n++
      }
    }))
    await db.run("UPDATE sd_link_checks SET state = 'done', ended_at = $2 WHERE id = $1 AND state = 'running' AND NOT EXISTS (SELECT 1 FROM sd_links_seen WHERE check_id = $1 AND found IS NULL)", [k.id, nowIso()])
  }
  // whoever comes next begins with an empty memory of who was asked when
  await pace.rest()
  return n
}

const ORDER: LinkFound[] = ['dead', 'moved', 'trouble', 'refused', 'none', 'skipped', 'ok']
async function answer(q: Q, m: string): Promise<{ check: LinkCheck | null }> {
  const k = await q.one<{ id: string; state: LinkCheck['state']; by_email: string; at: string; ended_at: string | null; left_out: number }>('SELECT * FROM sd_link_checks WHERE museum = $1', [m])
  if (!k) return { check: null }
  const rows = await q.query<{ url: string; places: LinkPlace[]; found: LinkFound | null; code: number | null; said: string | null; leads_to: string | null; at: string | null }>('SELECT url, places, found, code, said, leads_to, at FROM sd_links_seen WHERE check_id = $1 ORDER BY url', [k.id]), rank = (f: LinkFound | null) => (f ? ORDER.indexOf(f) : ORDER.length)
  return { check: {
    id: k.id, state: k.state, by: k.by_email, at: k.at, endedAt: k.ended_at, total: rows.length, looked: rows.filter((r) => r.found).length, leftOut: k.left_out, counts: Object.fromEntries(ORDER.map((f) => [f, rows.filter((r) => r.found === f).length])) as LinkCheck['counts'],
    items: rows.sort((a, b) => rank(a.found) - rank(b.found)).map((r) => ({ url: r.url, found: r.found, code: r.code, said: r.said, to: r.leads_to, at: r.at, places: r.places })),
  } }
}
async function begin(c: Call): Promise<{ check: LinkCheck | null }> {
  working(c)
  await c.db.tx((q) => startCheck(q, c.museum, actorOf(c.who, c.museum.id)))
  await afterAnswer(goOnWithLinks(c.db, SESSION_MS))
  c.status = 201
  return answer(c.db, c.museum.id)
}
async function halt(c: Call): Promise<{ check: LinkCheck | null }> {
  working(c)
  if ((await c.json()).state !== 'stopped') return bad('Send { state: "stopped" }.', 'state')
  if (!(await c.db.run("UPDATE sd_link_checks SET state = 'stopped', ended_at = $2 WHERE museum = $1 AND state IN ('waiting', 'running')", [c.museum.id, nowIso()]))) return notFound('No links are being looked at.')
  await log(c.db, c.museum.id, actorOf(c.who, c.museum.id), 'links', 'Stopped looking at the links')
  return answer(c.db, c.museum.id)
}
const P = '/museums/:m/links'
export const linkRoutes: Route[] = [
  { method: 'GET', path: P, for: 'read', agents: 'never', writes: null, run: (c) => answer(c.db, c.museum.id) },
  { method: 'POST', path: P, for: 'read', agents: 'never', writes: 'links', run: begin },
  { method: 'PATCH', path: P, for: 'read', agents: 'never', writes: 'links', run: halt },
]
