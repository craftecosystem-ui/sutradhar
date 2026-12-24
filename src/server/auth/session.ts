/**
 * Accounts and sessions are the museums' own tables: one account for a person everywhere. The cookie has its own name, so
 * signing out here signs nobody out of a museum. `users.role` belongs to the museums and is never written here: they work
 * it out from their own settings at every sign-in, and another set of owners here would change people's role there.
 */
import 'server-only'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { BASE } from '@/shared/base'
import type { Person } from '@/shared/types'
import { config } from '../config'
import { nowIso, type Db, type Q } from '../db'
import { HttpError } from '../errors'

export const COOKIE = 'sutradhar_session'
export interface UserRow { id: string; email: string; display_name: string; role: string; email_verified: number; google_sub: string | null }
/** `verified`: the address is known to be theirs. Without it no right is ever given. */
export interface SignedIn extends Person { verified: boolean; museumRole: string; /** When this browser signed in; not there for an agent. */ since?: string }

export const toSignedIn = (u: UserRow): SignedIn => ({ id: u.id, email: u.email, name: u.display_name, verified: Number(u.email_verified) === 1, museumRole: u.role })
export const hashOf = (token: string) => createHash('sha256').update(token).digest('hex')

export function readCookie(req: Request, name = COOKIE): string | undefined {
  for (const part of (req.headers.get('cookie') ?? '').split(';')) {
    const i = part.indexOf('=')
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim()
  }
  return undefined
}
// for the address that was opened and nobody beside it (no Domain), and sent only with what is asked under /sutradhar
const cookie = (value: string, seconds: number) => [`${COOKIE}=${value}`, `Path=${BASE}`, `Max-Age=${seconds}`, 'HttpOnly', 'SameSite=Lax', ...(config.production ? ['Secure'] : [])].join('; ')

export async function startSession(q: Q, headers: Headers, userId: string) {
  const token = randomBytes(32).toString('base64url'), seconds = config.sessionDays * 86400
  await q.run('INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES ($1, $2, $3, $4)', [hashOf(token), userId, nowIso(), Date.now() + seconds * 1000])
  headers.append('set-cookie', cookie(token, seconds))
  return token
}
export async function endSession(q: Q, req: Request, headers: Headers) {
  const token = readCookie(req)
  if (token) await q.run('DELETE FROM sessions WHERE token_hash = $1', [hashOf(token)])
  headers.append('set-cookie', cookie('', 0))
}
export async function personOf(q: Q, req: Request): Promise<SignedIn | null> {
  const token = readCookie(req)
  if (!token || token.length > 200) return null
  const u = await q.one<UserRow & { since: string }>('SELECT u.*, s.created_at AS since FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = $1 AND s.expires_at > $2', [hashOf(token), Date.now()])
  return u ? { ...toSignedIn(u), since: u.since } : null
}

const ADDRESS = /^[^\s@,;<>"]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z0-9-]{2,}$/i
export const isAddress = (v: string) => ADDRESS.test(v) && v.length <= 200

/** A new account as the museums make one: a visitor, with no password. */
export async function makeAccount(q: Q, email: string, name: string, googleSub: string | null): Promise<UserRow> {
  const id = randomUUID()
  await q.run(
    `INSERT INTO users (id, email, display_name, role, password_hash, created_at, manual_role, email_verified, google_sub)
     VALUES ($1, $2, $3, 'visitor', '', $4, NULL, 1, $5)`, [id, email, name.trim().slice(0, 60) || email.slice(0, email.indexOf('@')), nowIso(), googleSub])
  return (await q.one<UserRow>('SELECT * FROM users WHERE id = $1', [id]))!
}

/** What Google says about somebody, already checked. */
export interface GoogleClaims { sub: string; email: string; name?: string }
/**
 * The account of a Google identity, by the same rules as the museums (src/server/handlers/auth.ts there): known by `sub`;
 * else the account with that address is linked, and one whose address was never proved loses its password and sessions
 * first, because whoever made it may not own the address; else a new account.
 */
export function accountOf(db: Db, c: GoogleClaims): Promise<UserRow> {
  const email = c.email.trim().toLowerCase()
  return db.tx(async (q) => {
    await q.query('SELECT pg_advisory_xact_lock($1, hashtext($2))', [72_2702, c.sub])
    let u = await q.one<UserRow>('SELECT * FROM users WHERE google_sub = $1', [c.sub])
    const same = await q.one<UserRow>('SELECT * FROM users WHERE email = $1', [email])
    if (u) {
      // who has the old address now is not known: rights go by the address that was proved, never by the one an account still carries
      if (u.email !== email && same) throw new HttpError(409, 'conflict', 'Your Google account has another address than before, and that one has an account of its own here.')
      if (u.email !== email) await q.run('UPDATE users SET email = $1, email_verified = 1 WHERE id = $2', [email, u.id])
    } else if (same) {
      if (same.google_sub) throw new HttpError(409, 'conflict', 'This address belongs to another Google account.')
      if (Number(same.email_verified) !== 1) {
        await q.run("UPDATE users SET password_hash = '' WHERE id = $1", [same.id])
        await q.run('DELETE FROM sessions WHERE user_id = $1', [same.id])
      }
      await q.run('UPDATE users SET google_sub = $1, email_verified = 1 WHERE id = $2', [c.sub, same.id])
      u = same
    } else u = await makeAccount(q, email, c.name ?? '', c.sub)
    await q.run('UPDATE users SET last_login_at = $1 WHERE id = $2', [nowIso(), u.id])
    return (await q.one<UserRow>('SELECT * FROM users WHERE id = $1', [u.id]))!
  })
}
