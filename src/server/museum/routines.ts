/** Jobs of the museum's own agent that begin by themselves: at a time, or when something has happened. Each is asked for by the person who set it last, with the rights that person has then. */
import 'server-only'
import { randomUUID } from 'node:crypto'
import type { Routine, RoutineWhen } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { NOT_HELD } from '../agent/stop'
import { readyRun } from '../agent/own'
import { rightsOf } from '../auth/access'
import { toSignedIn, type UserRow } from '../auth/session'
import { json, nowIso, type Db, type Q } from '../db'
import { bad, HttpError, notFound } from '../errors'
import { startCheck } from './links'
import { actorOf, log } from './log'
import { findMuseum } from './registry'

const DAY = 86_400_000, HOUR = 3_600_000, INDIA = 5.5 * HOUR, MOST = 20
type Event = Extract<RoutineWhen, { event: string }>['event']
/** What it does is kept beside when. */
type Begins = RoutineWhen & { does?: 'links' }
const whenOf = ({ does: _, ...when }: Begins) => when as RoutineWhen
interface Row { id: string; museum: string; name: string; request: string; begins: Begins; cost_limit: number | string; is_on: boolean; person: string; by_email: string; next: string | null; upto: string; tried: string | null; last_job: string | null; last_at: string | null; failed: string | null }
const toRoutine = (r: Row): Routine => ({ id: r.id, does: r.begins.does ?? 'agent', name: r.name, request: r.request, when: whenOf(r.begins), limit: Number(r.cost_limit), on: r.is_on, by: r.by_email, next: r.is_on ? r.next : null, last: r.last_job ? { job: r.last_job, at: r.last_at! } : null, failed: r.failed })

/** The first time after `now`, by India's clock, which has no summer time. null: never again, or on an event. */
export function nextOf(w: RoutineWhen, now: number): string | null {
  if ('event' in w) return null
  const at = (day: number) => { const [h, m] = w.at.split(':').map(Number); return day * DAY + h * HOUR + m * 60_000 - INDIA }, iso = (t: number) => new Date(t).toISOString()
  if ('on' in w) { const t = at(Date.parse(`${w.on}T00:00:00Z`) / DAY); return t > now ? iso(t) : null }
  const today = Math.floor((now + INDIA) / DAY)
  // the first of January 1970 was a Thursday; Monday is 1
  for (let d = today; ; d++) if (at(d) > now && (w.every === 'day' || ((d + 3) % 7) + 1 === w.day)) return iso(at(d))
}
function readWhen(v: unknown): RoutineWhen {
  const w = (typeof v === 'object' && v !== null ? v : {}) as Record<string, unknown>, at = typeof w.at === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(w.at) ? w.at : null
  if (w.event === 'point' || w.event === 'comment' || w.event === 'published') return { event: w.event }
  if (!at) return bad('At what time? For example 09:30.', 'when')
  if (w.every === 'day') return { every: 'day', at }
  if (w.every === 'week') return Number.isInteger(w.day) && (w.day as number) >= 1 && (w.day as number) <= 7 ? { every: 'week', day: w.day as 1, at } : bad('On which day of the week? 1 is Monday.', 'when')
  if (typeof w.on === 'string' && /^\d{4}-\d\d-\d\d$/.test(w.on) && Number.isFinite(Date.parse(`${w.on}T00:00:00Z`)) && new Date(`${w.on}T00:00:00Z`).toISOString().startsWith(w.on)) return { on: w.on, at }
  return bad('Every day, every week, on a day, or on an event?', 'when')
}
const text = (v: unknown, field: string, most: number) => (typeof v === 'string' && v.trim() && v.trim().length <= most ? v.trim() : bad(`Between 1 and ${most} letters.`, field))

const list = async (c: Call): Promise<{ items: Routine[] }> => ({ items: (await c.db.query<Row>('SELECT * FROM sd_routines WHERE museum = $1 ORDER BY at, id', [c.museum.id])).map(toRoutine) })
async function save(c: Call): Promise<Routine> {
  const b = await c.json(), a = actorOf(c.who, c.museum.id), m = c.museum.id
  const r = await c.db.tx(async (q) => {
    await q.query('SELECT pg_advisory_xact_lock($1, hashtext($2))', [72_2708, m])
    const was = c.params.id ? ((await q.one<Row>('SELECT * FROM sd_routines WHERE museum = $1 AND id = $2 FOR UPDATE', [m, c.params.id])) ?? notFound('There is no such planned job.')) : null
    if (!was && (await q.one<{ n: number }>('SELECT count(*) AS n FROM sd_routines WHERE museum = $1', [m]))!.n >= MOST) return bad(`At most ${MOST} in a museum.`)
    const of = <T>(k: string, read: (v: unknown) => T, old: T | undefined): T => (b[k] === undefined && old !== undefined ? old : read(b[k]))
    const begins = of('when', readWhen, was ? whenOf(was.begins) : undefined), on = of('on', (v) => (v === undefined || typeof v === 'boolean' ? v !== false : bad('Send true or false.', 'on')), was?.is_on), now = Date.now(), next = nextOf(begins, now)
    if (on && !('event' in begins) && !next) return bad('That day and time have passed.', 'when')
    const does = of('does', (v) => (v === undefined || v === 'agent' ? 'agent' as const : v === 'links' ? v : bad('“agent” or “links”.', 'does')), was ? was.begins.does ?? 'agent' : undefined), links = does === 'links'
    const row = (await q.one<Row>(`INSERT INTO sd_routines (id, museum, name, request, begins, cost_limit, is_on, person, by_email, next, upto, at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $11)
      ON CONFLICT (id) DO UPDATE SET name = excluded.name, request = excluded.request, begins = excluded.begins, cost_limit = excluded.cost_limit, is_on = excluded.is_on, person = excluded.person, by_email = excluded.by_email, next = excluded.next, failed = NULL, tried = NULL,
        upto = CASE WHEN sd_routines.is_on AND sd_routines.begins = excluded.begins THEN sd_routines.upto ELSE excluded.upto END RETURNING *`,
      [was?.id ?? randomUUID(), m, of('name', (v) => text(v, 'name', 80), was?.name), links ? '' : of('request', (v) => text(v, 'request', 6000), was?.request || undefined), json(links ? { ...begins, does } : begins), links ? 0 : of('limit', (v) => (typeof v === 'number' && v > 0 && v <= 100_000 ? v : bad('What may it cost each time, in rupees?', 'limit')), Number(was?.cost_limit) || undefined), on, a.id, a.email, next, nowIso()]))!
    await log(q, m, a, 'job', `${was ? 'Changed' : 'Made'} the planned job “${row.name}”${row.is_on ? '' : ', which is off'}`, { kind: 'routine', id: row.id })
    return row
  })
  if (!c.params.id) c.status = 201
  return toRoutine(r)
}
async function drop(c: Call): Promise<{ ok: true }> {
  const r = (await c.db.one<{ name: string }>('DELETE FROM sd_routines WHERE museum = $1 AND id = $2 RETURNING name', [c.museum.id, c.params.id])) ?? notFound('There is no such planned job.')
  await log(c.db, c.museum.id, actorOf(c.who, c.museum.id), 'job', `Took away the planned job “${r.name}”`, { kind: 'routine', id: c.params.id })
  return { ok: true }
}

/** Since a time, the newest last. Only ids: the words of visitors are read by a tool, if an owner has allowed it. A point an agent made begins nothing, or an agent could set itself going. */
const NEWS: Record<Event, { sql: string; one: string; many: string }> = {
  point: { sql: 'SELECT id, at FROM sd_points WHERE museum = $1 AND at > $2 AND at <= $3 AND agent IS NULL', one: 'point', many: 'points' },
  comment: { sql: 'SELECT id, created_at AS at FROM comments WHERE site = $1 AND created_at > $2 AND created_at <= $3', one: 'comment', many: 'comments' },
  published: { sql: "SELECT number::text AS id, at FROM sd_batches WHERE museum = $1 AND at > $2 AND at <= $3 AND state = 'published'", one: 'publication', many: 'publications' },
}
/** For the scheduler. One that is missed comes once, late, and not as often as it was missed. */
export async function beginRoutines(db: Db): Promise<number> {
  const hour = new Date(Date.now() - HOUR).toISOString()
  const due = await db.query<{ id: string }>(`SELECT r.id FROM sd_routines r WHERE r.is_on AND (r.begins->>'does' = 'links' OR ${NOT_HELD('r.museum')}) AND (r.next <= $1 OR (r.begins->>'event' IS NOT NULL AND (r.tried IS NULL OR r.tried < $2)
    AND NOT EXISTS (SELECT 1 FROM sd_jobs j WHERE j.id = r.last_job AND j.state IN ('waiting', 'running', 'paused')))) ORDER BY r.next NULLS LAST, r.tried NULLS FIRST, r.id LIMIT 50`, [nowIso(), hour])
  let n = 0
  for (const { id } of due) if (await begin(db, id)) n++
  return n
}
async function begin(db: Db, id: string): Promise<boolean> {
  const now = Date.now(), mine = (q: Q) => q.one<Row>('SELECT * FROM sd_routines WHERE id = $1 AND is_on FOR UPDATE SKIP LOCKED', [id])
  // two callers at once: the second finds it already moved on
  const still = (r: Row | undefined): r is Row => !!r && ('event' in r.begins ? !r.tried || Date.parse(r.tried) < now - HOUR : !!r.next && Date.parse(r.next) <= now)
  const on = (q: Q, r: Row, more: string, p: unknown[]) => { const next = nextOf(r.begins, now); return q.run(`UPDATE sd_routines SET next = $2, tried = $3, is_on = is_on AND $4, ${more} WHERE id = $1`, [id, next, new Date(now).toISOString(), 'event' in r.begins || next !== null, ...(p as string[])]) }
  try {
    return await db.tx(async (q) => {
      const r = await mine(q)
      if (!still(r)) return false
      // rows saved in this very moment by a longer transaction come next time
      const upto = new Date(now - 5000).toISOString(), kind = 'event' in r.begins ? NEWS[r.begins.event] : null, news = kind ? await q.query<{ id: string }>(`${kind.sql} ORDER BY at, id`, [r.museum, r.upto, upto]) : []
      if (kind && !news.length) return false
      const u = await q.one<UserRow>('SELECT * FROM users WHERE id = $1', [r.person])
      if (!u || !(await rightsOf(q, toSignedIn(u))).in(r.museum).rights.includes('settings')) throw new HttpError(403, 'not_allowed', `${r.by_email} set this and may not do so here any more. Somebody who may has to save it again.`)
      if (r.begins.does === 'links') {
        const check = await startCheck(q, await findMuseum(q, r.museum), { id: r.person, email: r.by_email, agent: null })
        await on(q, r, 'last_job = $5, last_at = $6, failed = NULL, upto = $7', [check, nowIso(), upto])
        return true
      }
      const job = randomUUID(), at = nowIso(), said = kind ? `${r.request}\n\nThis began because of ${news.length} new ${news.length === 1 ? kind.one : kind.many}: ${news.slice(-50).map((x) => x.id).join(', ')}${news.length > 50 ? ' (the newest 50)' : ''}` : r.request
      await q.run("INSERT INTO sd_jobs (id, museum, request, cost_limit, by_email, at, updated_at, own) VALUES ($1, $2, $3, $4, $5, $6, $6, true)", [job, r.museum, said, r.cost_limit, r.by_email, at])
      await readyRun(q, r.museum, job, r.person, { by: 'person', who: r.by_email, at, text: said }, true)
      await on(q, r, 'last_job = $5, last_at = $6, failed = NULL, upto = $7', [job, at, upto])
      await log(q, r.museum, { id: r.person, email: r.by_email, agent: null }, 'job', `The planned job “${r.name}” began`, { kind: 'job', id: job })
      return true
    })
  } catch (e) {
    if (!(e instanceof HttpError)) { console.error('[sutradhar] a planned job did not begin:', (e as { code?: string }).code ?? (e as Error).stack); return false }
    // held meanwhile: it waits, and begins when they may go on
    if (e.code === 'stopped') return false
    await db.tx(async (q) => { const r = await mine(q); if (still(r)) await on(q, r, 'failed = $5', [e.message]) })
    return false
  }
}
const P = '/museums/:m/routines'
export const routineRoutes: Route[] = [
  { method: 'GET', path: P, for: 'read', agents: 'never', writes: null, run: list },
  { method: 'POST', path: P, for: 'settings', agents: 'never', fresh: true, writes: 'jobs', run: save },
  { method: 'PATCH', path: `${P}/:id`, for: 'settings', agents: 'never', fresh: true, writes: 'jobs', run: save },
  { method: 'DELETE', path: `${P}/:id`, for: 'settings', agents: 'never', writes: 'jobs', run: drop },
]
