/**
 * What the museum's keys cost. Nothing that is paid for begins without a limit set by an owner, and nothing once that limit is
 * reached. Where the price is known beforehand, it is written down before the company is asked: a server that stops in between
 * leaves it counted, never forgotten.
 */
import 'server-only'
import { randomUUID } from 'node:crypto'
import type { Money, Service, Spending, Use } from '@/shared/types'
import type { Call } from '../api/call'
import { config } from '../config'
import { nowIso, type Db, type Q } from '../db'
import { bad, HttpError } from '../errors'

import { notStopped } from './stop'

export const ALL = '*'
export interface Paid { museum: string; job: string; service: Service; model: string; use: Use; /** With the key for all museums. */ shared: boolean; /** Who asked, where it is counted by person. */ person?: string }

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
export const round = (n: number) => (n < 1 ? Math.ceil(n * 100) / 100 : Math.ceil(n * 10) / 10)

const INSERT = 'INSERT INTO sd_spend (museum, job, model, tokens_in, tokens_again, tokens_out, rupees, at, service, what, shared, held, ref, person) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)'
export interface Tokens { in: number; again: number; out: number }
const NONE: Tokens = { in: 0, again: 0, out: 0 }
/** What has been paid. */
export const spend = (q: Q, p: Paid, rupees: number, t: Tokens = NONE) => q.run(INSERT, [p.museum, p.job, p.model, t.in, t.again, t.out, rupees, nowIso(), p.service, p.use, p.shared, false, null, p.person ?? null])
/** Before a call whose price is known: kept aside, or 409. Two at once cannot both take the last rupee. `may`: what else must hold just then; it throws. */
export async function hold(db: Db, p: Paid, rupees: number, may?: (q: Q) => Promise<void>): Promise<string> {
  const ref = randomUUID()
  await db.tx(async (q) => {
    // always the museum first: two that wait for each other cannot be
    for (const m of p.shared ? [p.museum, ALL] : [p.museum]) await q.query('SELECT pg_advisory_xact_lock($1, hashtext($2))', [72_2706, m])
    // another code than for money: work that meets it waits, and does not end
    await notStopped(q, p.museum)
    const why = await noRoom(q, p.museum, p.shared, rupees)
    if (why) throw new HttpError(409, 'no_money', why)
    await may?.(q)
    await q.run(INSERT, [p.museum, p.job, p.model, 0, 0, 0, rupees, nowIso(), p.service, p.use, p.shared, true, ref, p.person ?? null])
  })
  return ref
}
/** The company has answered: what it really cost. */
export const settle = (q: Q, ref: string, rupees: number, t: Tokens = NONE) => q.run('UPDATE sd_spend SET held = false, rupees = $2, tokens_in = $3, tokens_again = $4, tokens_out = $5 WHERE ref = $1', [ref, rupees, t.in, t.again, t.out])
/** The company has refused, so it costs nothing. Not after silence: then it may have been done, and stays counted. */
export const letGo = (q: Q, ref: string) => q.run('DELETE FROM sd_spend WHERE ref = $1 AND held', [ref])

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
