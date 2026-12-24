/**
 * Who may do what in which museum. The sum of: the owners named in the server's settings; grants here, for an address or a
 * whole domain, in one museum or all; and, as a floor, the museums' own access list (read, never written): a curator there
 * is a curator here, an admin there an editor. Only a proved address counts.
 */
import 'server-only'
import { RIGHTS, type Access, type Right, type Role } from '@/shared/types'
import { config } from '../config'
import type { Q } from '../db'
import { notOnList } from '../errors'
import { toSignedIn, type SignedIn, type UserRow } from './session'

export const EVERY = '*'
export const isFixedOwner = (email: string) => config.owners.includes(email.trim().toLowerCase())
export const domainOf = (email: string) => email.slice(email.lastIndexOf('@'))
const known = (v: unknown): Right[] => (Array.isArray(v) ? RIGHTS.filter((r) => v.includes(r)) : [])

export async function roles(q: Q): Promise<Role[]> {
  const rows = await q.query<{ role: string; name: string; rights: unknown }>('SELECT role, name, rights FROM sd_roles ORDER BY sort, role')
  return rows.map((r) => ({ id: r.role, name: r.name, rights: r.role === 'owner' ? [...RIGHTS] : known(r.rights), fixed: r.role === 'owner' }))
}

export interface Rights {
  /** In one museum. */
  in(museum: string): Access
  everywhere: Right[]
  /** On the roster at all. Without it nobody gets a session, and one they have ends at the next request. */
  admitted: boolean
}
interface Hit { museum: string; role: string; rights: Right[]; from: Access['from'][number] }
const SHARED: Record<string, string> = { admin: 'editor', curator: 'curator' }

export async function rightsOf(q: Q, who: Pick<SignedIn, 'email' | 'verified'>): Promise<Rights> {
  const list = await roles(q), by = new Map(list.map((r) => [r.id, r])), hits: Hit[] = []
  const add = (museum: string, role: string, from: Hit['from']) => { const r = by.get(role); if (r) hits.push({ museum, role, rights: r.rights, from }) }
  if (who.verified) {
    const email = who.email.toLowerCase(), domain = domainOf(email)
    if (isFixedOwner(email)) add(EVERY, 'owner', 'settings')
    for (const g of await q.query<{ pattern: string; museum: string; role: string }>('SELECT pattern, museum, role FROM sd_grants WHERE pattern = $1 OR pattern = $2', [email, domain])) add(g.museum, g.role, g.pattern === email ? 'grant' : 'domain')
    for (const a of await q.query<{ role: string }>("SELECT role FROM access_list WHERE (pattern = $1 OR pattern = $2) AND role <> 'master'", [email, domain])) if (SHARED[a.role]) add(EVERY, SHARED[a.role], 'shared')
  }
  const sum = (h: Hit[]): Access => ({
    role: list.find((r) => h.some((x) => x.role === r.id))?.id ?? null,
    rights: RIGHTS.filter((r) => h.some((x) => x.rights.includes(r))),
    from: [...new Set(h.map((x) => x.from))],
  })
  return { in: (m) => sum(hits.filter((h) => h.museum === EVERY || h.museum === m)), everywhere: sum(hits.filter((h) => h.museum === EVERY)).rights, admitted: hits.some((h) => h.rights.includes('read')) }
}
/** For work that goes on after its person has left the page, and costs: are they still on the roster, and may they still read this museum? */
export async function mayStillBe(q: Q, person: string, museum: string): Promise<boolean> {
  const u = await q.one<UserRow>('SELECT * FROM users WHERE id = $1', [person])
  return !!u && (await rightsOf(q, toSignedIn(u))).in(museum).rights.includes('read')
}
/** Before anything is written for somebody: may this address, which they have just proved, come in? Their account is not looked at, so the answer tells nothing of it. */
export async function mustBeOnList(q: Q, address: string): Promise<void> { if (!(await rightsOf(q, { email: address, verified: true })).admitted) notOnList(address) }
