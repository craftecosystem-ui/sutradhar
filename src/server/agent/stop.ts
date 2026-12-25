/**
 * One button that holds every agent: the museum's own, those connected from outside, and all work a company is paid for. While it holds,
 * an agent may still look, but changes nothing and costs nothing; what was under way waits where it is, and goes on once it is let go.
 */
import 'server-only'
import type { Stop } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { json, nowIso, type Q } from '../db'
import { bad, HttpError, notAllowed } from '../errors'
import { actorOf, log } from '../museum/log'

const ALL = '*'
interface Row { museum: string; json: { on: boolean; at: string; why: string | null }; updated_by: string | null }
async function stopOf(q: Q, museum: string): Promise<Stop> {
  const rows = await q.query<Row>("SELECT museum, json, updated_by FROM sd_values WHERE museum IN ($1, '*') AND scope = 'stop' AND key = 'agents'", [museum]), on = rows.filter((r) => r.json.on), all = on.find((r) => r.museum === ALL), r = all ?? on[0] ?? rows.find((x) => x.museum === museum)
  return { on: on.length > 0, all: !!all, by: r?.updated_by ?? null, at: r?.json.at ?? null, why: r?.json.why ?? null }
}
/** Why no agent works here now; null: they may. */
export async function stopped(q: Q, museum: string): Promise<string | null> {
  const s = await stopOf(q, museum)
  return s.on ? `Agents are stopped ${s.all ? 'in all museums' : 'in this museum'} just now${s.why ? `: ${s.why}` : '.'}` : null
}
export async function notStopped(q: Q, museum: string): Promise<void> { const why = await stopped(q, museum); if (why) throw new HttpError(409, 'stopped', why) }

/** For the scheduler's lists: the museum in this column is not held. What is held must not stand in the way of the others. */
export const NOT_HELD = (museum: string) => `NOT EXISTS (SELECT 1 FROM sd_values h WHERE h.museum IN (${museum}, '*') AND h.scope = 'stop' AND h.key = 'agents' AND h.json->>'on' = 'true')`

async function put(c: Call): Promise<Stop> {
  const b = await c.json(), on = typeof b.on === 'boolean' ? b.on : bad('Send { on: true or false }.', 'on'), why = b.why === undefined || b.why === null ? null : typeof b.why === 'string' && b.why.length <= 300 ? b.why.trim() || null : bad('At most 300 letters.', 'why'), m = c.museum?.id ?? ALL
  // whoever works here may stop them; to let them go on is an owner's
  if (c.museum) { if (!c.access.rights.some((r) => r !== 'read')) notAllowed('Your role is to look. Ask an owner for more.'); if (!on) { c.need('people'); c.fresh() } } else if (!on) c.fresh()
  await c.db.tx(async (q) => {
    await q.run("INSERT INTO sd_values (museum, scope, key, json, updated_by, updated_at) VALUES ($1, 'stop', 'agents', $2, $3, $4) ON CONFLICT (museum, scope, key) DO UPDATE SET json = excluded.json, updated_by = excluded.updated_by, updated_at = excluded.updated_at", [m, json({ on, at: nowIso(), why: on ? why : null }), c.who.person.email, nowIso()])
    await log(q, c.museum?.id ?? null, c.museum ? actorOf(c.who, m) : { id: c.who.person.id, email: c.who.person.email, agent: null }, 'stop', on ? `Stopped all agents${m === ALL ? ' in all museums' : ''}${why ? `: ${why}` : ''}` : `Let the agents go on${m === ALL ? ' in all museums' : ''}`)
  })
  return stopOf(c.db, m)
}
export const stopRoutes: Route[] = [
  { method: 'GET', path: '/museums/:m/stop', for: 'read', agents: 'never', writes: null, run: (c) => stopOf(c.db, c.museum.id) },
  { method: 'PUT', path: '/museums/:m/stop', for: 'read', agents: 'never', writes: 'values', run: put },
  { method: 'GET', path: '/stop', for: 'signed-in', agents: 'never', writes: null, run: (c) => stopOf(c.db, ALL) },
  { method: 'PUT', path: '/stop', for: { everywhere: 'people' }, agents: 'never', writes: 'values', run: put },
]
