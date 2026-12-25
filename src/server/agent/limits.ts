/**
 * What the museum's own agent is kept to, beside the money of the month: how much it may cost and do in a day, and which kinds of record,
 * languages and areas it touches. Set by an owner; the agent has no way to read or change it, and is told when it has reached one.
 */
import 'server-only'
import { AREAS, type Area } from '@/shared/control'
import type { AgentLimits, AgentLimitsBody, ConnectionLimits } from '@/shared/types'
import type { Call, Route, Who } from '../api/call'
import { json, nowIso, type Q } from '../db'
import { bad, HttpError } from '../errors'
import { actorOf, log } from '../museum/log'

type Kept = Required<AgentLimitsBody>
const NONE: Kept = { money: null, acts: null, types: null, langs: null, areas: null }
/** The day begins at midnight in India, as everywhere here. */
const DAY = "to_char(now() AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD')", SINCE = "at >= date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata'"

interface Row { json: Partial<Kept>; updated_by: string | null; updated_at: string }
const rowOf = (q: Q, m: string) => q.one<Row>("SELECT json, updated_by, updated_at FROM sd_values WHERE museum = $1 AND scope = 'agent' AND key = 'limits'", [m])
const kept = async (q: Q, m: string): Promise<Kept> => ({ ...NONE, ...(await rowOf(q, m))?.json })
const moneyToday = async (q: Q, m: string) => Number((await q.one<{ n: number | string }>(`SELECT coalesce(sum(rupees), 0) AS n FROM sd_spend WHERE museum = $1 AND what IN ('agent', 'pictures') AND ${SINCE}`, [m]))!.n)
const actsToday = async (q: Q, m: string) => Number((await q.one<{ n: number }>(`SELECT n FROM sd_acts WHERE museum = $1 AND day = ${DAY}`, [m]))?.n ?? 0)

/** By the key of its token, which only the server gives, not by a name any program can take. */
export const isOwn = (agent: Who['agent']) => !!agent?.key.endsWith(' own')
/** For its token: read again before each turn, so that a new limit holds at once. It sees its own museum alone, whoever asked, but in a job over all museums. */
export async function keptTo(q: Q, m: string, wide: boolean): Promise<ConnectionLimits> { const { types, langs, areas } = await kept(q, m); return { museums: wide ? null : [m], types, langs, ...(areas ? { areas } : {}) } }
/** Why it may not take another turn today; null: it may. What a turn costs is known only afterwards, so the last one may go over. */
export async function dayIsPaid(q: Q, m: string): Promise<string | null> {
  const { money } = await kept(q, m)
  return money !== null && (await moneyToday(q, m)) >= money ? `The ₹${money} that this museum’s own agent may cost in a day are used up. It can go on tomorrow, or when an owner allows more.` : null
}
/** Why nothing more may be written today; null: it may. Asked before something is paid for. */
export async function dayHasRoom(q: Q, m: string): Promise<string | null> { const { acts } = await kept(q, m); return acts !== null && (await actsToday(q, m)) >= acts ? `The ${acts} acts that this museum’s own agent may do in a day are done. It can go on tomorrow, or when an owner allows more.` : null }
/** Before it writes. In the transaction of what it writes, where there is one: what does not come to pass is not counted. */
export async function countActs(q: Q, m: string, n: number): Promise<void> {
  const { acts } = await kept(q, m)
  // counted also while there is no limit, so that one set at noon holds for the whole day
  const now = (await q.one<{ n: number }>(`INSERT INTO sd_acts (museum, day, n) SELECT $1, ${DAY}, $2::integer WHERE $3::integer IS NULL OR $2::integer <= $3::integer ON CONFLICT (museum, day) DO UPDATE SET n = sd_acts.n + excluded.n WHERE $3::integer IS NULL OR sd_acts.n + excluded.n <= $3::integer RETURNING n`, [m, n, acts]))
  if (!now) throw new HttpError(409, 'day_full', `The museum’s own agent may do ${acts} ${acts === 1 ? 'act' : 'acts'} in a day; ${await actsToday(q, m)} are done, and this would be ${n} more. Tell the person what is left. Only an owner can allow more.`)
}

async function answer(q: Q, m: string): Promise<AgentLimits> {
  const r = await rowOf(q, m)
  return { ...NONE, ...r?.json, by: r?.updated_by ?? null, at: r?.updated_at ?? null, today: { money: await moneyToday(q, m), acts: await actsToday(q, m) } }
}
async function put(c: Call): Promise<AgentLimits> {
  const b = await c.json(), m = c.museum, fault = Object.keys(b).find((k) => !(k in NONE))
  if (fault) return bad('There is no such limit.', fault.slice(0, 40))
  const none = (k: keyof Kept) => b[k] === undefined || b[k] === null
  const some = <T extends string>(k: 'types' | 'langs' | 'areas', known: readonly T[]): T[] | null => { const v = b[k]; return none(k) ? null : Array.isArray(v) && v.length && v.every((x) => known.includes(x as T)) ? [...new Set(v as T[])] : bad('Choose from what there is, at least one.', k) }
  const now: Kept = {
    money: none('money') ? null : typeof b.money === 'number' && b.money > 0 && b.money <= 1e7 ? b.money : bad('How much may it cost in a day, in rupees?', 'money'),
    acts: none('acts') ? null : Number.isInteger(b.acts) && (b.acts as number) >= 0 && (b.acts as number) <= 1e6 ? (b.acts as number) : bad('How many acts a day? A whole number.', 'acts'),
    types: some('types', [...(m.manifest?.types ?? []).map((t) => t.id), 'value']), langs: some('langs', (m.manifest?.languages ?? []).map((l) => l.id)), areas: some<Area>('areas', AREAS),
  }
  await c.db.tx(async (q) => {
    await q.run("INSERT INTO sd_values (museum, scope, key, json, updated_by, updated_at) VALUES ($1, 'agent', 'limits', $2, $3, $4) ON CONFLICT (museum, scope, key) DO UPDATE SET json = excluded.json, updated_by = excluded.updated_by, updated_at = excluded.updated_at", [m.id, json(now), c.who.person.email, nowIso()])
    const says = [now.money !== null && `₹${now.money} a day`, now.acts !== null && `${now.acts} acts a day`, now.types && `kinds: ${now.types.join(', ')}`, now.langs && `languages: ${now.langs.join(', ')}`, now.areas && `areas: ${now.areas.join(', ')}`].filter(Boolean)
    await log(q, m.id, actorOf(c.who, m.id), 'limits', `Set the limits of the museum’s own agent: ${says.join('; ') || 'none but the month’s money'}`)
  })
  return answer(c.db, m.id)
}
export const limitRoutes: Route[] = [
  { method: 'GET', path: '/museums/:m/agent/limits', for: 'read', agents: 'never', writes: null, run: (c) => answer(c.db, c.museum.id) },
  { method: 'PUT', path: '/museums/:m/agent/limits', for: 'people', agents: 'never', fresh: true, writes: 'keys', run: put },
]
