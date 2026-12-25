/** Connections kept to less, and helpers that work while nobody is there. */
import assert from 'node:assert/strict'
import { createHash, generateKeyPairSync, randomBytes, randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'
import { ClientCredentialsProvider, PrivateKeyJwtProvider } from '@modelcontextprotocol/client'
import { SignJWT } from 'jose'
import type { Db } from '../../src/server/db'
import { oauth } from '../../src/server/agent/oauth'
import { endNarrow } from '../../scripts/deploy/narrow'
import { serve, today, token, type Served } from './connector'
import { base, fullWorld, grant } from './museums'
import { ask, OWNER, signIn } from './world'

const ME = 'https://sutradhar.example.org', BACK = 'https://agent.example.com/callback'
let db: Db, s: Served, me: string, n = 1
before(async () => { process.env.SUTRADHAR_ADDRESS = ME; db = await fullWorld(); me = await signIn(db, OWNER); s = await serve() })
after(async () => { delete process.env.SUTRADHAR_ADDRESS; await s.close(); await db.close() })

const post = (path: string, body: Record<string, string>, headers: Record<string, string> = {}) => oauth(new Request(`${ME}/oauth/${path}`, { method: 'POST', headers: { 'x-forwarded-for': `203.0.114.${n++}`, 'content-type': 'application/x-www-form-urlencoded', ...headers }, body: new URLSearchParams(body) }), path)
interface Tok { access_token: string; refresh_token?: string; scope: string; error?: string; expires_in: number }
const get = async (body: Record<string, string>, headers = {}) => { const r = await post('token', { grant_type: 'client_credentials', resource: `${ME}/agent`, ...body }, headers); return { status: r.status, body: (await r.json()) as Tok } }
const B = (t: string) => `Bearer ${t}`
const edit = async (as: string, m: string, type: string, id: string, path: string, value: unknown) => ask('POST', `/museums/${m}/changes`, as, { edits: [{ type, id, path, value, base: await base(me, m, type, id) }] })
const make = async (body: object, as = me, m = 'clay') => ask('POST', `/museums/${m}/helpers`, as, { name: 'Night reader', how: 'propose', ...body })

test('a connection that is kept to one museum is not told of the others, by the consent page or afterwards', async () => {
  const id = randomUUID(), verifier = randomBytes(32).toString('base64url')
  const c = await (await oauth(new Request(`${ME}/oauth/register`, { method: 'POST', headers: { 'x-forwarded-for': '203.0.114.250' }, body: JSON.stringify({ client_name: id, redirect_uris: [BACK], token_endpoint_auth_method: 'client_secret_basic' }) }), 'register')).json() as { client_id: string; token_endpoint_auth_method: string; client_secret?: string }
  assert.deepEqual([c.token_endpoint_auth_method, c.client_secret], ['none', undefined], 'a program is never given a secret by asking')
  const begin = async () => (await oauth(new Request(`${ME}/oauth/authorize?${new URLSearchParams({ client_id: c.client_id, redirect_uri: BACK, response_type: 'code', code_challenge: createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256' })}`, { headers: { 'x-forwarded-for': `203.0.114.${n++}` } }), 'authorize')).headers.get('location')!.split('/connect/')[1]
  const a = await begin(), seen = (await ask('GET', `/connect/${a}`, me)).body
  assert.deepEqual(seen.choices.museums.map((m: { id: string }) => m.id).sort(), ['clay', 'hand-block', 'stone'])
  for (const limits of [{ museums: ['nowhere'] }, { museums: [] }, { types: ['no-such'] }, { langs: ['xx'] }, { other: ['clay'] }, 'clay', { museums: ['clay'], types: ['sculpture'] }]) assert.equal((await ask('POST', `/connect/${a}`, me, { allow: true, limits })).status, 400, JSON.stringify(limits))
  const to = new URL((await ask('POST', `/connect/${a}`, me, { allow: true, scopes: ['read', 'propose', 'draft'], limits: { museums: ['clay'], types: ['artwork'] } })).body.to)
  const t = await (await post('token', { grant_type: 'authorization_code', client_id: c.client_id, redirect_uri: BACK, code: to.searchParams.get('code')!, code_verifier: verifier })).json() as Tok
  const check = async (as: string) => {
    assert.deepEqual((await ask('GET', '/museums', as)).body.items.map((m: { id: string }) => m.id), ['clay'])
    const who = (await ask('GET', '/me', as)).body; assert.deepEqual([Object.keys(who.access), who.everywhere, who.agent.limits], [['clay'], [], { museums: ['clay'], types: ['artwork'], langs: null }])
    assert.equal((await ask('GET', '/museums/stone/records?type=sculpture', as)).status, 404)
    await ask('POST', '/museums/stone/points', me, { words: 'Kept from it' })
    assert.ok(!JSON.stringify((await ask('GET', '/log', as)).body).includes('Kept from it'))
    assert.ok(!JSON.stringify((await ask('GET', '/search?q=stone', as)).body).includes('"museum":"stone"'))
  }
  await check(B(t.access_token))
  assert.equal((await edit(B(t.access_token), 'clay', 'artwork', 'a1', 'title', 'Within')).status, 200)
  const other = (await ask('GET', '/museums/clay/manifest', me)).body.types.find((x: { id: string; settingsOnly?: boolean; fields: { path: string; control: string }[] }) => x.id !== 'artwork' && x.fields.some((f) => f.control === 'text'))
  if (other) { const id2 = (await ask('GET', `/museums/clay/records?type=${other.id}`, me)).body.items?.[0]?.id; if (id2) assert.equal((await edit(B(t.access_token), 'clay', other.id, id2, other.fields.find((f: { control: string }) => f.control === 'text').path, 'x')).status, 403) }
  assert.equal((await ask('POST', '/museums/clay/files', B(t.access_token), { name: 'x.jpg', size: 5 })).status, 403, 'kept to records, it adds no files')
  const r = await (await post('token', { grant_type: 'refresh_token', client_id: c.client_id, refresh_token: t.refresh_token! })).json() as Tok
  await check(B(r.access_token))
  assert.deepEqual((await ask('GET', '/connections', me)).body.items.find((x: { client: string }) => x.client === id).limits.museums, ['clay'])
})

test('kept to a language: only words in it, and nothing by a side door', async () => {
  const m = (await ask('GET', '/museums/stone/manifest', me)).body, all = [...['clay', 'hand-block'], 'stone']
  // whichever of the museums here has a field with translations
  let found: { m: string; type: string; field: string; path: string; langs: string[] } | null = null
  for (const id of all) { const x = id === 'stone' ? m : (await ask('GET', `/museums/${id}/manifest`, me)).body; for (const t of x.types) for (const f of t.fields) if (!found && f.translations && t.many && f.control === 'text') found = { m: id, type: t.id, field: f.path, path: f.translations.path, langs: f.translations.languages } }
  if (!found) return assert.fail('no museum here has translations: the test needs one')
  const as = await token(db, OWNER), [lang, second] = found.langs, id = (await ask('GET', `/museums/${found.m}/records?type=${found.type}`, me)).body.items[0].id as string
  await db.run('UPDATE sd_tokens SET limits = $1 WHERE id = (SELECT id FROM sd_tokens ORDER BY created_at DESC, id LIMIT 1)', [JSON.stringify({ museums: null, types: null, langs: [lang] })])
  const now = B(as)
  assert.deepEqual((await ask('GET', '/me', now)).body.agent.limits.langs, [lang])
  assert.equal((await edit(now, found.m, found.type, id, found.path.replace('{lang}', lang), 'In that language')).status, 200)
  if (second && found.path.includes('{lang}')) assert.equal((await edit(now, found.m, found.type, id, found.path.replace('{lang}', second), 'In another')).status, 403)
  assert.equal((await edit(now, found.m, found.type, id, found.field, 'In English')).status, 403)
  assert.equal((await ask('POST', `/museums/${found.m}/changes`, now, { edits: [{ type: found.type, id: 'new-one', path: '', op: 'create', value: { title: 'x' }, base: 'new~0' }] })).status, 403)
})

test('limits that cannot be read let nothing through', async () => {
  const as = await token(db, OWNER); await db.run("UPDATE sd_tokens SET limits = '{}' WHERE id = (SELECT id FROM sd_tokens ORDER BY created_at DESC, id LIMIT 1)")
  const r = await ask('GET', '/museums', B(as)); assert.deepEqual(r.body.items, [])
})

test('a helper with a secret: one museum, reading and proposing, one hour, and it ends at a press', async () => {
  const r = await make({}), h = r.body as { id: string; secret: string }
  assert.equal(r.status, 200, JSON.stringify(r.body)); assert.match(h.secret, /^sdh_/)
  assert.ok(!JSON.stringify([(await ask('GET', '/museums/clay/helpers', me)).body, await db.query('SELECT * FROM sd_helpers'), await db.query('SELECT * FROM sd_log')]).includes(h.secret), 'shown once, kept as a hash')
  const c = await today(s.url, (await get({ client_id: h.id, client_secret: h.secret })).body.access_token), who = (await c.callTool({ name: 'who_am_i', arguments: {} })).structuredContent as { connection: string; scopes: string[]; museums: { id: string; rights: string[] }[] }
  assert.deepEqual([who.connection, who.scopes, who.museums.map((x) => x.id)], ['Night reader', ['read', 'propose'], ['clay']])
  for (const no of ['people', 'publish', 'shop', 'types', 'figures']) assert.ok(!who.museums[0].rights.includes(no), no)
  await c.close()
  const basic = { authorization: `Basic ${Buffer.from(`${h.id}:${h.secret}`).toString('base64')}` }, t = (await get({ scope: 'read' }, basic)).body
  assert.deepEqual([t.scope, t.refresh_token, t.expires_in], ['read', undefined, 3600])
  assert.equal((await edit(B(t.access_token), 'clay', 'artwork', 'a2', 'title', 'No')).status, 403, 'asked only to read')
  const p = (await get({}, basic)).body.access_token, x = await edit(B(p), 'clay', 'artwork', 'a2', 'title', 'Proposed at night')
  assert.deepEqual([x.status, x.body.changes[0].state, x.body.changes[0].agent, x.body.changes[0].by], [200, 'proposed', 'Night reader', OWNER])
  for (const [method, path, body] of [['POST', '/museums/clay/changes/decide', { ids: [x.body.changes[0].id], take: true }], ['POST', '/museums/clay/helpers', { name: 'Another', how: 'read' }], ['GET', '/museums/clay/helpers', undefined], ['GET', '/museums/stone/records?type=sculpture', undefined]] as const) assert.ok([403, 404].includes((await ask(method, path, B(p), body)).status), path)
  assert.ok(!(await ask('GET', '/connections', me)).body.items.some((y: { client: string }) => y.client === 'Night reader'))
  // wrong in every way
  for (const [b, head] of [[{ client_id: h.id, client_secret: 'sdh_x' }, {}], [{ client_id: h.id }, {}], [{ client_id: h.id, client_secret: h.secret }, basic], [{ client_id: 'other' }, basic], [{ client_id: randomUUID(), client_secret: h.secret }, {}]] as [Record<string, string>, object][]) { const y = await get(b, head); assert.deepEqual([y.status, y.body.error], [401, 'invalid_client'], JSON.stringify(b)) }
  assert.equal((await get({ client_id: h.id, client_secret: h.secret, scope: 'read draft' })).body.error, 'invalid_scope')
  assert.equal((await get({ client_id: h.id, client_secret: h.secret, resource: 'https://other.example.com/agent' })).body.error, 'invalid_target')
  assert.equal((await ask('DELETE', `/museums/stone/helpers/${h.id}`, me)).status, 404)
  assert.equal((await ask('DELETE', `/museums/clay/helpers/${h.id}`, me)).status, 200)
  assert.equal((await ask('GET', '/museums', B(p))).status, 401, 'what it holds ends with it'); assert.equal((await get({}, basic)).status, 401)
})

test('a helper with a key: a signed word counts once, for us alone, and for a short time', async () => {
  const pair = generateKeyPairSync('ed25519'), pem = pair.publicKey.export({ type: 'spki', format: 'pem' }) as string
  for (const key of [pair.privateKey.export({ type: 'pkcs8', format: 'pem' }), JSON.stringify(pair.privateKey.export({ format: 'jwk' })), 'nonsense', '{', generateKeyPairSync('rsa', { modulusLength: 1024 }).publicKey.export({ type: 'spki', format: 'pem' }), JSON.stringify({ kty: 'oct', k: 'AAAA' })]) assert.equal((await make({ key })).status, 400)
  const h = (await make({ key: pem, name: 'Signs' })).body as { id: string; secret: null }; assert.equal(h.secret, null)
  const now = () => Math.floor(Date.now() / 1000)
  const sign = (o: { iss?: string; sub?: string; aud?: string | string[]; exp?: number; jti?: string; key?: typeof pair.privateKey; alg?: string } = {}) => new SignJWT({}).setProtectedHeader({ alg: o.alg ?? 'EdDSA' }).setIssuer(o.iss ?? h.id).setSubject(o.sub ?? h.id).setAudience(o.aud ?? ME).setIssuedAt().setExpirationTime(o.exp ?? now() + 120).setJti(o.jti ?? randomUUID()).sign(o.key ?? pair.privateKey)
  const send = (client_assertion: string, more = {}) => get({ client_assertion, client_assertion_type: 'urn:ietf:params:oauth:client-assertion-type:jwt-bearer', ...more })
  const good = await sign(), a = await send(good); assert.equal(a.status, 200, JSON.stringify(a.body))
  assert.deepEqual([(await ask('GET', '/museums', B(a.body.access_token))).body.items.map((m: { id: string }) => m.id)], [['clay']])
  assert.equal((await send(good)).status, 401, 'a second time')
  const none = `${Buffer.from('{"alg":"none"}').toString('base64url')}.${good.split('.')[1]}.`
  for (const [what, w] of Object.entries({ 'another key': await sign({ key: generateKeyPairSync('ed25519').privateKey }), 'for another server': await sign({ aud: 'https://other.example.com' }), 'for two': await sign({ aud: [ME, 'https://other.example.com'] }), 'for the address of tokens': await sign({ aud: `${ME}/oauth/token` }), 'too old': await sign({ exp: now() - 60 }), 'too long': await sign({ exp: now() + 86400 }), 'another issuer': await sign({ iss: 'x' }), 'no such helper': await sign({ sub: 'x', iss: 'x' }), unsigned: none })) assert.equal((await send(w)).status, 401, what)
  assert.equal((await send(await sign(), { client_id: 'other' })).status, 401); assert.equal((await send(await sign(), { client_secret: 'x' })).status, 401)
  assert.equal((await get({ client_id: h.id, client_secret: '' })).status, 401)
})

test('the official client’s own providers fit, and the metadata says what there is', async () => {
  const meta = await (await oauth(new Request(`${ME}/oauth/oauth-authorization-server`), 'oauth-authorization-server')).json() as Record<string, string[]>
  assert.ok(meta.grant_types_supported.includes('client_credentials')); assert.equal(meta.token_endpoint_auth_methods_supported[0], 'none')
  const pair = generateKeyPairSync('ec', { namedCurve: 'P-256' }), k = (await make({ key: JSON.stringify(pair.publicKey.export({ format: 'jwk' })), name: 'Provider' })).body as { id: string }, w = (await make({ name: 'With a word' })).body as { id: string; secret: string }
  const url = new URL(`${ME}/oauth/token`), as = { issuer: ME, token_endpoint: url.href } as never
  const jwt = new PrivateKeyJwtProvider({ clientId: k.id, privateKey: pair.privateKey.export({ type: 'pkcs8', format: 'pem' }) as string, algorithm: 'ES256', expectedIssuer: ME }), headers = new Headers(), p = jwt.prepareTokenRequest() ?? new URLSearchParams()
  await jwt.addClientAuthentication!(headers, p, url.href, as)
  assert.equal((await get(Object.fromEntries(p), Object.fromEntries(headers))).status, 200)
  const secret = new ClientCredentialsProvider({ clientId: w.id, clientSecret: w.secret, expectedIssuer: ME }), info = await secret.clientInformation() as { client_id: string; client_secret: string }
  assert.equal((await get({ ...Object.fromEntries(secret.prepareTokenRequest() ?? []), client_id: info.client_id, client_secret: info.client_secret })).status, 200)
})

test('only an owner makes one, after a fresh sign-in, and it ends with their right', async () => {
  await grant(db, 'second@example.org', 'clay', 'owner'); await grant(db, 'editor@example.org', 'clay', 'editor')
  const second = await signIn(db, 'second@example.org'), editor = await signIn(db, 'editor@example.org')
  assert.equal((await make({}, editor)).status, 403); assert.equal((await ask('GET', '/museums/clay/helpers', editor)).status, 403); assert.equal((await make({}, second, 'stone')).status, 404)
  const h = (await make({ name: 'Of the second' }, second)).body as { id: string; secret: string }, t = await get({ client_id: h.id, client_secret: h.secret }); assert.equal(t.status, 200)
  await db.run("UPDATE sessions SET created_at = now() - interval '13 hours' WHERE user_id = (SELECT id FROM users WHERE email = 'second@example.org')")
  const late = await make({}, second); assert.deepEqual([late.status, late.body.error], [401, 'sign_in_again'])
  await grant(db, 'second@example.org', 'clay', 'curator')
  assert.equal((await get({ client_id: h.id, client_secret: h.secret })).body.error, 'invalid_grant', 'no longer an owner')
  await db.run("DELETE FROM sd_grants WHERE pattern = 'second@example.org'")
  assert.equal((await ask('GET', '/museums', B(t.body.access_token))).status, 401, 'off the roster')
  assert.equal((await get({ client_id: h.id, client_secret: h.secret })).status, 400)
})

test('before going back to an older version: narrowed connections and helpers are counted, then ended; the others go on', async () => {
  const wide = await token(db, OWNER), kept = await token(db, OWNER), broken = await token(db, OWNER), only = (t: string, l: unknown) => db.run('UPDATE sd_tokens SET limits = $2 WHERE hash = $1', [createHash('sha256').update(t).digest('hex'), JSON.stringify(l)])
  assert.equal(await only(kept, { museums: ['clay'], types: null, langs: null }), 1); await only(broken, 'not to be read'); await only(wide, { museums: null, types: null, langs: null })
  const h = (await make({})).body, t = (await get({ client_id: h.id, client_secret: h.secret })).body.access_token, ask1 = (id: string, limits: unknown) => db.run("INSERT INTO sd_asks (id, client, name, redirect, challenge, scopes, person, code, expires_at, limits) VALUES ($1, 'c', 'n', 'r', 'x', '[]', 'p', $1, now() + interval '1 minute', $2)", [id, limits ? JSON.stringify(limits) : null])
  await ask1('ask-narrow', { museums: ['clay'], types: null, langs: null }); await ask1('ask-wide', null)
  const works = async (x: string) => (await ask('GET', '/me', B(x))).status, rows = async () => JSON.stringify([await db.query('SELECT id, revoked_at FROM sd_tokens ORDER BY id'), await db.query('SELECT id, ended_at FROM sd_helpers ORDER BY id'), await db.query('SELECT id FROM sd_asks ORDER BY id')])
  assert.deepEqual([await works(wide), await works(kept), await works(t)], [200, 200, 200])
  const was = await rows(), counted = await endNarrow(db, false); assert.equal(await rows(), was, 'counting ends nothing'); assert.match(counted[0], /[1-9]\d* narrowed connections.*[1-9]\d* narrowed answers.*[1-9]\d* helpers/)
  const did = await endNarrow(db, true); assert.equal(did[0].replace('Ended', 'There are'), counted[0], 'what was counted was ended'); assert.equal(did[1], 'None is left.')
  assert.doesNotMatch([...counted, ...did].join(), /@|Night reader/)
  assert.deepEqual([await works(wide), await works(kept), await works(broken), await works(t), (await get({ client_id: h.id, client_secret: h.secret })).status], [200, 401, 401, 401, 401])
  assert.deepEqual((await db.query<{ id: string }>("SELECT id FROM sd_asks WHERE id LIKE 'ask-%'")).map((x) => x.id), ['ask-wide'])
  assert.match((await endNarrow(db, false))[0], /There are: 0 narrowed connections, 0 .*, 0 helpers with 0 tokens/)
  assert.ok((await db.one("SELECT 1 AS x FROM sd_log WHERE item = $1 AND line LIKE 'Ended the helper%older version'", [h.id])), 'the owner can read why')
})
