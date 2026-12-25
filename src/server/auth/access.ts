/**
 * Who may do what in which museum. The sum of: the owners named in the server's settings; grants here, for an address or a
 * whole domain, in one museum or all; and, as a floor, the museums' own access list (read, never written): a curator there
 * is a curator here, an admin there an editor. Only a proved address counts.
 */
import 'server-only'
import { boxOf } from '@/shared/address'
import { RIGHTS, type Access, type Right, type Role } from '@/shared/types'
import { config } from '../config'
import type { Q } from '../db'
import { notOnList } from '../errors'
import { makeLink } from './links'
import { toSignedIn, type SignedIn, type UserRow } from './session'

export const EVERY = '*'
export const isFixedOwner = (email: string) => config.owners.some((o) => boxOf(o) === boxOf(email))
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
  /** The names of every role they have, wherever it comes from. */
  roles: ReadonlySet<string>
  /** Why not, when the roster says something of them. */
  standing: Standing | null
}
interface Hit { museum: string; role: string; rights: Right[]; from: Access['from'][number] }
const SHARED: Record<string, string> = { admin: 'editor', curator: 'curator' }

/** The mailbox of an address (src/shared/address.ts, boxOf), as the database works it out. */
export const boxSql = (x: string) => `(CASE WHEN ${x} ~* '^[^@+]*[^@+.][^@+]*([+][^@]*)?@(gmail|googlemail)[.]com$' THEN replace(split_part(split_part(lower(${x}), '@', 1), '+', 1), '.', '') || '@gmail.com' ELSE lower(${x}) END)`
/** What people are called: the name they gave themselves, else the one on the roster. null: only the address is known. */
export async function namesOf(q: Q, addresses: string[]): Promise<(address: string) => string | null> {
  const boxes = [...new Set(addresses.filter(Boolean).map(boxOf))]
  if (!boxes.length) return () => null
  const at = boxes.map((_, i) => `$${i + 1}`).join(', '), names = new Map<string, string>()
  for (const r of await q.query<{ box: string; name: string | null }>(`SELECT box, name FROM sd_people WHERE box IN (${at}) UNION ALL SELECT ${boxSql('email')}, display_name FROM users WHERE ${boxSql('email')} IN (${at})`, boxes)) { const n = r.name?.trim(); if (n && !n.includes('@')) names.set(r.box, n) }
  return (a) => names.get(boxOf(a)) ?? null
}
/** Barred: asked for access and was refused, or suspended, or a guest whose time is over. Also when their domain is on the list. */
export type Standing = 'waiting' | 'refused' | 'suspended' | 'ended'
interface Found { k: 'person' | 'domain' | 'grant' | 'shared'; a: string; b: string; own: boolean; over: boolean }

/** Everything that says something about an address, in one question. */
export async function rightsOf(q: Q, who: Pick<SignedIn, 'email' | 'verified'>): Promise<Rights> {
  const list = await roles(q), by = new Map(list.map((r) => [r.id, r])), hits: Hit[] = []
  let standing: Standing | null = null
  const add = (museum: string, role: string, from: Hit['from']) => { const r = by.get(role); if (r) hits.push({ museum, role, rights: r.rights, from }) }
  if (who.verified) {
    const box = boxOf(who.email), domain = domainOf(who.email.toLowerCase())
    const found = await q.query<Found>(
      `SELECT CASE WHEN box = $1 THEN 'person' ELSE 'domain' END AS k, state AS a, '' AS b, box = $1 AS own, coalesce(ends <= now(), false) AS over FROM sd_people WHERE box = $1 OR box = $2
       UNION ALL SELECT 'grant', museum, role, pattern <> $2, false FROM sd_grants WHERE ${boxSql('pattern')} = $1 OR pattern = $2
       UNION ALL SELECT 'shared', role, '', pattern <> $2, false FROM access_list WHERE (${boxSql('pattern')} = $1 OR pattern = $2) AND role <> 'master'`, [box, domain])
    const me = found.find((f) => f.k === 'person'), all = found.find((f) => f.k === 'domain'), out = !!all && (all.a !== 'active' || all.over)
    standing = me ? (me.a === 'active' ? (me.over ? 'ended' : null) : (me.a as Standing)) : null
    if (isFixedOwner(who.email)) { standing = null; add(EVERY, 'owner', 'settings') }
    if (!standing || standing === 'waiting') for (const f of found) {
      if (!f.own && out) continue
      if (f.k === 'grant') add(f.a, f.b, f.own ? 'grant' : 'domain')
      if (f.k === 'shared' && SHARED[f.a]) add(EVERY, SHARED[f.a], 'shared')
    }
  }
  const sum = (h: Hit[]): Access => ({
    role: list.find((r) => h.some((x) => x.role === r.id))?.id ?? null,
    rights: RIGHTS.filter((r) => h.some((x) => x.rights.includes(r))),
    from: [...new Set(h.map((x) => x.from))],
  })
  return { in: (m) => sum(hits.filter((h) => h.museum === EVERY || h.museum === m)), everywhere: sum(hits.filter((h) => h.museum === EVERY)).rights, admitted: hits.some((h) => h.rights.includes('read')), roles: new Set(hits.map((h) => h.role)), standing }
}
/** For work that goes on after its person has left the page, and costs: are they still on the roster, and may they still read this museum? */
export async function mayStillBe(q: Q, person: string, museum: string): Promise<boolean> {
  const u = await q.one<UserRow>('SELECT * FROM users WHERE id = $1', [person])
  return !!u && (await rightsOf(q, toSignedIn(u))).in(museum).rights.includes('read')
}
/**
 * Somebody has proved an address that may not come in. They are told which one it was and how it stands, and, where asking makes
 * sense, given a word with which that address, and no other, can ask for access within a quarter of an hour.
 */
export async function turnAway(q: Q, address: string, standing: Standing | null): Promise<never> {
  if (standing && standing !== 'ended') return notOnList(address, standing)
  return notOnList(address, standing, await makeLink(q, 'ask', address))
}
/** Before anything is written for somebody: may this address, which they have just proved, come in? Their account is not looked at, so the answer tells nothing of it. */
export async function mustBeOnList(q: Q, address: string): Promise<void> {
  const r = await rightsOf(q, { email: address, verified: true })
  if (!r.admitted) await turnAway(q, address, r.standing)
}
