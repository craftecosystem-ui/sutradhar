/**
 * The second step: after Google, a password or a link, a code from an app on the person's phone. Whoever wants it turns it on; from then
 * on no way in leads past it, a new password by letter neither. The app's key lies sealed, a code counts once, and ten recovery codes,
 * kept as hashes, open the door when the phone is lost. It guards Sutradhar: a museum's own sign-in does not ask for it.
 */
import 'server-only'
import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'
import { boxOf } from '@/shared/address'
import type { Me, SecondStart } from '@/shared/types'
import type { Call } from '../api/call'
import { nowIso, type Db, type Q } from '../db'
import { bad, clash, HttpError } from '../errors'
import { secondStep } from '../letters'
import { log } from '../museum/log'
import { post } from '../post'
import { mustBeOnList } from './access'
import { placeOf, type Enter } from './door'
import { canSeal, seal, unseal } from './seal'
import { cookie, endSessions, hashOf, readCookie, STEP_COOKIE, type UserRow, type Way } from './session'
import { clear, count, giveBack, PLACE, waitWords, type Limit } from './tries'

/** Of a million codes three are right at any moment. For the person, not the connection: it is the code that is guessed. */
const CODE: Limit = { kind: 'code', free: 5, wait: 15, most: 900 }
const STEP = 30, MINUTES = 10, HOW_MANY = 10, aad = (person: string) => `second:${person}`

/* ------------------------------------------------------------------ the codes (RFC 4226 and 6238: SHA-1, six digits, thirty seconds) */
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
export function base32(b: Uint8Array): string {
  let bits = 0, v = 0, out = ''
  for (const x of b) { v = (v << 8) | x; bits += 8; while (bits >= 5) { out += ABC[(v >>> (bits - 5)) & 31]; bits -= 5 } v &= (1 << bits) - 1 }
  return bits ? out + ABC[(v << (5 - bits)) & 31] : out
}
export const stepNow = (at = Date.now()) => Math.floor(at / 1000 / STEP)
export function codeAt(key: Uint8Array, step: number): string {
  const n = Buffer.alloc(8); n.writeBigUInt64BE(BigInt(step))
  const h = createHmac('sha1', key).update(n).digest(), at = h[19] & 15
  return String((h.readUInt32BE(at) & 0x7fffffff) % 1_000_000).padStart(6, '0')
}
/** The step a code belongs to: this one, or one before or after, for a clock that is a little wrong. */
function stepOf(key: Uint8Array, code: string): number | null {
  const now = stepNow()
  return [now, now - 1, now + 1].find((s) => timingSafeEqual(Buffer.from(codeAt(key, s)), Buffer.from(code))) ?? null
}
/** Without letters and digits that are taken for each other. Ten of them: nobody guesses one. */
const PLAIN = 'ABCDEFGHJKMNPQRSTVWXYZ23456789'
const recovery = () => Array.from({ length: 10 }, () => PLAIN[randomInt(PLAIN.length)]).join('')
const recoveryHash = (person: string, code: string) => createHash('sha256').update(`sutradhar recovery: ${person} ${code}`).digest('hex')
/** Another server's seal, or a row that was not made for this person. The recovery codes do not depend on it. */
function open(person: string, sealed: string): Buffer {
  try { return Buffer.from(unseal(aad(person), sealed), 'base64url') } catch { throw new HttpError(503, 'not_ready', 'This server cannot read the key of your app. Please use a recovery code.') }
}
const clean = (v: unknown) => (typeof v === 'string' ? v.slice(0, 40).replace(/[\s-]/g, '').toUpperCase() : '')

/* ------------------------------------------------------------------ what is kept */
interface Row { sealed: string; on_at: string | null; last_step: number }
const rowOf = (q: Q, person: string) => q.one<Row>('SELECT sealed, on_at, last_step FROM sd_second WHERE person = $1', [person])
export const hasSecond = async (q: Q, person: string) => !!(await q.one('SELECT 1 FROM sd_second WHERE person = $1 AND on_at IS NOT NULL', [person]))
const leftOf = async (q: Q, person: string) => (await q.one<{ n: number }>('SELECT count(*)::int AS n FROM sd_second_codes WHERE person = $1 AND used_at IS NULL', [person]))?.n ?? 0
/** For their account page. `ready`: this server can keep a key safe. */
export async function secondSeen(q: Q, person: string): Promise<{ since: string | null; left: number; ready: boolean }> {
  const r = await rowOf(q, person)
  return { since: r?.on_at ?? null, left: r?.on_at ? await leftOf(q, person) : 0, ready: canSeal() }
}
async function newCodes(q: Q, person: string): Promise<string[]> {
  await q.run('DELETE FROM sd_second_codes WHERE person = $1', [person])
  const codes = Array.from({ length: HOW_MANY }, recovery)
  for (const c of codes) await q.run('INSERT INTO sd_second_codes (person, hash) VALUES ($1, $2)', [person, recoveryHash(person, c)])
  return codes.map((c) => `${c.slice(0, 5)}-${c.slice(5)}`)
}
/** Off, with everything that belonged to it. Says whether it was on. */
export async function endSecond(q: Q, person: string): Promise<boolean> {
  await q.run('DELETE FROM sd_second_codes WHERE person = $1', [person]); await q.run('DELETE FROM sd_second_steps WHERE person = $1', [person])
  return !!(await q.one<{ on_at: string | null }>('DELETE FROM sd_second WHERE person = $1 RETURNING on_at', [person]))?.on_at
}

const WRONG = 'This code is not right. Take the one the app shows now, each works once; if they are never right, let your phone set its clock by itself.'
async function slow(q: Q, person: string): Promise<void> {
  const s = await count(q, CODE, person)
  if (s) throw new HttpError(429, 'too_many', `Too many tries. Please wait ${waitWords(s)}, or use a recovery code.`, { wait: s, field: 'code' })
}
/**
 * One of the app's, or a recovery code. It is used up by this, also when what follows fails. Outside a transaction, so that a wrong one
 * is counted. A recovery code is not slowed for the person: it cannot be guessed, and nobody can keep an owner out by trying codes.
 */
async function check(db: Db, person: string, given: unknown): Promise<'app' | 'recovery'> {
  const code = clean(given)
  if (/^\d{6}$/.test(code)) {
    await slow(db, person)
    const r = await rowOf(db, person), step = r?.on_at ? stepOf(open(person, r.sealed), code) : null
    if (step === null || !(await db.run('UPDATE sd_second SET last_step = $2 WHERE person = $1 AND on_at IS NOT NULL AND last_step < $2', [person, step]))) return bad(WRONG, 'code')
    await clear(db, CODE, person)
    return 'app'
  }
  if (code.length === 10 && (await db.run('UPDATE sd_second_codes SET used_at = now() WHERE person = $1 AND hash = $2 AND used_at IS NULL AND EXISTS (SELECT 1 FROM sd_second WHERE person = $1 AND on_at IS NOT NULL)', [person, recoveryHash(person, code)]))) return 'recovery'
  return bad(code.length === 10 ? 'This recovery code is not right, or it was used already.' : 'The code has six digits, a recovery code ten letters and digits.', 'code')
}
const noted = (q: Q, u: { id: string; email: string }, line: string) => log(q, null, { id: u.id, email: u.email, agent: null }, 'password', line, { kind: 'person', id: boxOf(u.email) })

/* ------------------------------------------------------------------ coming in */
/** The first step was right. What stands for that lies in a cookie no script can read, for ten minutes; it is no session and opens nothing. */
export async function askSecond(c: Call, u: UserRow, way: Way): Promise<never> {
  const token = randomBytes(32).toString('base64url')
  await c.db.run('DELETE FROM sd_second_steps WHERE ends < now()')
  await c.db.run("INSERT INTO sd_second_steps (hash, person, way, ends) VALUES ($1, $2, $3, now() + make_interval(mins => $4::int))", [hashOf(token), u.id, way, MINUTES])
  c.headers.append('set-cookie', cookie(token, MINUTES * 60, STEP_COOKIE))
  throw new HttpError(401, 'second_step', 'One more step: the code from your authenticator app.')
}
/** POST /auth/code { code } */
export const withCode = (come: Enter) => async (c: Call): Promise<Me> => {
  const place = placeOf(c.req), s = await count(c.db, PLACE, place)
  if (s) throw new HttpError(429, 'too_many', `Too many tries. Please wait ${waitWords(s)}.`, { wait: s })
  const token = hashOf(readCookie(c.req, STEP_COOKIE) ?? ''), over = () => new HttpError(410, 'step_over', 'That took too long. Please sign in once more.')
  const st = await c.db.one<{ person: string; way: Way }>('SELECT person, way FROM sd_second_steps WHERE hash = $1 AND ends > now()', [token])
  const u = st && (await c.db.one<UserRow>('SELECT * FROM users WHERE id = $1 AND email_verified = 1', [st.person]))
  if (!st || !u) throw over()
  await mustBeOnList(c.db, u.email)
  const by = await check(c.db, u.id, (await c.json(4096)).code)
  // two at once, or a password that was changed in between: it is gone
  if (!(await c.db.run('DELETE FROM sd_second_steps WHERE hash = $1', [token]))) throw over()
  await giveBack(c.db, PLACE, place)
  if (by === 'recovery') {
    const left = await leftOf(c.db, u.id)
    await noted(c.db, u, `Came in with a recovery code, ${left} left`)
    await post(c.db, 'second', secondStep(u.email, 'recovery', left))
  }
  c.headers.append('set-cookie', cookie('', 0, STEP_COOKIE))
  return come(c, u, st.way)
}

/* ------------------------------------------------------------------ on the account page, after a sign-in of today */
/** POST /me/second: a new key, which counts only after a first right code. */
export async function startSecond(c: Call): Promise<SecondStart> {
  const { person } = c.who, key = randomBytes(20)
  // one that is on is never replaced from here
  if (!(await c.db.run('INSERT INTO sd_second (person, sealed) VALUES ($1, $2) ON CONFLICT (person) DO UPDATE SET sealed = excluded.sealed, made_at = now(), last_step = 0 WHERE sd_second.on_at IS NULL', [person.id, seal(aad(person.id), key.toString('base64url'))]))) return clash('The second step is on already. Turn it off first to use another phone.')
  const text = base32(key), name = encodeURIComponent(`Sutradhar:${person.email}`)
  return { key: text.match(/.{1,4}/g)!.join(' '), link: `otpauth://totp/${name}?secret=${text}&issuer=Sutradhar` }
}
/** POST /me/second/confirm { code }: on, with the recovery codes, which are said only now. */
export async function confirmSecond(c: Call): Promise<{ codes: string[] }> {
  const { person } = c.who, code = clean((await c.json(4096)).code)
  if (!/^\d{6}$/.test(code)) return bad('The code has six digits.', 'code')
  await slow(c.db, person.id)
  const r = await rowOf(c.db, person.id)
  if (!r || r.on_at) return clash(r ? 'The second step is on already.' : 'Please begin again.')
  const step = stepOf(open(person.id, r.sealed), code)
  if (step === null) return bad(WRONG, 'code')
  const codes = await c.db.tx(async (q) => {
    if (!(await q.run('UPDATE sd_second SET on_at = $2, last_step = $3 WHERE person = $1 AND on_at IS NULL AND sealed = $4', [person.id, nowIso(), step, r.sealed]))) return clash('This was begun again somewhere else. Please begin again here.')
    // whoever is in by the first step alone is out; the museums do not know this step
    await endSessions(q, person.id, { but: hashOf(readCookie(c.req) ?? '') })
    await noted(q, person, 'Turned the second step on')
    return newCodes(q, person.id)
  })
  await clear(c.db, CODE, person.id)
  await post(c.db, 'second', secondStep(person.email, 'on'))
  return { codes }
}
/** POST /me/second/codes { code }: ten new ones; the old ones are void. */
export async function renewCodes(c: Call): Promise<{ codes: string[] }> {
  const { person } = c.who
  await check(c.db, person.id, (await c.json(4096)).code)
  return { codes: await c.db.tx(async (q) => { await noted(q, person, 'Made new recovery codes'); return newCodes(q, person.id) }) }
}
/** POST /me/second/off { code } */
export async function dropSecond(c: Call): Promise<{ ok: true }> {
  const { person } = c.who
  await check(c.db, person.id, (await c.json(4096)).code)
  await c.db.tx(async (q) => { await endSecond(q, person.id); await noted(q, person, 'Turned the second step off') })
  await post(c.db, 'second', secondStep(person.email, 'off'))
  return { ok: true }
}
