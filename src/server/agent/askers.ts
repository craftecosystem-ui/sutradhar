/**
 * Who may spend the museum's money: on its own agent, on translations by a machine, on voices and on descriptions of pictures. A translator
 * may only when an owner has ticked them by name, each with one limit of their own for the month; with a key of their own nobody needs a tick, since the
 * museum pays nothing. What is written by hand costs nothing. And who may ask about all museums at once: only an owner of every one.
 */
import 'server-only'
import { boxOf, isAddress } from '@/shared/address'
import type { AgentAsker, AgentAskers, RoleId } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { boxSql, EVERY, rightsOf, type Rights } from '../auth/access'
import { toSignedIn, type UserRow } from '../auth/session'
import { nowIso, type Q } from '../db'
import { bad, HttpError, notFound } from '../errors'
import { actorOf, log } from '../museum/log'
import { MONTH, round } from './money'

/** Whose role is enough. Below them a tick is needed; whoever only looks may never. */
const ENOUGH: readonly (RoleId | null)[] = ['owner', 'editor', 'curator'], BY_TICK: RoleId = 'translator'
const MOST = 10_000

/** Somewhere, in a role that may start such work; whoever only looks may not. */
export const mayWork = (r: Rights) => [...ENOUGH, BY_TICK].some((x) => !!x && r.roles.has(x))
export const ownsAll = (r: Rights) => r.everywhere.includes('people')
const userOf = (q: Q, person: string) => q.one<UserRow>('SELECT * FROM users WHERE id = $1', [person])
export async function ownsAllStill(q: Q, person: string): Promise<boolean> { const u = await userOf(q, person); return !!u && ownsAll(await rightsOf(q, toSignedIn(u))) }

const tickOf = async (q: Q, m: string, email: string) => { const r = await q.one<{ rupees: number | string }>('SELECT rupees FROM sd_agent_people WHERE museum = $1 AND box = $2', [m, boxOf(email)]); return r ? Number(r.rupees) : null }
/** By mailbox, not by account: the person may have come in by more than one way. */
const spentBy = async (q: Q, m: string, email: string) => Number((await q.one<{ n: number | string }>(`SELECT coalesce(sum(rupees), 0) AS n FROM sd_spend WHERE museum = $1 AND ${MONTH} AND person IN (SELECT id FROM users WHERE ${boxSql('email')} = $2)`, [m, boxOf(email)]))!.n)

/** null: they may. Asked before it begins and before each call, so that a tick taken away holds at once. `rupees`: what it costs at most, where that is known beforehand; what a turn of the agent costs is known only afterwards, so its last one may go over. `own`: with a key of that person's own; then `rupees` is not the museum's, and no tick is asked for. */
export async function whyNotAsk(q: Q, m: string, person: string, rupees = 0, own = false): Promise<{ code: 'not_allowed' | 'no_money'; why: string } | null> {
  const u = await userOf(q, person), role = u ? (await rightsOf(q, toSignedIn(u))).in(m).role : null
  if (ENOUGH.includes(role)) return null
  if (role !== BY_TICK) return { code: 'not_allowed', why: 'Whoever only looks cannot ask the museum’s own agent.' }
  if (own) return null
  const most = await tickOf(q, m, u!.email)
  if (most === null) return { code: 'not_allowed', why: 'This is paid by the museum, so a translator can use it only when an owner has allowed it by name, under Connections, or with a key of their own, under “Your account”.' }
  const left = most - (await spentBy(q, m, u!.email)), of = `the ₹${most} a month that an owner allows this person`
  if (left <= 0) return { code: 'no_money', why: `T${of.slice(1)} are used up.` }
  return rupees > left + 0.005 ? { code: 'no_money', why: `This would cost up to ₹${round(rupees)}, and of ${of} ₹${round(left)} are left.` } : null
}
export async function mustAsk(q: Q, m: string, person: string, rupees = 0, own = false): Promise<void> {
  const no = await whyNotAsk(q, m, person, rupees, own)
  if (no) throw new HttpError(no.code === 'no_money' ? 409 : 403, no.code, no.why)
}

/** Everybody who translates here and does nothing more, by name, also those who came in through their domain. */
async function translators(q: Q, m: string): Promise<string[]> {
  const rows = await q.query<{ a: string }>(
    `SELECT pattern AS a FROM sd_grants WHERE role = $1 AND museum IN ($2, '${EVERY}') AND pattern NOT LIKE '@%'
     UNION SELECT u.email FROM users u JOIN sd_grants g ON g.pattern = '@' || lower(split_part(u.email, '@', 2)) WHERE g.role = $1 AND g.museum IN ($2, '${EVERY}') ORDER BY 1 LIMIT 500`, [BY_TICK, m])
  const out = new Map<string, string>()
  for (const { a } of rows) if (!out.has(boxOf(a)) && (await rightsOf(q, { email: a, verified: true })).in(m).role === BY_TICK) out.set(boxOf(a), a)
  return [...out.values()]
}
async function answer(c: Call): Promise<AgentAskers> {
  const q = c.db, m = c.museum.id, me = c.who.person, hasKey = !!(await q.one('SELECT 1 FROM sd_person_keys WHERE person = $1 LIMIT 1', [me.id])), no = await whyNotAsk(q, m, me.id, 0, hasKey), people: AgentAsker[] = []
  if (c.access.rights.includes('people')) for (const a of await translators(q, m)) people.push({ address: a, limit: await tickOf(q, m, a), spent: await spentBy(q, m, a) })
  const mine = c.access.role === BY_TICK ? await tickOf(q, m, me.email) : null
  return { you: { may: !no, why: no?.why ?? null, limit: mine, spent: mine === null ? null : await spentBy(q, m, me.email), all: ownsAll(c.who.rights) }, people }
}
async function tick(c: Call): Promise<AgentAskers> {
  const b = await c.json(), m = c.museum.id, address = typeof b.address === 'string' && isAddress(b.address.trim().toLowerCase()) ? b.address.trim().toLowerCase() : bad('Whom? Write their address.', 'address')
  const limit = b.limit === null ? null : typeof b.limit === 'number' && b.limit > 0 && b.limit <= MOST ? b.limit : bad(`How much a month, in rupees? At most ${MOST.toLocaleString('en-IN')}; null takes it away.`, 'limit')
  await c.db.tx(async (q) => {
    if (limit === null) { if (!(await q.run('DELETE FROM sd_agent_people WHERE museum = $1 AND box = $2', [m, boxOf(address)]))) return }
    else {
      if (!(await translators(q, m)).some((a) => boxOf(a) === boxOf(address))) return notFound('Nobody of this address translates here. Owners, editors and curators need no tick.')
      await q.run('INSERT INTO sd_agent_people (museum, box, shown, rupees, by_email, at) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (museum, box) DO UPDATE SET rupees = excluded.rupees, by_email = excluded.by_email, at = excluded.at', [m, boxOf(address), address, limit, c.who.person.email, nowIso()])
    }
    await log(q, m, actorOf(c.who, m), 'limits', limit === null ? `${address} may no longer use what the museum pays for` : `${address} may use what the museum pays for, up to ₹${limit} a month`, { kind: 'person', id: boxOf(address) })
  })
  return answer(c)
}
/** With a role goes what was allowed on top of it: whoever gets one again begins without. `pattern` may be a whole domain. */
export const untick = (q: Q, pattern: string, museum: string) => q.run(`DELETE FROM sd_agent_people WHERE ${pattern.startsWith('@') ? "right(box, length($1)) = $1" : 'box = $1'} AND ($2 = '${EVERY}' OR museum = $2)`, [boxOf(pattern), museum])

/**
 * Whoever is taken off the list takes their own keys and limit with them. `always`: taken off by name, whatever else may still let them in; else, and for a
 * whole domain, only those whom nothing lets in any more. Somebody suspended keeps theirs for the day they come back, and cannot use them. What was
 * paid stays counted, in the museums' sum without a name.
 */
export async function forgetKeys(q: Q, pattern: string, always: boolean): Promise<void> {
  const rows = await q.query<UserRow>(`SELECT * FROM users WHERE ${pattern.startsWith('@') ? "right(lower(email), length($1)) = $1" : `${boxSql('email')} = $1`} AND (id IN (SELECT person FROM sd_person_keys) OR id IN (SELECT person FROM sd_person_money))`, [pattern.startsWith('@') ? pattern.toLowerCase() : boxOf(pattern)])
  for (const u of rows) {
    if (!always || pattern.startsWith('@')) { const r = await rightsOf(q, toSignedIn(u)); if (r.admitted || r.standing === 'suspended') continue }
    await dropKeys(q, u.id)
  }
}
const dropKeys = async (q: Q, person: string) => { await q.run('DELETE FROM sd_person_keys WHERE person = $1', [person]); await q.run('DELETE FROM sd_person_money WHERE person = $1', [person]) }
/** For the scheduler: of accounts that are gone altogether. */
export async function forgetStrayKeys(q: Q): Promise<void> { for (const t of ['sd_person_keys', 'sd_person_money']) await q.run(`DELETE FROM ${t} WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = ${t}.person)`) }

const P = '/museums/:m/agent/people'
export const askerRoutes: Route[] = [
  { method: 'GET', path: P, for: 'read', agents: 'never', writes: null, run: answer },
  { method: 'PUT', path: P, for: 'people', agents: 'never', fresh: true, writes: 'keys', run: tick },
]
