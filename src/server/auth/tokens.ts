/** Agents' tokens: a random word, of which only the hash is kept. It stands for one person and never has more rights than they. */
import 'server-only'
import { boxOf } from '@/shared/address'
import type { AgentScope, ConnectionLimits } from '@/shared/types'
import { nowIso, type Q } from '../db'
import { domainOf, rightsOf } from './access'
import { limitsOf } from './limits'
import { endSessions, hashOf, toSignedIn, type SignedIn, type UserRow } from './session'

export const SCOPES: readonly AgentScope[] = ['read', 'propose', 'draft']
export interface AgentToken { id: string; key: string; name: string; scopes: AgentScope[]; limits: ConnectionLimits; /** It works while nobody is there (agent/helpers.ts). */ helper: boolean; person: SignedIn }

export const onList = async (q: Q, u: UserRow) => (await rightsOf(q, toSignedIn(u))).admitted
export const endTokens = (q: Q, person: string) => q.run('UPDATE sd_tokens SET revoked_at = $2 WHERE person = $1 AND revoked_at IS NULL', [person, nowIso()])
/** After somebody, or a whole domain, was taken off or suspended: the sessions and connections of all who may no longer come in end now. Their sessions at the museums are the museums'. */
export async function endAccess(q: Q, pattern: string): Promise<void> {
  const people = await q.query<UserRow>('SELECT * FROM users WHERE id IN (SELECT person FROM sd_tokens WHERE revoked_at IS NULL UNION SELECT person FROM sd_sessions WHERE ended_at IS NULL)')
  for (const u of people) if ((boxOf(u.email) === boxOf(pattern) || domainOf(u.email) === pattern) && !(await onList(q, u))) { await endTokens(q, u.id); await endSessions(q, u.id) }
}

export async function agentOf(q: Q, header: string): Promise<AgentToken | null> {
  const token = /^Bearer ([\w.~+/-]{20,200}=*)$/i.exec(header)?.[1]
  if (!token) return null
  const t = await q.one<{ id: string; client: string; app: string | null; scopes: unknown; limits: unknown; person: string }>(
    'SELECT id, client, app, scopes, limits, person FROM sd_tokens WHERE hash = $1 AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at > $2)', [hashOf(token), nowIso()])
  const u = t && (await q.one<UserRow>('SELECT * FROM users WHERE id = $1', [t.person]))
  if (!t || !u) return null
  // off the roster: every connection of theirs ends
  if (!(await onList(q, u))) { await endTokens(q, u.id); return null }
  await q.run("UPDATE sd_tokens SET last_used = $2 WHERE id = $1 AND (last_used IS NULL OR last_used < $2::timestamptz - interval '1 minute')", [t.id, nowIso()])
  return { id: t.id, key: `${t.person} ${t.app ?? t.id}`, name: t.client, scopes: Array.isArray(t.scopes) ? SCOPES.filter((s) => (t.scopes as unknown[]).includes(s)) : [], limits: limitsOf(t.limits), helper: t.app?.startsWith('helper:') ?? false, person: toSignedIn(u) }
}
