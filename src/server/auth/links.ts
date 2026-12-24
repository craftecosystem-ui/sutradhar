/**
 * Links that open one thing once: to choose a password (invitation: seven days; forgotten: half an hour), and the word somebody who was
 * turned away may ask with. 32 random bytes, of which only the hash is kept. In an address they stand after the "#", which a browser
 * sends to nobody, so they are in no log.
 */
import 'server-only'
import { randomBytes } from 'node:crypto'
import { BASE } from '@/shared/base'
import { boxOf } from '@/shared/address'
import { config } from '../config'
import { nowIso, type Q } from '../db'
import { hashOf } from './session'

export type LinkKind = 'ask' | 'invite' | 'reset'
export interface LinkRow { hash: string; kind: LinkKind; address: string; name: string | null; by_email: string | null; at: string; ends: string }
const MINUTE = 60_000, LASTS: Record<LinkKind, number> = { ask: 15 * MINUTE, invite: 7 * 24 * 60 * MINUTE, reset: 30 * MINUTE }
export const endOf = (kind: LinkKind) => new Date(Date.now() + LASTS[kind]).toISOString()

/** A new one ends the older ones to the same end. */
export async function makeLink(q: Q, kind: LinkKind, address: string, by: string | null = null, name: string | null = null): Promise<string> {
  const token = randomBytes(32).toString('base64url')
  await endLinks(q, address, kind === 'ask' ? ['ask'] : ['invite', 'reset'])
  await q.run('INSERT INTO sd_links (hash, kind, address, name, by_email, at, ends) VALUES ($1, $2, $3, $4, $5, $6, $7)', [hashOf(token), kind, address.trim().toLowerCase(), name, by, nowIso(), endOf(kind)])
  return token
}
export async function endLinks(q: Q, address: string, kinds: LinkKind[] = ['ask', 'invite', 'reset']): Promise<void> {
  const mine = await q.query<{ hash: string; address: string }>("SELECT hash, address FROM sd_links WHERE used_at IS NULL AND ended_at IS NULL AND ends > now() AND kind = ANY(string_to_array($1, ','))", [kinds.join(',')])
  for (const l of mine) if (boxOf(l.address) === boxOf(address)) await q.run('UPDATE sd_links SET ended_at = $2 WHERE hash = $1', [l.hash, nowIso()])
}
const OPEN = "used_at IS NULL AND ended_at IS NULL AND ends > now() AND kind = ANY(string_to_array($2, ','))"
const good = (token: unknown): token is string => typeof token === 'string' && /^[\w-]{43}$/.test(token)
export const lookAt = async (q: Q, token: unknown, kinds: LinkKind[]) => (good(token) ? q.one<LinkRow>(`SELECT * FROM sd_links WHERE hash = $1 AND ${OPEN}`, [hashOf(token), kinds.join(',')]) : undefined)
/** Two at once: one of them. */
export const useLink = async (q: Q, token: unknown, kinds: LinkKind[]) => (good(token) ? q.one<LinkRow>(`UPDATE sd_links SET used_at = now() WHERE hash = $1 AND ${OPEN} RETURNING *`, [hashOf(token), kinds.join(',')]) : undefined)
export const passwordLink = (token: string) => `${config.address}${BASE}/set-password#${token}`
/** For the scheduler. */
export const forgetLinks = (q: Q) => q.run("DELETE FROM sd_links WHERE ends < now() - interval '30 days' OR (kind = 'ask' AND ends < now() - interval '1 day')")
