/** Who has which role where. Changing it needs `people` there; nobody gives what they do not have, nor changes themselves, and an owner of everything always remains. */
import 'server-only'
import type { People, PersonRow, Right, Role } from '@/shared/types'
import { RIGHTS } from '@/shared/types'
import type { Call } from '../api/call'
import { config } from '../config'
import { json, nowIso, type Q, type Tx } from '../db'
import { bad, clash, notAllowed, notFound } from '../errors'
import { log } from '../museum/log'
import { museums } from '../museum/registry'
import { EVERY, isFixedOwner, rightsOf, roles } from './access'
import { isAddress } from './session'
import { endConnections } from './tokens'

const LOCK = 72_2704
const DOMAIN = /^@[a-z0-9-]+(\.[a-z0-9-]+)+$/
const may = (c: Call, museum: string, r: Right = 'people') => (museum === EVERY ? c.who.rights.everywhere : c.who.rights.in(museum).rights).includes(r)
const rightsIn = (c: Call, museum: string) => (museum === EVERY ? c.who.rights.everywhere : c.who.rights.in(museum).rights)

/** Somebody else may have changed theirs while we waited for the lock: what counts is what they may do now. */
const again = async (q: Q, c: Call) => { c.who.rights = await rightsOf(q, c.who.person) }

async function list(c: Call): Promise<People> {
  const all = await museums(c.db), mine = all.filter((m) => may(c, m.id))
  if (!mine.length) return notAllowed('Your role does not include people and access.')
  const seen = new Set([EVERY, ...mine.map((m) => m.id)]), rows = new Map<string, PersonRow>()
  const row = (pattern: string) => { let r = rows.get(pattern); if (!r) { r = { pattern, name: null, known: false, lastSeen: null, grants: {}, shared: null, fixed: isFixedOwner(pattern), you: pattern === c.who.person.email.toLowerCase() }; rows.set(pattern, r) } return r }
  for (const o of config.owners) row(o)
  for (const g of await c.db.query<{ pattern: string; museum: string; role: string }>('SELECT pattern, museum, role FROM sd_grants ORDER BY pattern, museum')) if (seen.has(g.museum)) row(g.pattern).grants[g.museum] = g.role
  for (const a of await c.db.query<{ pattern: string; role: string }>("SELECT pattern, role FROM access_list WHERE role <> 'master' ORDER BY pattern")) row(a.pattern).shared = a.role === 'admin' ? 'editor' : 'curator'
  const who = await c.db.query<{ email: string; display_name: string; last: string | null }>('SELECT u.email, u.display_name, max(s.created_at) AS last FROM users u LEFT JOIN sessions s ON s.user_id = u.id GROUP BY u.id, u.email, u.display_name')
  for (const u of who) { const r = rows.get(u.email.toLowerCase()); if (r) Object.assign(r, { name: u.display_name, known: true, lastSeen: u.last }) }
  return { people: [...rows.values()], roles: await roles(c.db), museums: mine.map((m) => ({ id: m.id, name: m.name })) }
}

/** An owner of everything who is named by address: in the settings, or here. A whole domain does not count. */
const ownersLeft = async (q: Q) => config.owners.length + ((await q.one<{ n: number }>("SELECT count(*) AS n FROM sd_grants WHERE museum = $1 AND role = 'owner' AND pattern NOT LIKE '@%'", [EVERY]))?.n ?? 0)

async function set(c: Call, patternIn: unknown, museum: unknown, role: unknown): Promise<People> {
  const pattern = typeof patternIn === 'string' ? patternIn.trim().toLowerCase() : ''
  if (!isAddress(pattern) && !DOMAIN.test(pattern)) return bad('Write an address, or “@example.org” for everybody there.', 'pattern')
  if (typeof museum !== 'string' || (museum !== EVERY && !(await museums(c.db)).some((m) => m.id === museum))) return bad('Which museum?', 'museum')
  if (!may(c, museum)) return notAllowed('You may not change who has access there.')
  if (pattern === c.who.person.email.toLowerCase()) return notAllowed('Nobody changes their own access. Ask another owner.')
  if (role !== null && typeof role !== 'string') return bad('Which role?', 'role')
  await c.db.tx(async (q) => {
    await q.query('SELECT pg_advisory_xact_lock($1)', [LOCK])
    await again(q, c)
    if (!may(c, museum)) return notAllowed('You may not change who has access there.')
    const known = new Map((await roles(q)).map((r) => [r.id, r])), was = (await q.one<{ role: string }>('SELECT role FROM sd_grants WHERE pattern = $1 AND museum = $2 FOR UPDATE', [pattern, museum]))?.role
    const beyond = (r?: Role) => r?.rights.some((x) => !rightsIn(c, museum).includes(x))
    if (role !== null && !known.has(role)) return bad('There is no such role.', 'role')
    if (beyond(known.get(role ?? '')) || beyond(known.get(was ?? ''))) return notAllowed('That role may do more than you may.')
    if (role === null) { if (!(await q.run('DELETE FROM sd_grants WHERE pattern = $1 AND museum = $2', [pattern, museum]))) return notFound('They have no role there that was given here.') }
    else await q.run('INSERT INTO sd_grants (pattern, museum, role, added_by, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $5) ON CONFLICT (pattern, museum) DO UPDATE SET role = excluded.role, added_by = excluded.added_by, updated_at = excluded.updated_at', [pattern, museum, role, c.who.person.email, nowIso()])
    await endConnections(q, pattern)
    if (was === 'owner' && museum === EVERY && role !== 'owner' && !(await ownersLeft(q))) return clash('This is the last owner. Make somebody else an owner first.')
    await log(q, museum === EVERY ? null : museum, { id: c.who.person.id, email: c.who.person.email, agent: null }, 'access', role === null ? `Took away the role of ${pattern}` : `Made ${pattern} ${known.get(role)!.name.toLowerCase()}`, { kind: 'person', id: pattern })
  })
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
    const held = await q.one("SELECT 1 FROM sd_grants WHERE role = $1 AND (pattern = $2 OR pattern = $3)", [id, c.who.person.email.toLowerCase(), c.who.person.email.toLowerCase().replace(/^.*@/, '@')])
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
