/** Attacks on the door: every one of these must fail, and the right person must still come in. */
import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose'
import { setKeys } from '../../src/server/auth/google'
import { hashPassword } from '../../src/server/auth/password'
import { hashOf } from '../../src/server/auth/session'
import { count, giveBack } from '../../src/server/auth/tries'
import type { Db } from '../../src/server/db'
import { setMail, type Letter } from '../../src/server/mail'
import { sendPost } from '../../src/server/post'
import { grant } from './museums'
import { ask, emptyWorld, OWNER, signIn, type Answer } from './world'

const GOOD = 'marble lantern river seven', OTHER = 'quiet copper window ninety'
let db: Db, me: string, key: CryptoKey, n = 0, post: Letter[] = []
before(async () => {
  process.env.SUTRADHAR_SEAL = Buffer.alloc(32, 7).toString('base64'); process.env.SUTRADHAR_ADDRESS = 'https://cms.example.org'
  db = await emptyWorld(); me = await signIn(db, OWNER)
  const pair = await generateKeyPair('RS256'); key = pair.privateKey
  process.env.GOOGLE_CLIENT_ID = 'client-1'
  setKeys(createLocalJWKSet({ keys: [{ ...(await exportJWK(pair.publicKey)), kid: 'k', alg: 'RS256' }] }))
})
beforeEach(async () => { post = []; setMail(async (l) => { post.push(l) }); await db.run('DELETE FROM sd_tries') })
after(async () => { setMail(); setKeys(undefined); delete process.env.GOOGLE_CLIENT_ID; await db.close() })

const google = async (email: string) => ask('POST', '/auth/google', null, { credential: await new SignJWT({ email, email_verified: true, name: 'Real' }).setProtectedHeader({ alg: 'RS256', kid: 'k' }).setSubject(`g-${email}`).setIssuedAt().setJti(String(++n)).setIssuer('https://accounts.google.com').setAudience('client-1').setExpirationTime('1h').sign(key) })
const from = (ip: string) => ({ 'x-forwarded-for': ip })
const enter = (email: string, password: string, ip = `10.0.0.${++n}`) => ask('POST', '/auth/password', null, { email, password }, from(ip))
const cookieOf = (r: Answer) => r.headers.getSetCookie()[0].split(';')[0]
const alive = async (cookie: string) => (await ask('GET', '/me', cookie)).status === 200
/** The letters go out after the answer. */
async function letters(want = 1) { for (let i = 0; i < 200 && post.length < want; i++) await new Promise((ok) => setTimeout(ok, 10)); return post }
const quiet = () => new Promise((ok) => setTimeout(ok, 150))
const linkIn = (l: Letter) => /set-password#([\w-]{43})/.exec(l.text)![1]
/** An account as a museum makes one. */
async function atMuseum(email: string, o: { proved: boolean; password?: string }) {
  const id = `m-${++n}`
  await db.run('INSERT INTO users (id, email, display_name, password_hash, email_verified) VALUES ($1, $2, $3, $4, $5)', [id, email, 'Museum', o.password ? await hashPassword(o.password) : '', o.proved ? 1 : 0])
  return id
}
async function resetLink(email: string) { post = []; await ask('POST', '/auth/forgot', null, { email }, from(`10.1.0.${++n}`)); return linkIn((await letters())[0]) }
const setBy = (token: string, password: string, ip = `10.2.0.${++n}`) => ask('POST', '/auth/link/password', null, { token, password }, from(ip))

test('a password made at a museum for somebody else’s address opens nothing, and says nothing', async () => {
  await grant(db, 'victim@example.org', '*', 'editor')
  const id = await atMuseum('victim@example.org', { proved: false, password: GOOD })
  await db.run("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('squat', $1, 99999999999999)", [id])
  const right = await enter('victim@example.org', GOOD), none = await enter('nobody@example.org', GOOD)
  assert.deepEqual([right.status, right.body, right.headers.getSetCookie()], [401, none.body, []])
  // the real one proves it: with Google
  assert.equal((await google('victim@example.org')).status, 200)
  assert.equal((await enter('victim@example.org', GOOD)).status, 401, 'the stranger’s password is gone, not proved with it')
  assert.equal(await db.one("SELECT 1 FROM sessions WHERE token_hash = 'squat'"), undefined, 'and the stranger’s session')
})
test('the same, when the address is proved by a link', async () => {
  await grant(db, 'second@example.org', 'clay', 'viewer')
  const id = await atMuseum('second@example.org', { proved: false, password: OTHER })
  await db.run("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('squat2', $1, 99999999999999)", [id])
  const r = await setBy(await resetLink('second@example.org'), GOOD)
  assert.equal(r.status, 200, JSON.stringify(r.body)); assert.ok(await alive(cookieOf(r)))
  assert.equal(await db.one("SELECT 1 FROM sessions WHERE token_hash = 'squat2'"), undefined)
  assert.deepEqual([(await enter('second@example.org', OTHER)).status, (await enter('second@example.org', GOOD)).status], [401, 200])
})
test('a proved museum account comes in with its password, but only from the roster; a session of a museum in our cookie is none', async () => {
  const id = await atMuseum('proved@example.org', { proved: true, password: GOOD })
  const out = await enter('proved@example.org', GOOD)
  assert.deepEqual([out.status, out.body.error, out.headers.getSetCookie()], [403, 'not_on_list', []])
  assert.equal((await enter('proved@example.org', OTHER)).status, 401, 'who does not know it is not told of the list')
  await grant(db, 'proved@example.org', 'clay', 'viewer')
  assert.equal((await enter(' Proved@Example.org ', GOOD)).status, 200)
  await db.run('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, 99999999999999)', [hashOf('of-the-museum'), id])
  assert.equal((await ask('GET', '/me', 'sutradhar_session=of-the-museum')).status, 401)
  assert.equal((await ask('POST', '/auth/signout', 'sutradhar_session=of-the-museum', {})).status < 500, true)
  assert.ok(await db.one('SELECT 1 FROM sessions WHERE token_hash = $1', [hashOf('of-the-museum')]), 'nor can it be ended through us')
})
test('wrong ones: slower and slower, for that connection; the right person elsewhere still comes in; kept in the database without the address', async () => {
  await grant(db, 'aim@example.org', 'clay', 'viewer'); await atMuseum('aim@example.org', { proved: true, password: GOOD })
  const said = []
  for (let i = 0; i < 7; i++) said.push((await enter('aim@example.org', `wrong password ${i} xx`, '10.9.9.9')).status)
  assert.deepEqual(said, [401, 401, 401, 401, 401, 429, 429])
  const wait = await enter('aim@example.org', GOOD, '10.9.9.9')
  assert.equal(wait.status, 429, 'also with the right one'); assert.ok(wait.body.wait > 0 && wait.body.wait <= 900)
  assert.equal((await enter('aim@example.org', GOOD, '10.9.9.8')).status, 200)
  assert.ok(!JSON.stringify(await db.query('SELECT * FROM sd_tries')).includes('aim'))
  // an address that does not exist is slowed in the same way
  for (let i = 0; i < 5; i++) await enter('ghost@example.org', 'x', '10.9.9.7')
  assert.deepEqual((({ wait: _w, message: _m, ...b }) => b)((await enter('ghost@example.org', 'x', '10.9.9.7')).body), { error: 'too_many' })
  // and it ends by itself
  await db.run("UPDATE sd_tries SET until = now() - interval '1 second'")
  assert.equal((await enter('aim@example.org', GOOD, '10.9.9.9')).status, 200)
})
test('many at once from one connection are not one try', async () => {
  const r = await Promise.all(Array.from({ length: 12 }, () => enter('burst@example.org', 'whatever it is', '10.8.8.8')))
  assert.ok(r.filter((x) => x.status === 401).length <= 5, r.map((x) => x.status).join())
})
test('one address from many connections, and one connection for many addresses, are slowed too', async () => {
  let s = 0
  for (let i = 0; i < 40 && s !== 429; i++) s = (await enter('spread@example.org', 'x', `10.7.0.${i}`)).status
  assert.equal(s, 429)
  s = 0
  for (let i = 0; i < 70 && s !== 429; i++) s = (await enter(`many${i}@example.org`, 'x', '10.6.6.6')).status
  assert.equal(s, 429)
})
test('a school behind one connection: right ones do not count, and wrong ones are forgotten with time', async () => {
  await grant(db, 'pupil@example.org', 'clay', 'viewer'); await atMuseum('pupil@example.org', { proved: true, password: GOOD })
  const at = '10.4.4.4', n = async () => (await db.one<{ n: number }>("SELECT n FROM sd_tries WHERE kind = 'place'"))!.n
  for (let i = 0; i < 4; i++) assert.equal((await enter('pupil@example.org', GOOD, at)).status, 200)
  assert.equal(await n(), 0)
  for (let i = 0; i < 4; i++) await enter(`wrong${i}@example.org`, 'x', at)
  assert.equal(await n(), 4)
  await db.run("UPDATE sd_tries SET at = at - interval '150 seconds' WHERE kind = 'place'"); await enter('wrong9@example.org', 'x', at)
  assert.equal(await n(), 3, 'two of four forgotten, one more')
})
test('forgotten: one answer for all, and a letter only to who may come in; at most three an hour', async () => {
  await grant(db, 'forgets@example.org', 'clay', 'viewer'); await atMuseum('outsider@example.org', { proved: true, password: GOOD })
  const a = []
  for (const email of ['forgets@example.org', 'outsider@example.org', 'nobody@example.org']) a.push(await ask('POST', '/auth/forgot', null, { email }, from(`10.5.0.${++n}`)))
  assert.equal(new Set(a.map((r) => JSON.stringify([r.status, r.body]))).size, 1)
  await letters(); await quiet()
  assert.deepEqual(post.map((l) => l.to), ['forgets@example.org'])
  for (let i = 0; i < 5; i++) await ask('POST', '/auth/forgot', null, { email: 'Forgets@example.org' }, from(`10.5.1.${i}`))
  await letters(3); await quiet()
  assert.equal(post.length, 3)
})
test('a link: once, half an hour, the newest only, never kept as it is, and in no address', async () => {
  await grant(db, 'link@example.org', 'clay', 'viewer')
  const first = await resetLink('link@example.org'), second = await resetLink('link@example.org')
  assert.equal((await ask('POST', '/auth/link', null, { token: first })).status, 410, 'a newer one ends the older')
  const seen = await ask('POST', '/auth/link', null, { token: second })
  assert.deepEqual([seen.status, seen.body.address, seen.body.kind], [200, 'link@example.org', 'reset'])
  const kept = JSON.stringify([await db.query('SELECT * FROM sd_links'), await db.query('SELECT * FROM sd_outbox'), await db.query('SELECT * FROM sd_log')])
  assert.ok(!kept.includes(first) && !kept.includes(second), 'neither the link nor the letter is kept open')
  assert.ok(post[0].text.includes(`/sutradhar/set-password#${second}`) && !/[?&][^#\s]*token/.test(post[0].text))
  assert.equal((await setBy(second, 'short')).status, 400, 'a weak one does not use it up')
  const both = await Promise.all([setBy(second, GOOD), setBy(second, OTHER)])
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 410], 'two at once: one')
  assert.equal((await setBy(second, GOOD)).status, 410)
  const third = await resetLink('link@example.org')
  await db.run("UPDATE sd_links SET ends = now() - interval '1 second' WHERE hash = $1", [hashOf(third)])
  assert.equal((await setBy(third, GOOD)).status, 410)
  for (const token of ['', null, 7, {}, 'x'.repeat(43), hashOf(third)]) assert.equal((await ask('POST', '/auth/link', null, { token })).status, 410)
})
test('a link of somebody who was taken off or suspended in between opens nothing', async () => {
  await grant(db, 'late@example.org', 'clay', 'viewer')
  const token = await resetLink('late@example.org')
  await db.run("DELETE FROM sd_grants WHERE pattern = 'late@example.org'")
  assert.equal((await setBy(token, GOOD)).status, 403)
  assert.equal(await db.one("SELECT 1 FROM users WHERE email = 'late@example.org'"), undefined)
})
test('the word to ask for access cannot be used as a link for a password, nor the other way round', async () => {
  const word = (await google('stranger@example.org')).body.ask
  assert.equal((await setBy(word, GOOD)).status, 410)
  await grant(db, 'cross@example.org', 'clay', 'viewer')
  assert.equal((await ask('POST', '/auth/ask', null, { ask: await resetLink('cross@example.org') })).status, 410)
})
test('after a change all others are out, here, at the museums and in programs; a letter says so, without the link or the password', async () => {
  await grant(db, 'change@example.org', 'clay', 'viewer')
  const id = await atMuseum('change@example.org', { proved: true, password: GOOD }), a = cookieOf(await enter('change@example.org', GOOD)), b = cookieOf(await enter('change@example.org', GOOD))
  await db.run("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('at-museum', $1, 99999999999999)", [id])
  assert.equal((await ask('PUT', '/me/password', a, { now: OTHER, password: OTHER })).status, 400, 'the one of now must be right')
  assert.equal((await ask('PUT', '/me/password', a, { password: OTHER })).status, 400)
  assert.equal((await ask('PUT', '/me/password', a, { now: GOOD, password: 'password1234' })).status, 400)
  post = []
  assert.equal((await ask('PUT', '/me/password', a, { now: GOOD, password: OTHER })).status, 200)
  assert.deepEqual([await alive(a), await alive(b), await db.one("SELECT 1 FROM sessions WHERE token_hash = 'at-museum'")], [true, false, undefined])
  assert.match((await letters())[0].subject, /changed/); assert.ok(!post[0].text.includes(OTHER))
  await db.run("INSERT INTO sd_tokens (id, person, email, client, app, hash, scopes, expires_at) VALUES ('prog', $1, 'change@example.org', 'P', 'p', 'h', '[\"read\"]', now() + interval '1 day')", [id])
  assert.equal((await setBy(await resetLink('change@example.org'), GOOD)).status, 200)
  assert.ok(!(await alive(a)), 'by a link even the one that was kept')
  assert.ok(await db.one("SELECT 1 FROM sd_tokens WHERE id = 'prog' AND revoked_at IS NOT NULL"))
})
test('guessing the password of now from an open page is slowed; an old sign-in has to come again; no program may', async () => {
  await grant(db, 'open@example.org', 'clay', 'viewer'); await atMuseum('open@example.org', { proved: true, password: GOOD })
  const a = cookieOf(await enter('open@example.org', GOOD)), said = []
  for (let i = 0; i < 6; i++) said.push((await ask('PUT', '/me/password', a, { now: `guess ${i}`, password: OTHER })).status)
  assert.equal(said.at(-1), 429)
  await db.run("UPDATE sessions SET created_at = now() - interval '13 hours' WHERE token_hash = $1", [hashOf(a.split('=')[1])])
  assert.equal((await ask('PUT', '/me/password', a, { now: GOOD, password: OTHER })).body.error, 'sign_in_again')
})
test('somebody who came with Google chooses a first password under their account', async () => {
  await grant(db, 'g@example.org', 'clay', 'viewer')
  const c = cookieOf(await google('g@example.org'))
  assert.deepEqual((await ask('GET', '/me/ways', c)).body, { password: false, google: true, second: { since: null, left: 0, ready: true } })
  assert.equal((await ask('PUT', '/me/password', c, { password: GOOD })).status, 200)
  assert.equal((await enter('g@example.org', GOOD)).status, 200)
})
test('a letter that does not go out breaks nothing, is tried again, and is wiped afterwards; an address that is refused is shown', async () => {
  await grant(db, 'slow@example.org', 'clay', 'viewer'); await grant(db, 'gone@example.org', 'clay', 'viewer')
  setMail(async () => { throw Object.assign(new Error('x'), { name: 'TooManyRequestsException' }) })
  assert.equal((await ask('POST', '/auth/forgot', null, { email: 'slow@example.org' })).status, 200); await quiet()
  assert.equal((await db.one<{ state: string }>("SELECT state FROM sd_outbox WHERE address = 'slow@example.org'"))!.state, 'waiting')
  setMail(async (l) => { post.push(l) })
  await db.run('UPDATE sd_outbox SET next_at = now()'); await sendPost(db)
  assert.deepEqual(await db.query("SELECT state, sealed FROM sd_outbox WHERE address = 'slow@example.org'"), [{ state: 'sent', sealed: null }])
  assert.equal((await setBy(linkIn(post[0]), GOOD)).status, 200)
  setMail(async () => { throw Object.assign(new Error('x'), { name: 'MessageRejected' }) })
  await ask('POST', '/auth/forgot', null, { email: 'gone@example.org' }); await quiet()
  const row = (await ask('GET', '/people', me)).body.people.find((p: { pattern: string }) => p.pattern === 'gone@example.org')
  assert.equal(row.letter.state, 'refused')
})
test('tries at the same moment: every free one passes, and not one more', async () => {
  const l = { kind: 'atonce', free: 5, wait: 15, most: 900 }
  for (let i = 0; i < 25; i++) {
    const waits = await Promise.all(Array.from({ length: 12 }, () => count(db, l, `who ${i}`)))
    assert.equal(waits.filter((s) => s === 0).length, 5, waits.join(' ')); assert.ok(waits.every((s) => s <= 15), waits.join(' '))
    await giveBack(db, l, `who ${i}`)
    assert.equal(await count(db, l, `who ${i}`), 0, 'a right one takes its wait away')
  }
})
