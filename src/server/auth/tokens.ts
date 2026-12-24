/** Agents' tokens: a random word, of which only the hash is kept. It stands for one person and never has more rights than they. */
import 'server-only'
import type { AgentScope } from '@/shared/types'
import { nowIso, type Q } from '../db'
import { hashOf, toSignedIn, type SignedIn, type UserRow } from './session'

export const SCOPES: readonly AgentScope[] = ['read', 'propose', 'draft']
export interface AgentToken { id: string; name: string; scopes: AgentScope[]; person: SignedIn }

export async function agentOf(q: Q, header: string): Promise<AgentToken | null> {
  const token = /^Bearer ([\w.~+/-]{20,200}=*)$/i.exec(header)?.[1]
  if (!token) return null
  const t = await q.one<{ id: string; client: string; scopes: unknown; person: string }>(
    'SELECT id, client, scopes, person FROM sd_tokens WHERE hash = $1 AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at > $2)', [hashOf(token), nowIso()])
  const u = t && (await q.one<UserRow>('SELECT * FROM users WHERE id = $1', [t.person]))
  if (!t || !u) return null
  await q.run("UPDATE sd_tokens SET last_used = $2 WHERE id = $1 AND (last_used IS NULL OR last_used < $2::timestamptz - interval '1 minute')", [t.id, nowIso()])
  return { id: t.id, name: t.client, scopes: Array.isArray(t.scopes) ? SCOPES.filter((s) => (t.scopes as unknown[]).includes(s)) : [], person: toSignedIn(u) }
}
