/**
 * Who may do what in which museum. The sum of: the owners named in the server's settings; grants here, for an address or a
 * whole domain, in one museum or all; and, as a floor, the museums' own access list (read, never written): an admin there
 * is a curator here, a curator there an editor. Only a proved address counts.
 */
import 'server-only'
import { RIGHTS, type Access, type Right, type Role } from '@/shared/types'
import { config } from '../config'
import type { Q } from '../db'
import type { SignedIn } from './session'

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
}
interface Hit { museum: string; role: string; rights: Right[]; from: Access['from'][number] }
const SHARED: Record<string, string> = { admin: 'curator', curator: 'editor' }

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
  return { in: (m) => sum(hits.filter((h) => h.museum === EVERY || h.museum === m)), everywhere: sum(hits.filter((h) => h.museum === EVERY)).rights }
}
