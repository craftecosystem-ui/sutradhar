/**
 * How fast the rooms are, as visitors' own browsers measure it: a room, the picture quality in use, and the middle time between
 * two pictures. Only how often a class of milliseconds was seen on a day is kept: no visit, no address, no device.
 *
 * Anybody can send numbers here. So they are looked at by people and may warn before publishing, but never stop anything.
 */
import 'server-only'
import type { Problem } from '@/shared/manifest'
import { TIERS, type Pace, type PaceRoom, type Tier } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { limiter } from '../auth/limit'
import type { Db, Q } from '../db'
import { log } from './log'
import { findMuseum, museums, type MuseumInfo } from './registry'

const DAY = 86400_000, NOW = 7, BEFORE = 28, ENOUGH = 20, KEPT = 400
const day = (t: number) => new Date(t + 5.5 * 3600_000).toISOString().slice(0, 10)
/** To one millisecond where a picture is smooth, in larger steps where it is not. */
const classOf = (ms: number) => (ms <= 40 ? Math.round(ms) : ms <= 100 ? Math.round(ms / 5) * 5 : Math.round(ms / 50) * 50)
const gate = limiter(1200, 60_000)
const nothing = () => new Response(null, { status: 204, headers: { 'cache-control': 'private, no-store' } })

/** Whatever does not fit is dropped without a word: a visitor's page has no use for the reason. */
async function take(c: Call): Promise<Response> {
  const id = c.params.id, b = await c.json(1024, true).catch(() => ({}) as Record<string, unknown>), ms = b.ms
  if (typeof ms !== 'number' || !(ms >= 2 && ms <= 1000) || !TIERS.includes(b.tier as Tier) || !gate(id)) return nothing()
  const m = await findMuseum(c.db, id).catch(() => null)
  if (m?.manifest?.rooms.some((r) => r.id === b.room)) await c.db.run('INSERT INTO sd_pace (museum, day, room, tier, ms, n) VALUES ($1, $2, $3, $4, $5, 1) ON CONFLICT (museum, day, room, tier, ms) DO UPDATE SET n = sd_pace.n + 1', [m.id, day(Date.now()), b.room as string, b.tier as Tier, classOf(ms)])
  return nothing()
}

const middle = (l: { ms: number; n: number }[]) => { const all = l.reduce((n, x) => n + x.n, 0); let seen = 0; for (const x of l) { seen += x.n; if (seen * 2 >= all) return x.ms } return 0 }
/** The last seven days beside the four weeks before them. */
export async function paceOf(q: Q, m: MuseumInfo): Promise<PaceRoom[]> {
  const cut = day(Date.now() - NOW * DAY), rows = await q.query<{ room: string; tier: Tier; ms: number; now: boolean; n: number }>('SELECT room, tier, ms, day > $2::date AS now, sum(n)::integer AS n FROM sd_pace WHERE museum = $1 AND day > $3::date GROUP BY 1, 2, 3, 4 ORDER BY ms', [m.id, cut, day(Date.now() - (NOW + BEFORE) * DAY)])
  const out: PaceRoom[] = []
  for (const r of m.manifest?.rooms ?? []) for (const tier of TIERS) {
    const mine = rows.filter((x) => x.room === r.id && x.tier === tier), a = mine.filter((x) => x.now), b = mine.filter((x) => !x.now), count = (l: typeof mine) => l.reduce((n, x) => n + x.n, 0)
    if (!mine.length) continue
    const now = a.length ? middle(a) : null, before = b.length ? middle(b) : null
    out.push({ room: r.id, name: r.name, tier, now, before, measured: count(a), measuredBefore: count(b), slower: now !== null && before !== null && count(a) >= ENOUGH && count(b) >= ENOUGH && now >= before * 1.25 && now - before >= 3 })
  }
  return out
}
export const hasPace = async (q: Q, m: string) => !!(await q.one('SELECT 1 FROM sd_pace WHERE museum = $1 AND day > $2::date LIMIT 1', [m, day(Date.now() - (NOW + BEFORE) * DAY)]))
/** For a publication, when an owner has asked to be told. */
export async function slowerRooms(q: Q, m: MuseumInfo): Promise<Problem[]> {
  return (await paceOf(q, m)).filter((r) => r.slower).map((r) => ({ level: 'warn', on: 'collection', message: `“${r.name}” has become slower for visitors with ${r.tier} quality: ${r.now} ms for a picture in the last week, ${r.before} ms before.` }))
}
/** Faults of a day at which somebody is told, and how many times more than on a usual day of the week before. */
const MANY = 20, TIMES = 3
/** Two notices every browser gives by itself when a page is laid out anew: nothing is broken, nobody sees anything. Whole messages only, so that nothing else hides behind them. */
export const NOTICE = '^(uncaught )?(error: )?ResizeObserver loop (completed with undelivered notifications|limit exceeded)\\.?$'
/** Our own test browser, which walks through the live museums: it says so itself, and is no visitor. */
export const OURS = '%HeadlessChrome%'
/** What a message means, in plain words, and what to do. A visitor's page sent the message, and anybody can: it is sorted here, and never quoted, stored or sent on. */
const SORTS: [string, RegExp, string, string][] = [
  ['picture', /webgl|context ?lost|gpu|shader/i, 'the browser lost its 3D picture', 'look on which devices it happened, and walk through the museum on one like them'],
  ['memory', /out of memory|allocation failed|invalid array (buffer )?length/i, 'the device ran out of memory', 'look on which devices it happened, and walk through the museum on one like them'],
  ['program', /chunk|dynamically imported module|importing a module/i, 'a part of the museum’s program did not arrive', 'open the museum in a new window: after a release this often passes by itself. If it stays, tell who looks after the program'],
  ['thing', /\.(glb|gltf|ktx2?|png|jpe?g|webp|avif|hdr|exr)\b|texture|could not load|failed to load/i, 'a work or a picture did not load', 'look which one, and put its file in again'],
  ['network', /failed to fetch|networkerror|load failed|network ?(request|error)|timed? ?out|abort/i, 'the network failed while something was loading', 'open the museum yourself: if it comes up, wait a day. If not, tell who looks after the program'],
  ['sound', /play\(\)|notallowederror|audio|decode/i, 'a sound or a film did not play', 'look which one, and play it in the museum'],
]
const OTHER = ['other', 'the museum’s program stumbled', 'show the first in the list to who looks after the program'] as const
const sortOf = (kind: string, message: string) => { const s = SORTS.find(([id, is]) => (id === 'picture' && kind === 'webgl') || is.test(message)); return s ? ([s[0], s[2], s[3]] as const) : OTHER }
/** A museum keeps no more of the same fault than this (PER_GROUP in its errors.ts): at that many there may have been more. */
const KEPT_ALIKE = 50, VISIT = 30 * 60_000, READ = 5000
export interface Fault { id: string; words: string; next: string; times: number; visits: number; more: boolean }
/** The fault seen most often in the last day. No visit is written down with a fault: those of the same kind of device within half an hour of each other count as one. */
export async function mostly(q: Q, m: string): Promise<Fault | null> {
  const rows = await q.query<{ fingerprint: string; kind: string; message: string; device: string; created_at: number | string }>("SELECT fingerprint, kind, message, concat_ws('|', ua, gpu, tier) AS device, created_at FROM client_errors WHERE site = $1 AND created_at >= $2 AND message !~* $3 AND (ua IS NULL OR ua NOT LIKE $5) ORDER BY created_at DESC LIMIT $4", [m, Date.now() - DAY, NOTICE, READ, OURS])
  const by = new Map<string, Fault & { last: Map<string, number>; alike: Map<string, number> }>()
  for (const r of rows.reverse()) {
    const [id, words, next] = sortOf(r.kind, r.message), at = Number(r.created_at), f = by.get(id) ?? { id, words, next, times: 0, visits: 0, more: false, last: new Map(), alike: new Map() }, n = (f.alike.get(r.fingerprint) ?? 0) + 1
    by.set(id, f); f.times++; f.alike.set(r.fingerprint, n); f.more ||= n >= KEPT_ALIKE
    if (at - (f.last.get(r.device) ?? -Infinity) > VISIT) f.visits++
    f.last.set(r.device, at)
  }
  return [...by.values()].sort((a, b) => b.times - a.times)[0] ?? null
}
/** Faults the museum's own pages reported from visitors' browsers: in the last day, and on a day of the week before. */
export async function faultsOf(q: Q, m: string): Promise<{ day: number; usual: number }> {
  const at = Date.now(), r = (await q.one<{ day: number | string; week: number | string }>('SELECT count(*) FILTER (WHERE created_at >= $2) AS day, count(*) FILTER (WHERE created_at < $2) AS week FROM client_errors WHERE site = $1 AND created_at >= $3 AND message !~* $4 AND (ua IS NULL OR ua NOT LIKE $5)', [m, at - DAY, at - 8 * DAY, NOTICE, OURS]))!
  return { day: Number(r.day), usual: Number(r.week) / 7 }
}
/** For the scheduler: a museum that became slow or breaks at its visitors stands in its log, and so in the e-mails; the same at most once a week. */
export async function tellTrouble(db: Db): Promise<number> {
  let n = 0
  const tell = async (m: string, action: 'slow' | 'broken', item: string, line: string) => {
    if (await db.one("SELECT 1 FROM sd_log WHERE museum = $1 AND action = $2 AND item = $3 AND at > now() - interval '7 days' LIMIT 1", [m, action, item])) return
    await log(db, m, { id: null, email: '', agent: null }, action, line, { kind: 'trouble', id: item }); n++
  }
  for (const m of await museums(db)) {
    for (const r of await paceOf(db, m)) if (r.slower) await tell(m.id, 'slow', `${r.room}/${r.tier}`, `“${r.name}” has become slower for visitors with ${r.tier} quality: ${r.now} ms for a picture in the last week, ${r.before} ms before`)
    const f = await faultsOf(db, m.id)
    const most = f.day >= MANY && f.day >= f.usual * TIMES ? await mostly(db, m.id) : null
    if (most) await tell(m.id, 'broken', most.id, `Something breaks at visitors: ${f.day}${most.more ? ' or more' : ''} faults in a day, usually about ${Math.round(f.usual)}. Most often, ${most.times === 1 ? 'once' : `${most.times} times`} on ${most.visits === 1 ? 'one visit' : `about ${most.visits} visits`}, ${most.words}. What to do: open “Errors” in the museum’s own studio, then ${most.next}`)
  }
  return n
}
/** For the scheduler. */
export const forgetPace = (db: Db) => db.run('DELETE FROM sd_pace WHERE day < $1::date', [day(Date.now() - KEPT * DAY)])

export const paceRoutes: Route[] = [
  { method: 'POST', path: '/v1/museums/:id/pace', for: 'open', agents: 'never', writes: 'pace', run: take },
  { method: 'GET', path: '/museums/:m/pace', for: 'figures', agents: 'read', writes: null, run: async (c): Promise<Pace> => ({ rooms: await paceOf(c.db, c.museum) }) },
]
