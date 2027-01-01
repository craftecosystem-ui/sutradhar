import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose'
import type { Db } from '../../src/server/db'
import { migrate, strayStatement } from '../../src/server/db/migrate'
import { MIGRATIONS } from '../../src/server/db/migrations'
import { config } from '../../src/server/config'
import { makeSharedTables } from '../../src/server/dev/prepare'
import { openTest } from './base'
import { setKeys } from '../../src/server/auth/google'
import { ask, emptyWorld, OWNER, signIn } from './world'

let db: Db
before(async () => { db = await emptyWorld() })
after(() => db.close())

/** Everything a statement could have altered in the museums' tables: columns, constraints, indexes, triggers, policies, row security. */
const SHAPE = `
  SELECT 'column ' || table_name || '.' || column_name || ' ' || data_type || ' ' || is_nullable || ' ' || coalesce(column_default, '') AS x FROM information_schema.columns WHERE table_schema = 'public' AND table_name NOT LIKE 'sd\\_%'
  UNION ALL SELECT 'constraint ' || conrelid::regclass || ' ' || conname || ' ' || pg_get_constraintdef(oid) FROM pg_constraint WHERE connamespace = 'public'::regnamespace AND conrelid::regclass::text NOT LIKE 'sd\\_%'
  UNION ALL SELECT 'index ' || indexdef FROM pg_indexes WHERE schemaname = 'public' AND tablename NOT LIKE 'sd\\_%'
  UNION ALL SELECT 'trigger ' || tgrelid::regclass || ' ' || pg_get_triggerdef(t.oid) FROM pg_trigger t JOIN pg_class c ON c.oid = tgrelid WHERE c.relnamespace = 'public'::regnamespace AND c.relname NOT LIKE 'sd\\_%'
  UNION ALL SELECT 'table ' || relname || ' ' || relrowsecurity FROM pg_class WHERE relnamespace = 'public'::regnamespace AND relkind = 'r' AND relname NOT LIKE 'sd\\_%'
  ORDER BY 1`

test('our tables are made beside the shared ones, and nothing of the shared ones is altered', async () => {
  const fresh = await openTest()
  await makeSharedTables(fresh)
  const shape = await fresh.query(SHAPE), ledger = await fresh.query('SELECT * FROM _museum_migrations ORDER BY name')
  assert.ok(shape.length > 200)
  assert.deepEqual(await migrate(fresh), ['001_ground', '002_agents', '003_checks_stories', '004_own_agent_system', '005_bin_companies_pace', '006_services', '007_connector', '009_prepared', '010_roster', '011_second_step', '012_helpers', '013_made', '014_made_words', '015_talk', '016_routines', '017_remarks', '018_holds', '019_acts', '020_links', '021_says', '022_consents', '023_site_checks', '024_asking', '026_openings', '027_agent_hooks', '028_own_keys'])
  assert.deepEqual(await fresh.query(SHAPE), shape)
  assert.deepEqual(await fresh.query('SELECT * FROM _museum_migrations ORDER BY name'), ledger)
  assert.deepEqual(await migrate(fresh), [], 'a second run does nothing')
  const open = await fresh.query("SELECT relname FROM pg_class WHERE relname LIKE 'sd\\_%' AND relkind = 'r' AND NOT relrowsecurity")
  assert.deepEqual(open, [], 'row security is on for every table of ours')
  await assert.rejects(migrate(fresh, [{ name: '001_ground', sql: 'create table sd_x (id text)' }]), /was changed after it ran/)
  await fresh.close()
})

test('a database that stands at 012, as the live one, takes only what is newer, keeps its rows and is then as a new one', async () => {
  const live = await openTest(), fresh = await openTest(), OURS = "SELECT table_name, column_name, data_type, is_nullable, column_default FROM information_schema.columns WHERE table_schema = 'public' ORDER BY 1, 2"
  for (const x of [live, fresh]) await makeSharedTables(x)
  const upTo = MIGRATIONS.slice(0, MIGRATIONS.findIndex((m) => m.name === '012_helpers') + 1); await migrate(live, upTo)
  assert.equal((await live.one<{ t: string | null }>("SELECT to_regclass('sd_made') AS t"))!.t, null)
  await live.run("INSERT INTO sd_jobs (id, museum, request, by_email) VALUES ('j1', 'clay', 'Kept', $1)", [OWNER])
  assert.deepEqual(await migrate(live), ['013_made', '014_made_words', '015_talk', '016_routines', '017_remarks', '018_holds', '019_acts', '020_links', '021_says', '022_consents', '023_site_checks', '024_asking', '026_openings', '027_agent_hooks', '028_own_keys']); assert.deepEqual(await migrate(live), []); await migrate(fresh)
  assert.equal((await live.one<{ request: string }>("SELECT request FROM sd_jobs WHERE id = 'j1'"))!.request, 'Kept')
  assert.deepEqual(await live.query(OURS), await fresh.query(OURS)); assert.equal((await live.query("SELECT 1 FROM pg_class WHERE relname IN ('sd_made', 'sd_makes', 'sd_make_parts') AND relrowsecurity")).length, 3)
  await live.close(); await fresh.close()
})

test('a step that names a table of the museums is refused before it runs', () => {
  for (const sql of ['alter table exhibitions add column x text', 'create index i on content_items(id)', 'create table sd_a (u text references users(id))', 'update meta set value = 1', 'create table notes (id text)'])
    assert.ok(strayStatement(sql), sql)
  assert.equal(strayStatement('create table sd_a (r text references sd_roles(role)); create index sd_i on sd_a(r)'), null)
})

test('DATABASE_URL alone never opens a server database on this computer', () => {
  process.env.DATABASE_URL = 'postgres://u:p@db.example.org/x'
  try { assert.equal(config.databaseUrl, '') } finally { delete process.env.DATABASE_URL }
})

test('SUTRADHAR_LOCAL: a built server on somebody’s own computer keeps to its own database, and only there has a clock', async () => {
  const env = process.env as Record<string, string | undefined>, { startClock, stopClock } = await import('../../src/server/museum/clock')
  Object.assign(env, { DATABASE_URL: 'postgres://u:p@db.example.org/x', NODE_ENV: 'production' })
  try {
    assert.ok(config.databaseUrl); assert.equal(startClock(), false, 'a server is called at /cron')
    env.SUTRADHAR_LOCAL = '1'
    assert.equal(config.databaseUrl, ''); assert.equal(config.devSignIn, false)
    env.SUTRADHAR_USE_DATABASE = '1'; assert.equal(startClock(), false, 'never in the live database'); delete env.SUTRADHAR_USE_DATABASE
    env.VERCEL = '1'; assert.equal(startClock(), false); assert.ok(config.databaseUrl); delete env.VERCEL
    await db.run("DELETE FROM sd_copies")
    assert.equal(startClock(20), true)
    for (let i = 0; !(await db.one("SELECT 1 FROM sd_copies WHERE why = 'clock'")); i++) { assert.ok(i < 200, 'the clock made the copies that were due'); await new Promise((ok) => setTimeout(ok, 50)) }
  } finally { await stopClock(); for (const k of ['DATABASE_URL', 'SUTRADHAR_LOCAL', 'SUTRADHAR_USE_DATABASE', 'VERCEL']) delete env[k]; env.NODE_ENV = 'test' }
})

test('a time keeps its microseconds, so that nothing lies after its own time', async () => {
  for (const [sql, want] of [["'2026-12-25 10:11:12.123456+00'", '2026-12-25T10:11:12.123456Z'], ["'2026-12-25 10:11:12.5+05:30'", '2026-12-25T04:41:12.500Z'], ["'2026-12-25 10:11:12+00'", '2026-12-25T10:11:12.000Z']]) {
    const { t } = (await db.one<{ t: string }>(`SELECT ${sql}::timestamptz AS t`))!
    assert.equal(t, want); assert.ok(await db.one(`SELECT 1 WHERE $1::timestamptz = ${sql}::timestamptz`, [t]))
  }
})

test('the sign-in for this computer exists only with the flag, on localhost, outside production', async () => {
  const go = (extra = {}) => ask('POST', '/auth/dev', null, { email: OWNER }, extra), env = process.env as Record<string, string | undefined>
  assert.equal((await go()).status, 404)
  env.SUTRADHAR_DEV_SIGNIN = '1'
  try {
    const ok = await go()
    assert.equal(ok.status, 200)
    assert.ok(ok.body.everywhere.includes('people'))
    assert.match(ok.headers.get('set-cookie')!, /^sutradhar_session=[\w-]{43}; .*HttpOnly; SameSite=Lax$/)
    assert.equal((await go({ host: 'sutradhar.example.org' })).status, 404)
    env.NODE_ENV = 'production'
    assert.equal((await go()).status, 404)
    assert.equal((await ask('GET', '/auth/options')).body.dev, false)
  } finally { delete env.SUTRADHAR_DEV_SIGNIN; env.NODE_ENV = 'test' }
})

test('Google: a good token signs in; a wrong key, reader, sender or an unproved address does not', async () => {
  process.env.GOOGLE_CLIENT_ID = 'client-1'
  const good = await generateKeyPair('RS256'), other = await generateKeyPair('RS256')
  setKeys(createLocalJWKSet({ keys: [{ ...(await exportJWK(good.publicKey)), kid: 'k', alg: 'RS256' }] }))
  const token = (claims: object, o: { key?: CryptoKey; aud?: string; iss?: string; exp?: string } = {}) =>
    new SignJWT({ email: 'New.Person@Example.org', email_verified: true, name: 'New Person', ...claims }).setProtectedHeader({ alg: 'RS256', kid: 'k' }).setSubject('g-1').setIssuedAt().setIssuer(o.iss ?? 'https://accounts.google.com').setAudience(o.aud ?? 'client-1').setExpirationTime(o.exp ?? '1h').sign(o.key ?? good.privateKey)
  const go = async (t: Promise<string>) => (await ask('POST', '/auth/google', null, { credential: await t }))
  try {
    // somebody made an account with this address and a password, without ever proving it
    await db.run("INSERT INTO users (id, email, display_name, password_hash) VALUES ('squatter', 'new.person@example.org', 'Not them', 'scrypt$x')")
    await db.run("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('old', 'squatter', 99999999999999)")
    assert.equal((await go(token({}, { key: other.privateKey }))).status, 401)
    assert.equal((await go(token({}, { aud: 'somebody-else' }))).status, 401)
    assert.equal((await go(token({}, { iss: 'https://evil.example' }))).status, 401)
    assert.equal((await go(token({}, { exp: '-2h' }))).status, 401)
    assert.equal((await go(token({ email_verified: false }))).status, 403)
    assert.equal((await go(token({}))).body.error, 'not_on_list', 'an account alone opens nothing')
    await db.run("INSERT INTO sd_grants (pattern, museum, role) VALUES ('new.person@example.org', 'clay', 'viewer')")
    const r = await go(token({}, { exp: '59m' }))
    assert.equal(r.status, 200, JSON.stringify(r.body))
    assert.equal(r.body.person.email, 'new.person@example.org')
    assert.deepEqual(Object.keys(r.body.access), ['clay'])
    const u = await db.one<{ password_hash: string; role: string; google_sub: string }>("SELECT password_hash, role, google_sub FROM users WHERE id = 'squatter'")
    assert.deepEqual(u, { password_hash: '', role: 'visitor', google_sub: 'g-1' })
    assert.equal(await db.one("SELECT 1 FROM sessions WHERE token_hash = 'old'"), undefined, 'whoever made the account is signed out')
  } finally { setKeys(undefined); delete process.env.GOOGLE_CLIENT_ID }
})

test('nobody signed in: 401; no rights: the museum does not exist; the museums’ own list is a floor', async () => {
  assert.equal((await ask('GET', '/me')).status, 401)
  assert.equal((await ask('GET', '/museums/clay')).status, 401)
  const nobody = await signIn(db, 'nobody@example.org')
  assert.deepEqual([(await ask('GET', '/museums/clay', nobody)).status, (await ask('GET', '/museums', nobody)).status], [403, 401], 'turned away, and the session is gone')
  await db.run("INSERT INTO access_list (pattern, role) VALUES ('@museum.example', 'curator'), ('head@museum.example', 'admin')")
  const staff = (await ask('GET', '/museums/clay', await signIn(db, 'staff@museum.example'))).body.access, head = (await ask('GET', '/museums/clay', await signIn(db, 'head@museum.example'))).body.access
  assert.equal(staff.role, 'curator'); assert.ok(!staff.rights.includes('publish'))
  assert.equal(head.role, 'editor'); assert.ok(head.rights.includes('publish') && !head.rights.includes('people'))
  await db.run("UPDATE users SET email_verified = 0 WHERE email = 'head@museum.example'")
  const again = await db.one<{ role: string }>("SELECT role FROM users WHERE email = 'head@museum.example'")
  assert.equal(again?.role, 'visitor', 'the museums’ own column is never written from here')
})

test('a request from another site is refused', async () => {
  const me = await signIn(db, OWNER)
  assert.equal((await ask('PATCH', '/me', me, { name: 'X' }, { origin: 'https://evil.example' })).status, 403)
  assert.equal((await ask('PATCH', '/me', me, { name: 'Owner' }, { origin: 'http://localhost:3400' })).status, 200)
})
