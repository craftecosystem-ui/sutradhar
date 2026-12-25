/**
 * Are the words that a maker took back gone from the site itself? For a museum that can only be looked at, what we keep is not proof of what
 * visitors read. So Sutradhar asks the site, as any visitor would, for the texts it gives out, and says what it found beside a person's own look.
 * It never closes the task: only a person does. What could not be read is never "gone".
 */
import 'server-only'
import { request } from 'node:https'
import type { StoryLook } from '@/shared/types'
import type { Call } from '../api/call'
import { config } from '../config'
import { json, nowIso, type Db, type Q } from '../db'
import { clash, notFound } from '../errors'
import { goneOf, type EndRow, type Gone, type PlaceRow } from './consent'
import { lockMuseum } from './drafts'
import { pacer, unfit } from './links'
import { actorOf, log } from './log'
import { onlyOpen } from './outside'
import { findMuseum, type MuseumInfo } from './registry'
import { partOf } from './release'

const WAIT_MS = 5000, BODY_MS = 10_000, BYTES = 16 * 1024 * 1024, SHOWN = 20, AT_ONCE = 20, ROUND_MS = 25_000, LOOK_MS = 15_000
/** One address of a museum's site: no cookie, no key, no way on to another address, and never inside our own network. */
const fetchJson = (url: string) => new Promise<unknown>((resolve, reject) => {
  // with a database of its own, on somebody's computer or in tests, it is not the site's
  if (!config.live) return reject(new Error('not from here'))
  let t: ReturnType<typeof setTimeout>
  const no = (why: string) => { clearTimeout(t); reject(new Error(why)); r.destroy() }
  const r = request(url, { method: 'GET', agent: false, lookup: onlyOpen, headers: { 'user-agent': 'Sutradhar', accept: 'application/json', 'accept-encoding': 'identity' } }, (res) => {
    const parts: Buffer[] = []
    let n = 0
    res.on('error', () => no('cut off'))
    if (res.statusCode !== 200) return no(`status ${res.statusCode}`)
    clearTimeout(t); t = setTimeout(() => no('too slow'), BODY_MS)
    res.on('data', (b: Buffer) => { n += b.length; if (n > BYTES) no('too much'); else parts.push(b) })
    res.on('end', () => { clearTimeout(t); try { resolve(JSON.parse(Buffer.concat(parts).toString('utf8'))) } catch { reject(new Error('no JSON')) } })
  })
  t = setTimeout(() => no('too slow'), WAIT_MS)
  r.on('error', () => no('no answer')); r.end()
})
let reader = fetchJson
/** Tests answer in its place. */
export const setReader = (f?: typeof fetchJson) => { reader = f ?? fetchJson }

/** Where the site gives out what stands at a place. */
function addressOf(m: MuseumInfo, p: PlaceRow, slugs: ReadonlyMap<string, string>): string | null {
  const t = m.manifest?.types.find((x) => x.id === p.type), ex = p.exhibition ?? (t?.store.table === 'exhibitions' ? p.item : null), slug = ex && slugs.get(ex)
  if (!t || !m.address) return null
  const at = (path: string) => `${m.address!.replace(/\/$/, '')}${path}`
  if (t.store.table === 'market_listings') return at('/api/market')
  if (t.store.table === 'artisans') return at('/api/artisans')
  if (!slug) return null
  return at(`${partOf(m, t) ? '/api/stone/content' : t.store.table === 'exhibitions' && !p.exhibition ? '/api/exhibitions' : '/api/content'}${t.store.table === 'exhibitions' && !p.exhibition ? '' : `?exhibition=${encodeURIComponent(slug)}`}`)
}
/** Is a record in what the site gave, and where in it do words of the story stand? `free`: places of which a person has said that they are not from it. */
function search(gone: Gone, story: string, content: unknown, ids: ReadonlySet<string>, free: ReadonlySet<string>): { have: Set<string>; found: string[] } {
  const have = new Set<string>(), found = new Set<string>()
  const go = (v: unknown, path: string, rec: string | null, at: string) => {
    // in the record itself a short text counts too; elsewhere it may be anybody's
    if (typeof v === 'string') { if (gone.of(v, rec !== null && ids.has(rec), story) && !free.has(`${rec} ${at}`)) found.add(path) }
    else if (Array.isArray(v)) v.forEach((x, i) => go(x, `${path}[${i}]`, rec, `${at}[${i}]`))
    else if (v && typeof v === 'object') {
      const id = (v as { id?: unknown }).id, own = typeof id === 'string' && (ids.has(id) || rec === null)
      if (own && ids.has(id)) have.add(id)
      for (const [k, x] of Object.entries(v)) go(x, path ? `${path}.${k}` : k, own ? id : rec, own || !at ? k : `${at}.${k}`)
    }
  }
  go(content, '', null, '')
  return { have, found: [...found] }
}
type Read = (url: string) => Promise<unknown>
/** Each address once, however many stories came from it, one a second at one site, and none begun after `end`: what is left was not read. */
const reading = (end = Date.now() + LOOK_MS): Read => { const pace = pacer(), had = new Map<string, Promise<unknown>>(); return (url) => { const x = had.get(url) ?? (Date.now() > end ? Promise.reject(new Error('no time left')) : pace.turn(url)).then(() => reader(url)); had.set(url, x); return x } }
async function lookAt(q: Q, m: MuseumInfo, story: string, read: Read): Promise<StoryLook> {
  const gone = await goneOf(q, m.id), places = gone?.places.filter((p) => p.story === story && p.answer === 'yes') ?? [], slugs = new Map((await q.query<{ id: string; slug: string }>('SELECT id, slug FROM exhibitions WHERE site = $1', [m.id])).map((x) => [x.id, x.slug]))
  const free = new Set(gone?.places.filter((p) => p.story === story && p.answer === 'no').map((p) => `${p.item} ${p.path}`))
  const by = new Map<string, PlaceRow[]>(), missing = new Set<string>(), found: StoryLook['found'] = []
  for (const p of places) { const url = addressOf(m, p, slugs); if (!url || unfit(url)) missing.add(p.title); else by.set(url, [...(by.get(url) ?? []), p]) }
  for (const [url, list] of by) {
    let content: unknown
    try { content = await read(url) } catch { for (const p of list) missing.add(p.title); continue }
    // texts of an exhibition have no id of their own in it
    const named = list.filter((p) => m.manifest?.types.find((t) => t.id === p.type)?.many), s = search(gone!, story, content, new Set(named.map((p) => p.item)), free)
    found.push(...s.found.map((path) => ({ url, path })))
    for (const p of list) if (!content || typeof content !== 'object' || (named.includes(p) && !s.have.has(p.item))) missing.add(p.title)
  }
  const unread = !places.length || missing.size ? `Not everything could be read there${missing.size ? `: ${[...missing].map((x) => `“${x}”`).join(', ')}` : ''}. Please look yourself.` : null
  return { at: nowIso(), state: found.length ? 'found' : unread ? 'unread' : 'gone', found: found.slice(0, SHOWN), said: unread }
}
interface CheckRow { story: string; museum: string; since: string; looked: StoryLook | null; confirmed_by: string | null; confirmed_at: string | null }
/** What waits here for a person's look, and what Sutradhar found meanwhile. */
export const openChecks = async (q: Q, museum: string) => new Map((await q.query<CheckRow>('SELECT * FROM sd_site_checks WHERE museum = $1 AND confirmed_at IS NULL', [museum])).map((x) => [x.story, x.looked]))
const keepLook = async (db: Db, m: MuseumInfo, k: Pick<CheckRow, 'story' | 'since'>, read: Read) => {
  const l = await lookAt(db, m, k.story, read)
  // taken off again meanwhile: then this look was before it
  await db.run('UPDATE sd_site_checks SET looked = $3 WHERE story = $1 AND since = $2 AND confirmed_at IS NULL', [k.story, k.since, json(l)])
  return l
}
/** What still waits, of which nothing is left to be taken off. */
async function waits(q: Q, museum: string, story: string, lock = '') {
  const k = (await q.one<CheckRow>(`SELECT * FROM sd_site_checks WHERE museum = $1 AND story = $2${lock}`, [museum, story])) ?? notFound('No such story waits for a look at the site.')
  if (k.confirmed_at) return clash(`${k.confirmed_by} has confirmed it already.`)
  if (await q.one("SELECT 1 FROM sd_story_places WHERE museum = $1 AND story = $2 AND answer = 'yes' AND cleared_at IS NULL LIMIT 1", [museum, story])) return clash('It has to be taken off first.')
  return k
}
/** POST …/stories/:id/look: Sutradhar looks at the site now. */
export async function lookNow(c: Call): Promise<StoryLook> { return keepLook(c.db, c.museum, await waits(c.db, c.museum.id, c.params.id), reading()) }
const told = (l: StoryLook | null) => (!l ? 'Sutradhar has not looked itself.' : `Sutradhar’s own look on ${l.at.slice(0, 16).replace('T', ' ')} UTC: ${l.state === 'found' ? `still found at ${l.found.map((f) => `${f.url} (${f.path})`).join(', ')}` : l.state === 'gone' ? 'not found any more' : 'not everything could be read'}.`)
/** POST …/stories/:id/confirm: a person has looked at the site, and the words are gone. What Sutradhar found does not decide, and stands beside it. */
export async function confirm(c: Call): Promise<{ ok: true }> {
  const m = c.museum, a = actorOf(c.who, m.id)
  await c.db.tx(async (q) => {
    await lockMuseum(q, m.id)
    const k = await waits(q, m.id, c.params.id, ' FOR UPDATE'), e = (await q.one<EndRow>('SELECT * FROM sd_story_ends WHERE story = $1', [k.story]))!
    await q.run('UPDATE sd_site_checks SET confirmed_by = $2, confirmed_at = $3 WHERE story = $1', [k.story, a.email, nowIso()])
    await log(q, m.id, a, 'story', `Looked at the site of ${m.name} and confirmed that what came from the story “${e.title}” is gone. ${told(k.looked)}`, { kind: 'story', id: k.story })
  })
  return { ok: true }
}
/** For the scheduler: what waits for a person is looked at again once an hour. */
export async function looksDue(db: Db): Promise<number> {
  const due = await db.query<CheckRow>(`SELECT k.* FROM sd_site_checks k WHERE k.confirmed_at IS NULL AND (k.looked IS NULL OR (k.looked->>'at')::timestamptz < now() - interval '1 hour')
    AND NOT EXISTS (SELECT 1 FROM sd_story_places p WHERE p.story = k.story AND p.answer = 'yes' AND p.cleared_at IS NULL) ORDER BY k.looked->>'at' NULLS FIRST, k.story LIMIT ${AT_ONCE}`)
  const stop = Date.now() + ROUND_MS, read = reading(stop)
  let n = 0
  for (const k of due) { if (Date.now() > stop) break; await keepLook(db, await findMuseum(db, k.museum), k, read); n++ }
  return n
}
