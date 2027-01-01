/**
 * What the museum's keys cost. Nothing that is paid for begins without a limit set by an owner, and nothing once that limit is
 * reached. Where the price is known beforehand, it is written down before the company is asked: a server that stops in between
 * leaves it counted, never forgotten.
 *
 * What somebody pays with a key of their own lies in a table of its own (sd_person_spend) and counts against that person's limit alone.
 * Words about it may stand in a job, where others read them: so they name neither the person nor an amount that only the person knows.
 */
import 'server-only'
import { randomUUID } from 'node:crypto'
import type { Money, MyServices, Service, Spending, Use } from '@/shared/types'
import type { Call } from '../api/call'
import { config } from '../config'
import { nowIso, type Db, type Q } from '../db'
import { bad, HttpError } from '../errors'

import { notStopped } from './stop'

export const ALL = '*'
export interface Paid { museum: string; job: string; service: Service; model: string; use: Use; /** With the key for all museums. */ shared: boolean; /** Who asked, where it is counted by person. */ person?: string; /** With a key of that person's own. */ own?: boolean }

export const MONTH = "at >= date_trunc('month', now())"
const limitOf = async (q: Q, m: string) => { const r = await q.one<{ month_limit: number | string }>('SELECT month_limit FROM sd_money WHERE museum = $1', [m]); return r ? Number(r.month_limit) : null }
const sum = async (q: Q, where: string, p: string[]) => { const r = (await q.one<{ all: number | string; held: number | string }>(`SELECT coalesce(sum(rupees), 0) AS all, coalesce(sum(rupees) FILTER (WHERE held), 0) AS held FROM sd_spend WHERE ${where} AND ${MONTH}`, p))!; return { all: Number(r.all), held: Number(r.held) } }

export async function moneyOf(q: Q, museum: string, shared: boolean): Promise<Money> {
  const all = museum === ALL, s = all ? await sum(q, 'shared', []) : await sum(q, 'museum = $1', [museum])
  return {
    limit: await limitOf(q, museum), spent: s.all - s.held, held: s.held, rupeesPerDollar: config.rupeesPerDollar,
    all: shared && !all ? { limit: await limitOf(q, ALL), spent: (await sum(q, 'shared', [])).all } : null,
  }
}
/** Why it may not cost `rupees` more; null: it may. With nothing to add it is only asked whether the limit is reached. */
export async function noRoom(q: Q, museum: string, shared: boolean, rupees = 0): Promise<string | null> {
  for (const m of shared ? [museum, ALL] : [museum]) {
    const limit = await limitOf(q, m), whose = m === ALL ? 'all museums' : 'this museum'
    if (limit === null) return `No limit has been set yet for what ${whose} may spend in a month. An owner sets it under Connections.`
    const { all } = await sum(q, m === ALL ? 'shared' : 'museum = $1', m === ALL ? [] : [m])
    if (all >= limit) return `The ₹${limit} that ${whose} may spend in a month are used up.`
    if (all + rupees > limit) return `This would cost up to ₹${round(rupees)}, and of the ₹${limit} that ${whose} may spend in a month ₹${round(limit - all)} are left.`
  }
  return null
}
const NOT_INSTEAD = 'The museum is not charged instead.'
/** The same for a key of one's own: that person's limit, over all museums, and no other. */
export async function noRoomMine(q: Q, person: string, rupees = 0): Promise<string | null> {
  const { limit, all } = await mineOf(q, person), where = 'Whoever asked for this sets it under “Your account”.'
  if (limit === null) return `This is paid with a key of one’s own, and no limit has been set yet for what that may cost in a month. ${NOT_INSTEAD} ${where}`
  if (all >= limit) return `The limit for the key of one’s own that pays for this is reached for this month. ${NOT_INSTEAD} ${where}`
  return all + rupees > limit ? `This would cost up to ₹${round(rupees)}, more than is left this month of the limit for the key of one’s own that pays for it. ${NOT_INSTEAD} ${where}` : null
}
async function mineOf(q: Q, person: string) {
  const l = await q.one<{ month_limit: number | string }>('SELECT month_limit FROM sd_person_money WHERE person = $1', [person])
  const r = (await q.one<{ all: number | string; held: number | string }>(`SELECT coalesce(sum(rupees), 0) AS all, coalesce(sum(rupees) FILTER (WHERE held), 0) AS held FROM sd_person_spend WHERE person = $1 AND ${MONTH}`, [person]))!
  return { limit: l ? Number(l.month_limit) : null, all: Number(r.all), held: Number(r.held) }
}
export async function myMoney(q: Q, person: string): Promise<MyServices['money']> { const { limit, all, held } = await mineOf(q, person); return { limit, spent: all - held, held, rupeesPerDollar: config.rupeesPerDollar } }
/** By whoever pays. */
export const noRoomFor = (q: Q, p: Pick<Paid, 'museum' | 'shared' | 'own' | 'person'>, rupees = 0) => (p.own ? noRoomMine(q, p.person!, rupees) : noRoom(q, p.museum, p.shared, rupees))
export const round = (n: number) => (n < 1 ? Math.ceil(n * 100) / 100 : Math.ceil(n * 10) / 10)

const INSERT = 'INSERT INTO sd_spend (museum, job, model, tokens_in, tokens_again, tokens_out, rupees, at, service, what, shared, held, ref, person) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)'
/** A word for what is kept aside lies in one of these. */
const TABLES = ['sd_spend', 'sd_person_spend']
export interface Tokens { in: number; again: number; out: number }
const NONE: Tokens = { in: 0, again: 0, out: 0 }
const write = (q: Q, p: Paid, rupees: number, t: Tokens, ref: string | null) => (p.own
  ? q.run('INSERT INTO sd_person_spend (person, museum, job, service, model, what, tokens_in, tokens_again, tokens_out, rupees, held, ref, at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)', [p.person!, p.museum, p.job, p.service, p.model, p.use, t.in, t.again, t.out, rupees, ref !== null, ref, nowIso()])
  : q.run(INSERT, [p.museum, p.job, p.model, t.in, t.again, t.out, rupees, nowIso(), p.service, p.use, p.shared, ref !== null, ref, p.person ?? null]))
/** What has been paid. */
export const spend = (q: Q, p: Paid, rupees: number, t: Tokens = NONE) => write(q, p, rupees, t, null)
/** All that a job, `$1`, has cost, whoever paid. */
export const COST_OF_JOB = '(SELECT coalesce(sum(rupees), 0) FROM (SELECT rupees FROM sd_spend WHERE job = $1 UNION ALL SELECT rupees FROM sd_person_spend WHERE job = $1) paid)'
/** Before a call whose price is known: kept aside, or 409. Two at once cannot both take the last rupee. `may`: what else must hold just then; it throws. */
export async function hold(db: Db, p: Paid, rupees: number, may?: (q: Q) => Promise<void>): Promise<string> {
  const ref = randomUUID()
  await db.tx(async (q) => {
    // always the museum first: two that wait for each other cannot be
    for (const m of p.own ? [`person:${p.person}`] : p.shared ? [p.museum, ALL] : [p.museum]) await q.query('SELECT pg_advisory_xact_lock($1, hashtext($2))', [72_2706, m])
    // another code than for money: work that meets it waits, and does not end
    await notStopped(q, p.museum)
    const why = await noRoomFor(q, p, rupees)
    if (why) throw new HttpError(409, 'no_money', why)
    await may?.(q)
    await write(q, p, rupees, NONE, ref)
  })
  return ref
}
/** The company has answered: what it really cost. */
export async function settle(q: Q, ref: string, rupees: number, t: Tokens = NONE): Promise<void> { for (const table of TABLES) await q.run(`UPDATE ${table} SET held = false, rupees = $2, tokens_in = $3, tokens_again = $4, tokens_out = $5 WHERE ref = $1`, [ref, rupees, t.in, t.again, t.out]) }
/** The company has refused, so it costs nothing. Not after silence: then it may have been done, and stays counted. */
export async function letGo(q: Q, ref: string): Promise<void> { for (const table of TABLES) await q.run(`DELETE FROM ${table} WHERE ref = $1 AND held`, [ref]) }
/** A server stopped in the middle of a call for this job: it may have been paid, and stays counted. */
export async function countHeld(q: Q, job: string): Promise<void> { for (const table of TABLES) await q.run(`UPDATE ${table} SET held = false WHERE job = $1 AND held`, [job]) }

export function readLimit(v: unknown): number { return typeof v === 'number' && v > 0 && v <= 1e7 ? v : bad('How much may it cost in a month, in rupees?', 'limit') }
export const setLimit = (q: Q, museum: string, limit: number, by: string) => q.run('INSERT INTO sd_money (museum, month_limit, by_email, at) VALUES ($1, $2, $3, $4) ON CONFLICT (museum) DO UPDATE SET month_limit = excluded.month_limit, by_email = excluded.by_email, at = excluded.at', [museum, limit, by, nowIso()])

export async function spending(c: Call): Promise<Spending> {
  const month = c.url.searchParams.get('month') ?? nowIso().slice(0, 7)
  if (!/^20\d\d-(0[1-9]|1[0-2])$/.test(month)) return bad('Say which month, for example 2026-12.', 'month')
  const W = "s.museum = $1 AND s.at >= $2::timestamptz AND s.at < $2::timestamptz + interval '1 month'", p = [c.museum.id, `${month}-01T00:00:00Z`]
  const by = await c.db.query<{ service: Service; model: string; use: Use; rupees: number | string; calls: number | string }>(
    `SELECT coalesce(s.service, CASE WHEN s.model LIKE 'claude%' THEN 'anthropic' ELSE 'openai' END) AS service, s.model, s.what AS use, sum(s.rupees) AS rupees, count(*) AS calls FROM sd_spend s WHERE ${W} GROUP BY 1, 2, 3 ORDER BY 4 DESC, 2`, p)
  const jobs = await c.db.query<{ job: string; title: string | null; rupees: number | string }>(`SELECT s.job, max(CASE WHEN j.home IS NULL THEN left(j.request, 200) ELSE 'Asked about all museums' END) AS title, sum(s.rupees) AS rupees FROM sd_spend s LEFT JOIN sd_jobs j ON j.id = s.job AND coalesce(j.home, j.museum) = s.museum WHERE ${W} GROUP BY 1 ORDER BY 3 DESC, 1 LIMIT 100`, p)
  // what people paid themselves: one sum, without names
  const byPeople = Number((await c.db.one<{ n: number | string }>(`SELECT coalesce(sum(s.rupees), 0) AS n FROM sd_person_spend s WHERE ${W}`, p))!.n)
  return { month, total: by.reduce((n, r) => n + Number(r.rupees), 0), by: by.map((r) => ({ ...r, rupees: Number(r.rupees), calls: Number(r.calls) })), jobs: jobs.map((r) => ({ job: r.job, title: r.title ?? '', rupees: Number(r.rupees) })), byPeople }
}
