/**
 * Coming in by address and password, beside Google; links to choose one; asking for access.
 *
 * At the museums anybody can make an account with any address and a password, without proving it. So a password counts here only for an
 * address that was proved, and proving it throws away what was made before (session.ts, proved). What a stranger could learn or use is
 * kept from them: one answer for "no such address", "wrong password" and "not proved", with the same work behind each; one answer to
 * "forgotten", sent before anything is looked up.
 */
import 'server-only'
import { boxOf, isAddress } from '@/shared/address'
import { strengthOf } from '@/shared/password'
import type { LinkSeen, Me, Ways } from '@/shared/types'
import type { Call } from '../api/call'
import { nowIso, type Db, type Q, type Tx } from '../db'
import { bad, HttpError } from '../errors'
import { changed, forgotten, wanted } from '../letters'
import { canMail } from '../mail'
import { afterAnswer } from '../museum/whole'
import { log } from '../museum/log'
import { forgetPost, post } from '../post'
import { config } from '../config'
import { EVERY, mustBeOnList, rightsOf } from './access'
import { endLinks, endOf, forgetLinks, lookAt, makeLink, passwordLink, useLink } from './links'
import { fits, hashPassword } from './password'
import { prefsOf } from './prefs'
import { secondSeen } from './second'
import { endSessions, hashOf, makeAccount, proved, readCookie, type UserRow, type Way } from './session'
import { endTokens } from './tokens'
import { ADDRESS, clear, count, forgetTries, giveBack, hourly, PAIR, PLACE, tooMany } from './tries'

export type Enter = (c: Call, u: UserRow, way: Way) => Promise<Me>
type WithHash = UserRow & { password_hash: string }
export const placeOf = (req: Request) => req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'here'
const low = (v: unknown) => (typeof v === 'string' ? v.trim().toLowerCase() : '')
const WRONG = 'That address and password do not fit together. If you made the password at a museum and have never signed in here, choose “Forgot password?” first.'
/** Who to ask, in a letter: whoever added them, else nobody by name. */
const adder = async (q: Q, address: string) => (await q.one<{ by: string | null }>('SELECT added_by AS by FROM sd_people WHERE box = $1', [boxOf(address)]))?.by ?? null

export const withPassword = (enter: Enter) => async (c: Call): Promise<Me> => {
  const b = await c.json(16_384), email = low(b.email), password = typeof b.password === 'string' ? b.password : '', place = placeOf(c.req)
  if (!email || !password) return bad('Write your address and your password.', email ? 'password' : 'email')
  // counted before anything is looked up, and for every address alike; the address last, so that one connection that has to wait
  // does not hold it closed for the one it belongs to
  for (const [l, what] of [[PLACE, place], [PAIR, `${place} ${email}`], [ADDRESS, email]] as const) { const s = await count(c.db, l, what); if (s) return tooMany(s) }
  const u = await c.db.one<WithHash>('SELECT * FROM users WHERE email = $1', [email])
  const ok = await fits(password.slice(0, 1000), u && Number(u.email_verified) === 1 ? u.password_hash : null)
  if (!u || !ok) throw new HttpError(401, 'wrong_password', WRONG)
  await giveBack(c.db, PLACE, place)
  await mustBeOnList(c.db, u.email)
  await clear(c.db, PAIR, `${place} ${email}`); await clear(c.db, ADDRESS, email)
  await c.db.run('UPDATE users SET last_login_at = $1 WHERE id = $2', [nowIso(), u.id])
  return enter(c, u, 'password')
}

/** The same answer for every address, given before it is looked at. */
export async function forgot(c: Call): Promise<{ ok: true }> {
  const email = low((await c.json(4096)).email)
  if (!isAddress(email)) return bad('Write a whole address.', 'email')
  const s = await count(c.db, PLACE, placeOf(c.req))
  if (s) return tooMany(s)
  await afterAnswer(sendForgotten(c.db, email))
  return { ok: true }
}
async function sendForgotten(db: Db, email: string): Promise<void> {
  if (!canMail() || !config.address || !(await rightsOf(db, { email, verified: true })).admitted || !(await hourly(db, 'forgot', boxOf(email), 3))) return
  await post(db, 'reset', forgotten(email, await adder(db, email), passwordLink(await db.tx((q) => makeLink(q, 'reset', email)))), endOf('reset'))
}

const OVER = 'This link has been used, or is too old. Ask for a new one under “Forgot password?”.'
/** Sent in a body, never in an address, so that the link is in no log. */
export async function seeLink(c: Call): Promise<LinkSeen> {
  const s = await count(c.db, PLACE, placeOf(c.req))
  if (s) return tooMany(s)
  const l = await lookAt(c.db, (await c.json(4096)).token, ['invite', 'reset'])
  if (!l) throw new HttpError(410, 'link_over', OVER)
  return { address: l.address, kind: l.kind as 'invite' | 'reset', until: l.ends, name: l.name }
}
/** A right password, or what is wrong with it. */
function strong(password: unknown, about: string[]): string {
  const p = typeof password === 'string' ? password : '', s = strengthOf(p, about)
  return s.ok ? p : bad(s.words, 'password')
}
export const byLink = (enter: Enter) => async (c: Call): Promise<Me> => {
  const s = await count(c.db, PLACE, placeOf(c.req))
  if (s) return tooMany(s)
  const b = await c.json(16_384), seen = await lookAt(c.db, b.token, ['invite', 'reset'])
  if (!seen) throw new HttpError(410, 'link_over', OVER)
  const hash = await hashPassword(strong(b.password, [seen.address, seen.name ?? '']))
  const u = await c.db.tx(async (q) => {
    const l = await useLink(q, b.token, ['invite', 'reset'])
    if (!l) throw new HttpError(410, 'link_over', OVER)
    if (!(await rightsOf(q, { email: l.address, verified: true })).admitted) return null
    await q.query('SELECT pg_advisory_xact_lock($1, hashtext($2))', [72_2703, l.address])
    const u = (await q.one<UserRow>('SELECT * FROM users WHERE email = $1 FOR UPDATE', [l.address])) ?? (await makeAccount(q, l.address, l.name ?? '', null))
    await proved(q, u)
    await q.run('UPDATE users SET password_hash = $2, last_login_at = $3 WHERE id = $1', [u.id, hash, nowIso()])
    // whoever had come in by the old one is out: here, at the museums, and through a program
    await endSessions(q, u.id, { museums: true }); await endTokens(q, u.id); await endLinks(q, l.address)
    await log(q, null, { id: u.id, email: u.email, agent: null }, 'password', 'Chose a password by a link', { kind: 'person', id: boxOf(u.email) })
    return { ...u, email_verified: 1 }
  })
  // outside the transaction, which would take the word to ask with back
  if (!u) { await mustBeOnList(c.db, seen.address); throw new HttpError(410, 'link_over', OVER) }
  await clear(c.db, ADDRESS, u.email); await clear(c.db, PAIR, `${placeOf(c.req)} ${u.email}`)
  await tell(c.db, u.email)
  return enter(c, u, 'link')
}
const tell = async (db: Db, email: string) => post(db, 'changed', changed(email, await adder(db, email), `${new Date().toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Kolkata' })} (Indian time)`))

/** How somebody can come in, for their account page. */
export async function myWays(c: Call): Promise<Ways> {
  const u = await c.db.one<{ password: boolean; google: boolean }>("SELECT password_hash LIKE 'scrypt$%' AS password, google_sub IS NOT NULL AS google FROM users WHERE id = $1", [c.who.person.id])
  return { password: !!u?.password, google: !!u?.google, second: await secondSeen(c.db, c.who.person.id) }
}
/** From the account page, after a sign-in of today: the first one, or another. Whoever has one must know it. */
export async function changePassword(c: Call): Promise<{ ok: true }> {
  const b = await c.json(16_384), { person } = c.who, u = (await c.db.one<WithHash>('SELECT * FROM users WHERE id = $1', [person.id]))!
  if (u.password_hash.startsWith('scrypt$')) {
    const s = await count(c.db, PAIR, `own ${person.id}`)
    if (s) return tooMany(s)
    if (typeof b.now !== 'string' || !(await fits(b.now.slice(0, 1000), u.password_hash))) return bad('This is not your password of now. If you have forgotten it, sign out and choose “Forgot password?”.', 'now')
  }
  const next = strong(b.password, [person.email, person.name])
  if (b.now === next) return bad('This is the one you have already.', 'password')
  const hash = await hashPassword(next)
  await c.db.tx(async (q) => {
    // somebody else may have changed it in between
    if (!(await q.run('UPDATE users SET password_hash = $2 WHERE id = $1 AND password_hash = $3', [person.id, hash, u.password_hash]))) throw new HttpError(409, 'conflict', 'Your password was changed meanwhile. Load the page again.')
    await endSessions(q, person.id, { museums: true, but: hashOf(readCookie(c.req) ?? '') }); await endLinks(q, person.email)
    await log(q, null, { id: person.id, email: person.email, agent: null }, 'password', u.password_hash ? 'Changed their password' : 'Chose their first password', { kind: 'person', id: boxOf(person.email) })
  })
  await clear(c.db, PAIR, `own ${person.id}`)
  await tell(c.db, person.email)
  return { ok: true }
}

/* ------------------------------------------------------------------ asking for access */
/** So many may wait; more would hide the real ones. */
export const WAITING_MOST = 200
export async function askForAccess(c: Call): Promise<{ ok: true }> {
  const b = await c.json(4096), why = typeof b.why === 'string' ? b.why.replace(/\s+/g, ' ').trim() : ''
  if (why.length > 300) return bad('In one line, please: 300 letters at most.', 'why')
  const name = typeof b.name === 'string' ? b.name.replace(/\s+/g, ' ').trim().slice(0, 60) : ''
  const asked = await c.db.tx(async (q: Tx) => {
    const l = await useLink(q, b.ask, ['ask'])
    if (!l) throw new HttpError(410, 'link_over', 'That took too long. Please sign in once more and then ask.')
    await q.query('SELECT pg_advisory_xact_lock($1)', [72_2704])
    const box = boxOf(l.address), was = await q.one<{ state: string; over: boolean }>('SELECT state, coalesce(ends <= now(), false) AS over FROM sd_people WHERE box = $1 FOR UPDATE', [box])
    // a bar stays, whoever asks and however often; it is counted, so that an owner sees it
    if (was && !(was.state === 'active' && was.over)) { await q.run('UPDATE sd_people SET asks = asks + 1, asked_at = $2 WHERE box = $1', [box, nowIso()]); return null }
    if (((await q.one<{ n: number }>("SELECT count(*) AS n FROM sd_people WHERE state = 'waiting'"))?.n ?? 0) >= WAITING_MOST) throw new HttpError(429, 'too_many', 'Too many requests are waiting already. Please ask an owner of the museum directly.')
    await q.run("INSERT INTO sd_people (box, shown, name, state, why, asked_at, asks, added_at) VALUES ($1, $2, $3, 'waiting', $4, $5, 1, $5) ON CONFLICT (box) DO UPDATE SET state = 'waiting', why = excluded.why, asked_at = excluded.asked_at, asks = sd_people.asks + 1, name = coalesce(sd_people.name, excluded.name)", [box, l.address, name || null, why, nowIso()])
    await log(q, null, { id: null, email: l.address, agent: null }, 'access', `${l.address} asks for access`, { kind: 'person', id: box })
    return l.address
  })
  if (asked) await afterAnswer(tellOwners(c.db, asked, why))
  return { ok: true }
}
async function tellOwners(db: Db, who: string, why: string): Promise<void> {
  if (!canMail() || !config.address) return
  const named = await db.query<{ pattern: string }>("SELECT pattern FROM sd_grants WHERE museum = $1 AND role = 'owner' AND pattern NOT LIKE '@%'", [EVERY])
  for (const to of new Set([...config.owners, ...named.map((n) => n.pattern)])) {
    const u = await db.one<{ id: string }>('SELECT id FROM users WHERE email = $1', [to])
    if ((u && !(await prefsOf(db, u.id)).emails.waiting) || !(await rightsOf(db, { email: to, verified: true })).everywhere.includes('people') || !(await hourly(db, 'asked', to, 1))) continue
    await post(db, 'asked', wanted(to, who, why))
  }
}
/** For the scheduler. */
export async function tidyDoor(db: Db): Promise<number> {
  return (await forgetTries(db)) + (await forgetLinks(db)) + (await forgetPost(db)) + (await db.run('DELETE FROM sd_second_steps WHERE ends < now()')) + (await db.run("DELETE FROM sd_second WHERE on_at IS NULL AND made_at < now() - interval '1 day'")) + (await db.run("DELETE FROM sd_sessions WHERE seen_at < now() - interval '400 days'"))
}
