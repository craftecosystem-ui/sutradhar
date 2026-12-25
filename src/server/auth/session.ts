/**
 * Accounts and sessions are the museums' own tables: one account for a person everywhere. The cookie has its own name, so
 * signing out here signs nobody out of a museum. `users.role` belongs to the museums and is never given here: they work
 * it out from their own settings at every sign-in, and another set of owners here would change people's role there. It is only taken
 * away, with the role given by hand, when a Google account comes with another address: both were given to the old one.
 */
import 'server-only'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { BASE } from '@/shared/base'
import type { Person } from '@/shared/types'
import { config } from '../config'
import { nowIso, type Db, type Q } from '../db'
import { HttpError } from '../errors'

export const COOKIE = 'sutradhar_session', STEP_COOKIE = 'sutradhar_step'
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
export const cookie = (value: string, seconds: number, name = COOKIE) => [`${name}=${value}`, `Path=${BASE}`, `Max-Age=${seconds}`, 'HttpOnly', 'SameSite=Lax', ...(config.production ? ['Secure'] : [])].join('; ')

export type Way = 'google' | 'password' | 'link' | 'dev'
/** "Chrome on Windows": enough to know one's own browsers again, and no more than that is kept. */
export function browserOf(req?: Request): string {
  const a = req?.headers.get('user-agent') ?? ''
  const name = /Edg\//.test(a) ? 'Edge' : /OPR\//.test(a) ? 'Opera' : /SamsungBrowser/.test(a) ? 'Samsung Internet' : /Firefox|FxiOS/.test(a) ? 'Firefox' : /Chrome|CriOS/.test(a) ? 'Chrome' : /Safari/.test(a) ? 'Safari' : ''
  const on = /iPhone/.test(a) ? 'iPhone' : /iPad/.test(a) ? 'iPad' : /Android/.test(a) ? 'Android' : /Windows/.test(a) ? 'Windows' : /Mac OS X/.test(a) ? 'Mac' : /CrOS/.test(a) ? 'Chromebook' : /Linux/.test(a) ? 'Linux' : ''
  return name && on ? `${name} on ${on}` : name || on
}
/**
 * The row in the museums' `sessions` is what the cookie stands for; the one in `sd_sessions` says that it is ours. A session of a
 * museum, put into our cookie, is none here; and ours can be ended without signing anybody out of a museum.
 */
export async function startSession(q: Q, headers: Headers, userId: string, way: Way = 'google', req?: Request) {
  const token = randomBytes(32).toString('base64url'), seconds = config.sessionDays * 86400
  await q.run('INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES ($1, $2, $3, $4)', [hashOf(token), userId, nowIso(), Date.now() + seconds * 1000])
  await q.run('INSERT INTO sd_sessions (hash, person, way, browser, at, seen_at) VALUES ($1, $2, $3, $4, $5, $5)', [hashOf(token), userId, way, browserOf(req), nowIso()])
  headers.append('set-cookie', cookie(token, seconds))
  return token
}
export async function endSession(q: Q, req: Request, headers: Headers) {
  const token = readCookie(req)
  // a museum's session in our cookie is not ours to end
  if (token && (await q.run('UPDATE sd_sessions SET ended_at = $2 WHERE hash = $1 AND ended_at IS NULL', [hashOf(token), nowIso()]))) await q.run('DELETE FROM sessions WHERE token_hash = $1', [hashOf(token)])
  headers.append('set-cookie', cookie('', 0))
}
/** All of somebody's sessions here, but for one; `museums`: those at the museums too, for when the password they share has changed. */
export async function endSessions(q: Q, person: string, o: { but?: string; museums?: boolean } = {}): Promise<void> {
  const but = o.but ?? ''
  if (o.museums) await q.run('DELETE FROM sessions WHERE user_id = $1 AND token_hash <> $2', [person, but])
  else await q.run('DELETE FROM sessions WHERE user_id = $1 AND token_hash <> $2 AND token_hash IN (SELECT hash FROM sd_sessions WHERE person = $1)', [person, but])
  await q.run('UPDATE sd_sessions SET ended_at = $3 WHERE person = $1 AND hash <> $2 AND ended_at IS NULL', [person, but, nowIso()])
  // nor does a first step that was done before go on
  await q.run('DELETE FROM sd_second_steps WHERE person = $1', [person])
}
const SEEN = 5 * 60_000
export async function personOf(q: Q, req: Request): Promise<SignedIn | null> {
  const token = readCookie(req)
  if (!token || token.length > 200) return null
  const u = await q.one<UserRow & { since: string; seen_at: string }>('SELECT u.*, s.created_at AS since, d.seen_at FROM sessions s JOIN sd_sessions d ON d.hash = s.token_hash AND d.ended_at IS NULL JOIN users u ON u.id = s.user_id WHERE s.token_hash = $1 AND s.expires_at > $2', [hashOf(token), Date.now()])
  if (u && Date.now() - Date.parse(u.seen_at) > SEEN) await q.run('UPDATE sd_sessions SET seen_at = $2 WHERE hash = $1', [hashOf(token), nowIso()])
  return u ? { ...toSignedIn(u), since: u.since } : null
}

export { isAddress } from '@/shared/address'

/** A new account as the museums make one: a visitor, with no password. */
export async function makeAccount(q: Q, email: string, name: string, googleSub: string | null): Promise<UserRow> {
  const id = randomUUID()
  await q.run(
    `INSERT INTO users (id, email, display_name, role, password_hash, created_at, manual_role, email_verified, google_sub)
     VALUES ($1, $2, $3, 'visitor', '', $4, NULL, 1, $5)`, [id, email, name.trim().slice(0, 60) || email.slice(0, email.indexOf('@')), nowIso(), googleSub])
  return (await q.one<UserRow>('SELECT * FROM users WHERE id = $1', [id]))!
}

/**
 * Somebody has just proved that this address is theirs. At a museum anybody can make an account with any address and a password, so
 * for one that was not proved before, that password and every session made with it are thrown away first: they may be a stranger's.
 */
export async function proved(q: Q, u: UserRow): Promise<void> {
  if (Number(u.email_verified) === 1) return
  await q.run("UPDATE users SET password_hash = '', email_verified = 1 WHERE id = $1", [u.id])
  await endSessions(q, u.id, { museums: true })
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
      if (u.email !== email) await q.run("UPDATE users SET email = $1, email_verified = 1, manual_role = NULL, role = 'visitor' WHERE id = $2", [email, u.id])
    } else if (same) {
      if (same.google_sub) throw new HttpError(409, 'conflict', 'This address belongs to another Google account.')
      await proved(q, same)
      await q.run('UPDATE users SET google_sub = $1 WHERE id = $2', [c.sub, same.id])
      u = same
    } else u = await makeAccount(q, email, c.name ?? '', c.sub)
    await q.run('UPDATE users SET last_login_at = $1 WHERE id = $2', [nowIso(), u.id])
    return (await q.one<UserRow>('SELECT * FROM users WHERE id = $1', [u.id]))!
  })
}
