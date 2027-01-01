/** Who has which role where. Changing it needs `people` there; nobody gives what they do not have, nor changes themselves, and an owner of everything always remains. */
import 'server-only'
import { boxOf, isAddress, isDomain, isOpenDomain } from '@/shared/address'
import type { People, PersonRow, Right, Role } from '@/shared/types'
import { RIGHTS } from '@/shared/types'
import type { Call } from '../api/call'
import { config } from '../config'
import { json, nowIso, type Q, type Tx } from '../db'
import { bad, clash, notAllowed, notFound } from '../errors'
import { forgetKeys, untick } from '../agent/askers'
import { log } from '../museum/log'
import { museums } from '../museum/registry'
import { lastPost } from '../post'
import { boxSql, domainOf, EVERY, isFixedOwner, rightsOf, roles } from './access'
import { WAITING_MOST } from './door'
import { endAccess } from './tokens'

const LOCK = 72_2704
export const may = (c: Call, museum: string, r: Right = 'people') => (museum === EVERY ? c.who.rights.everywhere : c.who.rights.in(museum).rights).includes(r)
export const rightsIn = (c: Call, museum: string) => (museum === EVERY ? c.who.rights.everywhere : c.who.rights.in(museum).rights)

/** Somebody else may have changed theirs while we waited for the lock: what counts is what they may do now. */
const again = async (q: Q, c: Call) => { c.who.rights = await rightsOf(q, c.who.person) }

interface Row { box: string; shown: string; name: string | null; state: 'active' | 'waiting' | 'refused' | 'suspended'; why: string; note: string; ends: string | null; added_by: string | null; added_at: string; asked_at: string | null; asks: number; decided_by: string | null; decided_at: string | null }
const over = (ends: string | null) => !!ends && Date.parse(ends) <= Date.now()

/** Everybody on the roster, one row for each mailbox. Whoever gives access in one museum only sees who is there, not the requests and notes. */
async function list(c: Call): Promise<People> {
  const all = await museums(c.db), mine = all.filter((m) => may(c, m.id)), every = may(c, EVERY)
  if (!mine.length) return notAllowed('Your role does not include people and access.')
  const seen = new Set([EVERY, ...mine.map((m) => m.id)]), rows = new Map<string, PersonRow>(), me = boxOf(c.who.person.email)
  const row = (pattern: string) => {
    const box = boxOf(pattern)
    let r = rows.get(box)
    if (!r) { r = { pattern, name: null, known: false, lastSeen: null, grants: {}, shared: null, fixed: isFixedOwner(pattern), you: box === me, state: 'active', why: '', note: '', ends: null, addedBy: null, addedAt: null, askedAt: null, asks: 0, decidedBy: null, decidedAt: null, through: null, letter: null }; rows.set(box, r) }
    return r
  }
  for (const o of config.owners) row(o)
  const grants = await c.db.query<{ pattern: string; museum: string; role: string; added_by: string | null; created_at: string }>('SELECT pattern, museum, role, added_by, created_at FROM sd_grants ORDER BY pattern, museum')
  for (const g of grants) if (seen.has(g.museum)) {
    const r = row(g.pattern)
    r.grants[g.museum] = g.role
    if (!r.addedAt || g.created_at < r.addedAt) Object.assign(r, { addedAt: g.created_at, addedBy: g.added_by })
  }
  for (const a of await c.db.query<{ pattern: string; role: string }>("SELECT pattern, role FROM access_list WHERE role <> 'master' ORDER BY pattern")) row(a.pattern).shared = a.role === 'admin' ? 'editor' : 'curator'
  for (const p of await c.db.query<Row>('SELECT * FROM sd_people ORDER BY box')) {
    if (!every && !rows.has(p.box)) continue
    const r = row(p.shown)
    Object.assign(r, { name: p.name, state: p.state === 'active' && over(p.ends) ? 'ended' : p.state, ends: p.ends })
    if (every) Object.assign(r, { why: p.why, note: p.note, askedAt: p.asked_at, asks: p.asks, decidedBy: p.decided_by, decidedAt: p.decided_at, ...(p.state === 'waiting' ? {} : { addedBy: r.addedBy ?? p.added_by, addedAt: r.addedAt ?? p.added_at }) })
  }
  const who = await c.db.query<{ email: string; display_name: string; last: string | null }>(
    `SELECT u.email, u.display_name, d.last FROM users u JOIN (SELECT person, max(seen_at) AS last FROM sd_sessions GROUP BY person UNION SELECT DISTINCT by_id, NULL::timestamptz FROM sd_log WHERE by_id IS NOT NULL AND by_id NOT IN (SELECT person FROM sd_sessions)) d ON d.person = u.id`)
  for (const u of who) {
    const box = boxOf(u.email), domain = domainOf(u.email)
    // whoever comes in through their domain stands here with a row of their own, so that one of them can be suspended
    if (!rows.has(box) && rows.get(domain)?.state === 'active') row(u.email).through = domain
    const r = rows.get(box)
    if (r) Object.assign(r, { name: r.name ?? u.display_name, known: true, lastSeen: [r.lastSeen, u.last].filter(Boolean).sort().at(-1) ?? null })
  }
  if (every) for (const u of await c.db.query<{ email: string }>('SELECT u.email FROM users u JOIN sd_second s ON s.person = u.id WHERE s.on_at IS NOT NULL')) { const r = rows.get(boxOf(u.email)); if (r) r.second = true }
  if (every) { const post = await lastPost(c.db); for (const [box, r] of rows) r.letter = post.get(box) ?? null }
  return { people: [...rows.values()], roles: await roles(c.db), museums: mine.map((m) => ({ id: m.id, name: m.name })), everywhere: every, most: WAITING_MOST }
}

/** An owner of everything who is named by address and can come in: in the settings, or here. A whole domain does not count. */
const ownersLeft = async (q: Q) => config.owners.length + ((await q.one<{ n: number }>(`SELECT count(*) AS n FROM sd_grants g WHERE g.museum = $1 AND g.role = 'owner' AND g.pattern NOT LIKE '@%' AND NOT EXISTS (SELECT 1 FROM sd_people p WHERE p.box = ${boxSql('g.pattern')} AND (p.state <> 'active' OR p.ends <= now()))`, [EVERY]))?.n ?? 0)

export function patternOf(v: unknown): string {
  const p = typeof v === 'string' ? v.trim().toLowerCase() : ''
  if (!isAddress(p) && !isDomain(p)) return bad('Write an address, or “@example.org” for everybody there.', 'pattern')
  if (isDomain(p) && isOpenDomain(p)) return bad(`Anybody in the world can have an address at ${p.slice(1)}. Add people there one by one.`, 'pattern')
  return p
}
export const mine = (c: Call, pattern: string) => boxOf(pattern) === boxOf(c.who.person.email)
export const actor = (c: Call) => ({ id: c.who.person.id, email: c.who.person.email, agent: null })

/**
 * Every change of who has access goes through here: one at a time, judged by what the person may do at that moment, and undone whole
 * when it would leave nobody who can mend it, or take away the access of the one who does it.
 */
export async function changing<T>(c: Call, f: (q: Tx) => Promise<T>): Promise<T> {
  return c.db.tx(async (q) => {
    await q.query('SELECT pg_advisory_xact_lock($1)', [LOCK])
    await again(q, c)
    const had = c.who.rights.everywhere, before = await ownersLeft(q), out = await f(q)
    if (before && !(await ownersLeft(q))) return clash('This is the last owner. Make somebody else an owner first.')
    const now = (await rightsOf(q, c.who.person)).everywhere
    if (had.length !== now.length) return notAllowed('This would change your own access. Ask another owner.')
    return out
  })
}
/** Is anything there that lets them in, or would: a role of their own, their domain, the museums' list? */
export const listed = async (q: Q, pattern: string) => !!(await q.one(`SELECT 1 FROM sd_grants WHERE ${boxSql('pattern')} = $1 OR pattern = $2 UNION ALL SELECT 1 FROM access_list WHERE (${boxSql('pattern')} = $1 OR pattern = $2) AND role <> 'master' LIMIT 1`, [boxOf(pattern), pattern.replace(/^.*@/, '@')]))
/** One role in one museum, or none, for one address or domain. Says what was there before. */
export async function grantTo(q: Tx, c: Call, pattern: string, museum: string, role: string | null): Promise<string | null> {
  if (!may(c, museum)) return notAllowed('You may not change who has access there.')
  if (mine(c, pattern)) return notAllowed('Nobody changes their own access. Ask another owner.')
  const known = new Map((await roles(q)).map((r) => [r.id, r])), all = await q.query<{ pattern: string; role: string }>(`SELECT pattern, role FROM sd_grants WHERE ${boxSql('pattern')} = $1 AND museum = $2 FOR UPDATE`, [boxOf(pattern), museum]), was = all[0]?.role ?? null
  const beyond = (r?: Role) => r?.rights.some((x) => !rightsIn(c, museum).includes(x))
  if (role !== null && !known.has(role)) return bad('There is no such role.', 'role')
  if (beyond(known.get(role ?? '')) || all.some((x) => beyond(known.get(x.role)))) return notAllowed('That role may do more than you may.')
  const p = await q.one<Row>('SELECT * FROM sd_people WHERE box = $1 FOR UPDATE', [boxOf(pattern)])
  if (role === null) {
    if (!all.length) return notFound('They have no role there that was given here.')
    await q.run(`DELETE FROM sd_grants WHERE ${boxSql('pattern')} = $1 AND museum = $2`, [boxOf(pattern), museum])
    // nothing is left that lets them in, and nothing that bars them. While their domain or the museums' list still does, their end stays
    if (p?.state === 'active' && !(await listed(q, pattern))) await q.run('DELETE FROM sd_people WHERE box = $1', [p.box])
  } else {
    // a bar is lifted by name, never by adding once more
    if (p?.state === 'refused' || p?.state === 'suspended') return clash(`${p.shown} was ${p.state}. Whoever gives access in every museum can let them in again.`)
    if (role === 'owner' && museum === EVERY && (p?.ends ?? null)) return clash('An owner of every museum has no end date. Take the date away first.')
    // one mailbox, one row: another spelling of it is the same person
    for (const x of all.slice(1)) await q.run('DELETE FROM sd_grants WHERE pattern = $1 AND museum = $2', [x.pattern, museum])
    await q.run('INSERT INTO sd_grants (pattern, museum, role, added_by, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $5) ON CONFLICT (pattern, museum) DO UPDATE SET role = excluded.role, added_by = excluded.added_by, updated_at = excluded.updated_at', [all[0]?.pattern ?? pattern, museum, role, c.who.person.email, nowIso()])
    await q.run("INSERT INTO sd_people (box, shown, state, added_by, added_at) VALUES ($1, $2, 'active', $3, $4) ON CONFLICT (box) DO UPDATE SET state = 'active', decided_by = CASE WHEN sd_people.state = 'waiting' THEN $3 ELSE sd_people.decided_by END, decided_at = CASE WHEN sd_people.state = 'waiting' THEN $4 ELSE sd_people.decided_at END, added_by = coalesce(sd_people.added_by, $3)", [boxOf(pattern), pattern, c.who.person.email, nowIso()])
  }
  await endAccess(q, isDomain(pattern) ? pattern : boxOf(pattern))
  if (was !== role) await untick(q, pattern, museum)
  if (role === null) await forgetKeys(q, pattern, false)
  if (was !== role) await log(q, museum === EVERY ? null : museum, actor(c), 'access', role === null ? `Took away the role of ${pattern}` : `Made ${pattern} ${known.get(role)!.name.toLowerCase()}`, { kind: 'person', id: boxOf(pattern) })
  return was
}
export async function museumOf(c: Call, museum: unknown): Promise<string> {
  return typeof museum === 'string' && (museum === EVERY || (await museums(c.db)).some((m) => m.id === museum)) ? museum : bad('Which museum?', 'museum')
}
async function set(c: Call, patternIn: unknown, museum: unknown, role: unknown): Promise<People> {
  const pattern = role === null ? String(patternIn ?? '').trim().toLowerCase() : patternOf(patternIn), m = await museumOf(c, museum)
  if (!may(c, m)) return notAllowed('You may not change who has access there.')
  if (role !== null && typeof role !== 'string') return bad('Which role?', 'role')
  await changing(c, (q) => grantTo(q, c, pattern, m, role))
  return list(c)
}

export const people = list
export async function give(c: Call) { const b = await c.json(); return set(c, b.pattern, b.museum, b.role) }
export const take = (c: Call) => set(c, c.url.searchParams.get('pattern'), c.url.searchParams.get('museum'), null)

export async function patchRole(c: Call): Promise<{ items: Role[] }> {
  const b = await c.json(), id = String(b.id ?? '')
  await c.db.tx(async (q: Tx) => {
    await q.query('SELECT pg_advisory_xact_lock($1)', [LOCK])
    await again(q, c)
    if (!may(c, EVERY)) return notAllowed()
    const role = (await roles(q)).find((r) => r.id === id)
    if (!role) return notFound('There is no such role.')
    if (role.fixed) return clash('The owner’s role stays as it is: somebody must be able to mend the others.')
    const have = c.who.rights.everywhere
    if (role.rights.some((r) => !have.includes(r))) return notAllowed('That role may do more than you may.')
    // one's own role: by address, by domain or by the museums' list
    const held = c.who.rights.roles.has(id)
    if (held && !have.includes('types')) return notAllowed('Nobody changes their own role.')
    let rights = role.rights
    if (b.rights !== undefined) {
      if (!Array.isArray(b.rights) || b.rights.some((r) => !RIGHTS.includes(r as Right))) return bad(`Rights are ${RIGHTS.join(', ')}.`, 'rights')
      rights = RIGHTS.filter((r) => r === 'read' || (b.rights as Right[]).includes(r))
      if (rights.some((r) => !have.includes(r))) return notAllowed('Nobody gives a right they do not have.')
    }
    const name = b.name === undefined ? role.name : typeof b.name === 'string' && b.name.trim() ? b.name.trim().slice(0, 40) : bad('Give it a name.', 'name')
    await q.run('UPDATE sd_roles SET name = $2, rights = $3, updated_at = $4 WHERE role = $1', [id, name, json(rights), nowIso()])
    await log(q, null, { id: c.who.person.id, email: c.who.person.email, agent: null }, 'role', `Changed the role ${name}: ${rights.join(', ')}`, { kind: 'role', id })
  })
  return { items: await roles(c.db) }
}
