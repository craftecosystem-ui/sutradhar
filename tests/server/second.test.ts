/** The second step: no way in leads past it, a code counts once, a lost phone is no end, and nothing of it lies open in the database. */
import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose'
import { setKeys } from '../../src/server/auth/google'
import { hashPassword } from '../../src/server/auth/password'
import { base32, codeAt, stepNow } from '../../src/server/auth/second'
import { hashOf } from '../../src/server/auth/session'
import { tidyDoor } from '../../src/server/auth/door'
import type { Db } from '../../src/server/db'
import { setMail, type Letter } from '../../src/server/mail'
import { grant } from './museums'
import { ask, emptyWorld, OWNER, signIn, type Answer } from './world'

const GOOD = 'marble lantern river seven', OTHER = 'quiet copper window ninety'
let db: Db, key: CryptoKey, n = 0, post: Letter[] = []
before(async () => {
  process.env.SUTRADHAR_SEAL = Buffer.alloc(32, 7).toString('base64'); process.env.SUTRADHAR_ADDRESS = 'https://cms.example.org'
  db = await emptyWorld(); await signIn(db, OWNER)
  const pair = await generateKeyPair('RS256'); key = pair.privateKey
  process.env.GOOGLE_CLIENT_ID = 'client-1'
  setKeys(createLocalJWKSet({ keys: [{ ...(await exportJWK(pair.publicKey)), kid: 'k', alg: 'RS256' }] }))
})
beforeEach(async () => { post = []; setMail(async (l) => { post.push(l) }); await db.run('DELETE FROM sd_tries') })
after(async () => { setMail(); setKeys(undefined); delete process.env.GOOGLE_CLIENT_ID; await db.close() })

const from = () => ({ 'x-forwarded-for': `10.3.0.${++n % 250}` })
const google = async (email: string) => ask('POST', '/auth/google', null, { credential: await new SignJWT({ email, email_verified: true, name: 'Real' }).setProtectedHeader({ alg: 'RS256', kid: 'k' }).setSubject(`g-${email}`).setIssuedAt().setJti(String(++n)).setIssuer('https://accounts.google.com').setAudience('client-1').setExpirationTime('1h').sign(key) }, from())
const enter = (email: string, password = GOOD) => ask('POST', '/auth/password', null, { email, password }, from())
const jar = (r: Answer, name: string) => r.headers.getSetCookie().find((c) => c.startsWith(`${name}=`) && !c.startsWith(`${name}=;`))?.split(';')[0]
const session = (r: Answer) => jar(r, 'sutradhar_session'), step = (r: Answer) => jar(r, 'sutradhar_step')
const alive = async (cookie?: string) => (await ask('GET', '/me', cookie)).status === 200
const code = (r: Answer | undefined, c: string) => ask('POST', '/auth/code', r && step(r), { code: c }, from())
/** The clock of the app, some steps on or back; the last code counted is forgotten when `again`. */
const unbase = (s: string) => { const bits = [...s.replace(/ /g, '')].map((c) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5, '0')).join(''); return Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2))) }
const again = () => db.run('UPDATE sd_second SET last_step = 0')
/** A code that is certainly none of the three that are right now. */
const wrongFor = (k: Buffer) => { const right = [-2, -1, 0, 1, 2].map((d) => codeAt(k, stepNow() + d)); return ['000000', '111111', '222222', '333333', '444444', '555555'].find((c) => !right.includes(c))! }
/** The letters go out after the answer, so those of before may still come. */
async function letter(what: RegExp): Promise<Letter> { for (let i = 0; i < 300; i++) { const l = post.find((x) => what.test(x.subject)); if (l) return l; await new Promise((ok) => setTimeout(ok, 10)) } throw new Error(`no letter ${what}`) }
/** Not in the last moments of a step. */
const calm = async () => { while (Date.now() % 30_000 > 26_000) await new Promise((ok) => setTimeout(ok, 200)) }
let made = 0
/** Somebody with a password, signed in, who has turned it on. */
async function guarded(role = 'viewer', museum = 'clay') {
  await calm()
  const email = `guarded${++made}@example.org`, id = `s-${made}`
  await grant(db, email, museum, role)
  await db.run('INSERT INTO users (id, email, display_name, password_hash, email_verified) VALUES ($1, $2, $3, $4, 1)', [id, email, 'Guarded', await hashPassword(GOOD)])
  const a = session(await enter(email))!, b = session(await enter(email))!
  const s = await ask('POST', '/me/second', a, {}), k = unbase(s.body.key)
  assert.equal(s.status, 200, JSON.stringify(s.body))
  const on = await ask('POST', '/me/second/confirm', a, { code: codeAt(k, stepNow()) })
  assert.equal(on.status, 200, JSON.stringify(on.body))
  return { email, id, a, b, k, link: s.body.link as string, key: s.body.key as string, codes: on.body.codes as string[] }
}

test('the codes are those every authenticator app makes (RFC 6238)', () => {
  const k = Buffer.from('12345678901234567890')
  for (const [at, want] of [[59, '287082'], [1111111109, '081804'], [1111111111, '050471'], [1234567890, '005924'], [2000000000, '279037']] as const) assert.equal(codeAt(k, stepNow(at * 1000)), want)
  assert.equal(base32(k), 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ')
  assert.deepEqual([base32(Buffer.from('f')), base32(Buffer.from('foob'))], ['MY', 'MZXW6YQ'])
})
test('nobody has to: without it all goes on as before; begun and not finished it asks for nothing', async () => {
  await grant(db, 'free@example.org', 'clay', 'viewer')
  const a = session(await google('free@example.org'))!
  assert.deepEqual((await ask('GET', '/me/ways', a)).body.second, { since: null, left: 0, ready: true })
  assert.equal((await ask('POST', '/me/second', a, {})).status, 200)
  assert.equal((await ask('POST', '/me/second/confirm', a, { code: 'abc' })).status, 400)
  assert.ok(session(await google('free@example.org')), 'a key that was never confirmed locks nobody out')
  await db.run("UPDATE sd_second SET made_at = now() - interval '2 days' WHERE on_at IS NULL"); await tidyDoor(db)
  assert.equal(await db.one("SELECT 1 FROM sd_second WHERE on_at IS NULL"), undefined)
})
test('once on, every way in stops at it: password, Google, a link. What was given for the first step opens nothing', async () => {
  const g = await guarded()
  assert.deepEqual([await alive(g.a), await alive(g.b)], [true, false], 'who was in by the first step alone is out')
  post = []; await ask('POST', '/auth/forgot', null, { email: g.email }, from())
  const link = /set-password#([\w-]{43})/.exec((await letter(/new password/)).text)![1]
  for (const go of [() => enter(g.email), () => google(g.email), () => ask('POST', '/auth/link/password', null, { token: link, password: OTHER }, from())]) {
    const r = await go()
    assert.deepEqual([r.status, r.body.error, session(r), Object.keys(r.body).sort()], [401, 'second_step', undefined, ['error', 'message']])
    const line = r.headers.getSetCookie().find((c) => c.startsWith('sutradhar_step='))!
    assert.match(line, /HttpOnly; SameSite=Lax/); assert.match(line, /Max-Age=600/)
    assert.ok(!(await alive(step(r)!.replace('sutradhar_step', 'sutradhar_session'))), 'it is no session')
    await again()
    const ok = await code(r, codeAt(g.k, stepNow()))
    assert.equal(ok.status, 200, JSON.stringify(ok.body)); assert.ok(await alive(session(ok)))
    assert.equal((await code(r, g.codes[9])).status, 410, 'and it is used up')
  }
  assert.equal((await enter(g.email, GOOD)).status, 401); assert.equal((await enter(g.email, GOOD)).body.error, 'wrong_password')
})
test('a code counts once, also for two at the same moment; one step before or after is right, two are not', async () => {
  const g = await guarded(), a = await enter(g.email), b = await enter(g.email)
  assert.equal((await code(a, codeAt(g.k, stepNow()))).status, 400, 'the one it was turned on with')
  await again()
  const now = codeAt(g.k, stepNow()), both = await Promise.all([code(a, now), code(b, now)])
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 400])
  for (const [d, want] of [[-1, 200], [1, 200], [-3, 400], [3, 400]] as const) { await again(); await calm(); assert.equal((await code(await enter(g.email), codeAt(g.k, stepNow() + d))).status, want, String(d)) }
})
test('guessing is slowed for the person, from wherever it comes and whoever signs in anew; a recovery code still opens', async () => {
  const g = await guarded(), said: number[] = []
  for (let i = 0; i < 6; i++) said.push((await code(await enter(g.email), wrongFor(g.k))).status)
  assert.deepEqual(said, [400, 400, 400, 400, 400, 429])
  await again()
  const r = await enter(g.email)
  assert.equal((await code(r, codeAt(g.k, stepNow()))).status, 429, 'also with the right one')
  assert.equal((await code(r, g.codes[0])).status, 200)
  await db.run("UPDATE sd_tries SET until = now() - interval '1 second'")
  assert.equal((await code(await enter(g.email), codeAt(g.k, stepNow()))).status, 200, 'and it ends by itself')
})
test('a recovery code opens once, however it is written; a letter says so; new ones make the old ones void', async () => {
  const g = await guarded(), [one, two, three] = g.codes
  assert.equal(new Set(g.codes).size, 10); assert.match(one, /^[A-Z2-9]{5}-[A-Z2-9]{5}$/)
  post = []
  const r = await code(await enter(g.email), ` ${one.toLowerCase().replace('-', ' ')} `)
  assert.equal(r.status, 200, JSON.stringify(r.body))
  const said = await letter(/recovery code was used/)
  assert.match(said.text, /are 9 left/); assert.ok(!said.text.includes(one))
  assert.equal((await code(await enter(g.email), one)).status, 400)
  const a = await enter(g.email), b = await enter(g.email)
  assert.deepEqual((await Promise.all([code(a, two), code(b, two)])).map((x) => x.status).sort(), [200, 400])
  assert.equal((await ask('GET', '/me/ways', g.a)).body.second.left, 8)
  const fresh = await ask('POST', '/me/second/codes', g.a, { code: three })
  assert.equal(fresh.body.codes.length, 10)
  assert.equal((await code(await enter(g.email), g.codes[4])).status, 400)
  assert.equal((await code(await enter(g.email), fresh.body.codes[4])).status, 200)
  const other = await guarded()
  assert.equal((await code(await enter(g.email), other.codes[0])).status, 400, 'nobody else’s')
})
test('the first step ends: after ten minutes, when the password changes, when they are taken off the list', async () => {
  const g = await guarded()
  let r = await enter(g.email)
  await db.run("UPDATE sd_second_steps SET ends = now() - interval '1 second' WHERE hash = $1", [hashOf(step(r)!.split('=')[1])])
  assert.equal((await code(r, g.codes[0])).body.error, 'step_over')
  r = await enter(g.email)
  assert.equal((await ask('PUT', '/me/password', g.a, { now: GOOD, password: OTHER })).status, 200)
  assert.equal((await code(r, g.codes[0])).status, 410, 'who knew the old password has nothing left of it')
  r = await enter(g.email, OTHER)
  await db.run('DELETE FROM sd_grants WHERE pattern = $1', [g.email])
  const out = await code(r, g.codes[0])
  assert.deepEqual([out.status, out.body.error, session(out)], [403, 'not_on_list', undefined])
  for (const none of [undefined, 'sutradhar_step=', `sutradhar_step=${'x'.repeat(43)}`]) assert.equal((await ask('POST', '/auth/code', none, { code: g.codes[0] }, from())).status, 410)
})
test('turning it off or taking new codes needs a code; one that is on is not replaced; and all of it a sign-in of today', async () => {
  const g = await guarded()
  assert.equal((await ask('POST', '/me/second', g.a, {})).status, 409)
  assert.equal((await ask('POST', '/me/second/confirm', g.a, { code: codeAt(g.k, stepNow()) })).status, 409)
  for (const where of ['codes', 'off']) assert.equal((await ask('POST', `/me/second/${where}`, g.a, { code: wrongFor(g.k) })).status, 400)
  assert.equal((await ask('POST', '/me/second/off', g.a, {})).status, 400)
  await db.run("UPDATE sessions SET created_at = now() - interval '13 hours' WHERE token_hash = $1", [hashOf(g.a.split('=')[1])])
  assert.equal((await ask('POST', '/me/second/off', g.a, { code: g.codes[0] })).body.error, 'sign_in_again')
  await db.run('UPDATE sessions SET created_at = now() WHERE token_hash = $1', [hashOf(g.a.split('=')[1])])
  assert.equal((await ask('POST', '/me/second/off', g.a, { code: g.codes[0] })).status, 200)
  assert.ok(session(await enter(g.email)))
  assert.deepEqual(await db.query('SELECT 1 FROM sd_second_codes WHERE person = $1', [g.id]), [])
})
test('phone and codes lost: an owner of every museum takes it away, and only they; not their own, not an owner’s of the settings', async () => {
  const g = await guarded('editor', '*'), boss = session(await google(OWNER))!
  assert.equal((await ask('GET', '/people', boss)).body.people.find((p: { pattern: string }) => p.pattern === g.email).second, true)
  await grant(db, 'editor@example.org', '*', 'editor')
  const editor = session(await google('editor@example.org'))!
  assert.equal((await ask('POST', '/people/second/off', editor, { pattern: g.email })).status, 403)
  assert.equal((await ask('POST', '/people/second/off', boss, { pattern: OWNER })).status, 403)
  assert.equal((await ask('POST', '/people/second/off', boss, { pattern: 'editor@example.org' })).status, 409)
  post = []
  assert.equal((await ask('POST', '/people/second/off', boss, { pattern: g.email })).status, 200)
  const said = await letter(/taken away/)
  assert.equal(said.to, g.email); assert.ok(said.text.includes(OWNER))
  assert.ok(session(await enter(g.email)))
})
test('neither the key nor a recovery code lies open anywhere, and another person’s row does not open with it', async () => {
  const g = await guarded(), other = await guarded()
  const all = JSON.stringify([await db.query('SELECT * FROM sd_second'), await db.query('SELECT * FROM sd_second_codes'), await db.query('SELECT * FROM sd_log'), await db.query('SELECT * FROM sd_outbox')])
  for (const x of [g.key, g.key.replace(/ /g, ''), g.k.toString('base64url'), g.k.toString('hex'), ...g.codes, ...g.codes.map((c) => c.replace('-', ''))]) assert.ok(!all.includes(x))
  assert.match(g.link, /^otpauth:\/\/totp\/Sutradhar%3Aguarded\d+%40example\.org\?secret=[A-Z2-7]{32}&issuer=Sutradhar$/)
  await db.run('UPDATE sd_second SET sealed = (SELECT sealed FROM sd_second WHERE person = $1), last_step = 0 WHERE person = $2', [g.id, other.id])
  assert.notEqual((await code(await enter(other.email), codeAt(g.k, stepNow()))).status, 200)
})
test('a Google account that comes with another address leaves the old one’s role behind, at the museums too', async () => {
  await grant(db, 'before@example.org', 'clay', 'viewer'); await grant(db, 'after@example.org', 'clay', 'viewer')
  const as = async (email: string) => ask('POST', '/auth/google', null, { credential: await new SignJWT({ email, email_verified: true }).setProtectedHeader({ alg: 'RS256', kid: 'k' }).setSubject('moves').setIssuedAt().setJti(String(++n)).setIssuer('https://accounts.google.com').setAudience('client-1').setExpirationTime('1h').sign(key) }, from())
  await as('before@example.org'); await db.run("UPDATE users SET manual_role = 'admin', role = 'admin' WHERE email = 'before@example.org'")
  await as('before@example.org')
  assert.equal((await db.one<{ role: string }>("SELECT role FROM users WHERE email = 'before@example.org'"))!.role, 'admin', 'the same address: nothing changes')
  assert.equal((await as('after@example.org')).status, 200)
  assert.deepEqual(await db.one("SELECT role, manual_role FROM users WHERE email = 'after@example.org'"), { role: 'visitor', manual_role: null })
})
