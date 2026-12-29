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
/** Faults the museum's own pages reported from visitors' browsers: in the last day, and on a day of the week before. Only counted; no line of them is read. */
export async function faultsOf(q: Q, m: string): Promise<{ day: number; usual: number }> {
  const at = Date.now(), r = (await q.one<{ day: number | string; week: number | string }>('SELECT count(*) FILTER (WHERE created_at >= $2) AS day, count(*) FILTER (WHERE created_at < $2) AS week FROM client_errors WHERE site = $1 AND created_at >= $3', [m, at - DAY, at - 8 * DAY]))!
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
    if (f.day >= MANY && f.day >= f.usual * TIMES) await tell(m.id, 'broken', 'faults', `Something breaks at visitors: ${f.day} faults in a day, usually about ${Math.round(f.usual)}. The museum’s own studio lists them`)
  }
  return n
}
/** For the scheduler. */
export const forgetPace = (db: Db) => db.run('DELETE FROM sd_pace WHERE day < $1::date', [day(Date.now() - KEPT * DAY)])

export const paceRoutes: Route[] = [
  { method: 'POST', path: '/v1/museums/:id/pace', for: 'open', agents: 'never', writes: 'pace', run: take },
  { method: 'GET', path: '/museums/:m/pace', for: 'figures', agents: 'read', writes: null, run: async (c): Promise<Pace> => ({ rooms: await paceOf(c.db, c.museum) }) },
]
