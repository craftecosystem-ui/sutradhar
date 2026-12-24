/** Nobody comes in who is not on the roster: through the same addresses a browser and an agent use. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose'
import { agent } from '../../src/server/agent/mcp'
import { oauth } from '../../src/server/agent/oauth'
import { setKeys } from '../../src/server/auth/google'
import { hashOf } from '../../src/server/auth/session'
import type { Db } from '../../src/server/db'
import { grant } from './museums'
import { ask, emptyWorld, OWNER, signIn } from './world'

let db: Db, me: string, key: CryptoKey, n = 0
before(async () => {
  db = await emptyWorld(); me = await signIn(db, OWNER)
  const pair = await generateKeyPair('RS256'); key = pair.privateKey
  process.env.GOOGLE_CLIENT_ID = 'client-1'
  setKeys(createLocalJWKSet({ keys: [{ ...(await exportJWK(pair.publicKey)), kid: 'k', alg: 'RS256' }] }))
})
after(async () => { setKeys(undefined); delete process.env.GOOGLE_CLIENT_ID; await db.close() })
/** Google says who it is; each answer is another one. */
const enter = async (email: string, sub = `google-${email}`) => ask('POST', '/auth/google', null, { credential: await new SignJWT({ email, email_verified: true, name: 'Somebody' }).setProtectedHeader({ alg: 'RS256', kid: 'k' }).setSubject(sub).setIssuedAt().setJti(String(++n)).setIssuer('https://accounts.google.com').setAudience('client-1').setExpirationTime('1h').sign(key) })
const people = async () => ({ users: await db.query('SELECT * FROM users ORDER BY id'), sessions: await db.query('SELECT * FROM sessions ORDER BY token_hash') })
const cookieOf = (r: { headers: Headers }) => r.headers.getSetCookie()[0].split(';')[0]
const mcp = (t: string) => agent(new Request('http://localhost:3400/agent', { method: 'POST', headers: { host: 'localhost:3400', 'content-type': 'application/json', authorization: `Bearer ${t}` }, body: '{"jsonrpc":"2.0","id":1,"method":"ping"}' }))
/** A connection as one that was allowed: its word, and the word it is renewed with. */
async function connect(email: string) {
  const t = `a-connection-of-somebody-${++n}-0123456789`, u = (await db.one<{ id: string }>('SELECT id FROM users WHERE email = $1', [email]))!
  await db.run("INSERT INTO sd_tokens (id, person, email, client, app, hash, scopes, expires_at, renew, renew_until) VALUES ($1, $2, $3, 'A program', 'app-1', $4, '[\"read\"]', now() + interval '1 hour', $5, now() + interval '9 days')", [`c-${n}`, u.id, email, hashOf(t), hashOf(`${t}-renew`)])
  return { t, id: `c-${n}`, renew: () => oauth(new Request('http://localhost:3400/oauth/token', { method: 'POST', headers: { host: 'localhost:3400' }, body: new URLSearchParams({ grant_type: 'refresh_token', client_id: 'app-1', refresh_token: `${t}-renew` }) }), 'token') }
}
const ended = async (id: string) => !!(await db.one('SELECT 1 FROM sd_tokens WHERE id = $1 AND revoked_at IS NOT NULL', [id]))

test('somebody who is not on the roster: 403 with their address, no session, no row, and nothing that tells whether an account exists', async () => {
  // one with an account at a museum, made without proof; one with a proved account there; one with none
  await db.run("INSERT INTO users (id, email, display_name, password_hash, email_verified) VALUES ('unproved', 'unproved@example.org', 'U', 'scrypt$x', 0), ('proved', 'proved@example.org', 'P', 'scrypt$y', 1)")
  await db.run("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('at-the-museum', 'unproved', 99999999999999)")
  const was = await people(), said: string[] = []
  for (const email of ['unproved@example.org', 'proved@example.org', 'nobody@example.org']) {
    const r = await enter(email)
    assert.deepEqual([r.status, r.body.error, r.body.address, r.headers.getSetCookie()], [403, 'not_on_list', email, []])
    said.push(JSON.stringify(r.body).replaceAll(email, 'X'))
  }
  assert.equal(new Set(said).size, 1, 'the same answer to all three')
  assert.deepEqual(await people(), was, 'no row was made or changed')
})

test('on the roster: by address, by domain, by the museums’ list, by the settings; a "master" row in that list is not enough', async () => {
  await grant(db, 'one@example.org', 'clay', 'viewer'); await grant(db, '@guild.example.org', 'stone', 'viewer')
  await db.run("INSERT INTO access_list (pattern, role) VALUES ('listed@example.org', 'curator'), ('master@example.org', 'master')")
  for (const email of ['one@example.org', 'any@guild.example.org', 'listed@example.org', OWNER]) assert.equal((await enter(email)).status, 200, email)
  for (const email of ['master@example.org', 'any@guild.example.org.evil.example', 'any@sub.guild.example.org', 'guild.example.org@example.org']) assert.equal((await enter(email)).status, 403, email)
})

test('a Google account whose address has changed has the rights of the address it proves now', async () => {
  await grant(db, 'before@example.org', 'clay', 'editor')
  assert.equal((await enter('before@example.org', 'moved')).status, 200)
  const was = await people()
  assert.equal((await enter('after@example.org', 'moved')).body.error, 'not_on_list', 'the old address no longer counts')
  // the new one is on the list and has an account of its own: not into the old one
  await grant(db, 'after@example.org', 'clay', 'viewer'); await db.run("INSERT INTO users (id, email, display_name, password_hash, email_verified) VALUES ('after', 'after@example.org', 'A', '', 1)")
  const r = await enter('after@example.org', 'moved')
  assert.deepEqual([r.status, r.headers.getSetCookie()], [409, []])
  assert.deepEqual((await people()).sessions, was.sessions)
})

test('taken off the roster: the session ends at the next request, the connections at once; those in a museum stay', async () => {
  await grant(db, 'leaver@example.org', 'clay', 'editor')
  const cookie = cookieOf(await enter('leaver@example.org')), c = await connect('leaver@example.org'), other = await connect(OWNER)
  await db.run("INSERT INTO sessions (token_hash, user_id, expires_at) SELECT 'leavers-museum', id, 99999999999999 FROM users WHERE email = 'leaver@example.org'")
  assert.deepEqual([(await ask('GET', '/me', cookie)).status, (await mcp(c.t)).status], [200, 200])
  assert.equal((await ask('DELETE', '/people?pattern=leaver@example.org&museum=clay', me)).status, 200)
  assert.ok(await ended(c.id), 'before anything was asked with it')
  assert.deepEqual([(await mcp(c.t)).status, (await ask('GET', '/museums', `Bearer ${c.t}`)).status, (await c.renew()).status], [401, 401, 400])
  const r = await ask('PATCH', '/me', cookie, { name: 'Still here' })
  assert.deepEqual([r.status, r.body.error, r.body.address], [403, 'not_on_list', 'leaver@example.org'])
  assert.match(r.headers.getSetCookie()[0], /^sutradhar_session=; .*Max-Age=0/)
  assert.equal((await ask('GET', '/me', cookie)).status, 401, 'the session is gone')
  assert.notEqual((await db.one<{ display_name: string }>("SELECT display_name FROM users WHERE email = 'leaver@example.org'"))!.display_name, 'Still here')
  assert.ok(await db.one("SELECT 1 FROM sessions WHERE token_hash = 'leavers-museum'"), 'signed in at a museum they stay')
  assert.ok(!(await ended(other.id)), 'nobody else’s')
})

test('a whole domain taken off: those who come in by it alone lose their connections, those with a role of their own keep them', async () => {
  await grant(db, '@school.example.org', 'clay', 'viewer'); await grant(db, 'teacher@school.example.org', 'clay', 'editor')
  for (const who of ['pupil', 'teacher']) assert.equal((await enter(`${who}@school.example.org`)).status, 200)
  const pupil = await connect('pupil@school.example.org'), teacher = await connect('teacher@school.example.org')
  assert.equal((await ask('DELETE', '/people?pattern=@school.example.org&museum=clay', me)).status, 200)
  assert.deepEqual([await ended(pupil.id), await ended(teacher.id)], [true, false])
  assert.equal((await enter('pupil@school.example.org')).status, 403)
})

test('taken off by another way (the museums’ list, the settings): a connection and its renewal end when they are used', async () => {
  for (const way of ['use', 'renew']) {
    await db.run("INSERT INTO access_list (pattern, role) VALUES ('floor@example.org', 'curator') ON CONFLICT DO NOTHING")
    assert.equal((await enter('floor@example.org')).status, 200)
    const c = await connect('floor@example.org')
    await db.run("DELETE FROM access_list WHERE pattern = 'floor@example.org'")
    assert.equal(way === 'use' ? (await mcp(c.t)).status : (await c.renew()).status, way === 'use' ? 401 : 400)
    assert.ok(await ended(c.id), way)
  }
})
