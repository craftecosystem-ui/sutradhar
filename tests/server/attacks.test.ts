/** People who want more than they may, against the server as it stands. Each attempt was made before anything was mended. */
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { after, before, test } from 'node:test'
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose'
import { agent } from '../../src/server/agent/mcp'
import { setClaude } from '../../src/server/agent/own'
import { ROUTES } from '../../src/server/api/routes'
import { setKeys } from '../../src/server/auth/google'
import { hashOf } from '../../src/server/auth/session'
import { setDb, type Db } from '../../src/server/db'
import { publishDue } from '../../src/server/museum/publish'
import { setFiles } from '../../src/server/museum/storage'
import { ask, OWNER, signIn } from './world'
import { base, change, fullWorld, grant, HOME, memoryFiles, photograph, publish } from './museums'

let db: Db, me: string, translator: string, curator: string, editor: string, second: string
const files = memoryFiles(), JPG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5, 6, 7, 8]), ids = (r: { body: { changes: { id: number }[] } }) => r.body.changes.map((x) => x.id)
before(async () => {
  db = await fullWorld(); me = await signIn(db, OWNER); setFiles(files.of); process.env.SUTRADHAR_SEAL = 'a word that is long enough to lock with'
  const as = async (who: string, museum: string, role: string) => { await grant(db, who, museum, role); return signIn(db, who) }
  translator = await as('translator@example.org', 'clay', 'translator'); curator = await as('curator@example.org', 'clay', 'curator'); editor = await as('editor@example.org', 'clay', 'editor'); second = await as('second@example.org', 'clay', 'editor')
})
after(async () => { setFiles(undefined); setClaude(); setKeys(undefined); await db.close() })

/** What is in the tables, without what a sign of life writes. */
const unmoved = async (what: string, f: () => Promise<void>) => { const was = await photograph(db); await f(); assert.deepEqual(await photograph(db), was, what) }
async function upload(m: string, name: string, bytes: Buffer, as = me) {
  const t = await ask('POST', `/museums/${m}/files`, as, { name, size: bytes.length })
  files.all.set(`${m}/${t.body.key}`, bytes)
  return { key: t.body.key as string, r: await ask('POST', `/museums/${m}/files/done`, as, { key: t.body.key, name }) }
}

test('a translator who wants to publish: by the button, by every other address, and through the words they may change', async () => {
  const c = ids(await change(curator, 'clay', 'artwork', 'a1', 'title', 'By the curator')), digest = (await ask('POST', '/museums/clay/check', translator, { ids: c })).body.digest
  const offer = await ask('POST', '/museums/clay/changes', curator, { proposal: true, edits: [{ type: 'artwork', id: 'a2', path: 'title', value: 'An offer', base: await base(curator, 'clay', 'artwork', 'a2') }] })
  const rights: string[] = (await ask('GET', '/me', translator)).body.access.clay.rights
  assert.ok(!rights.includes('publish') && !rights.includes('works'), String(rights))
  await unmoved('nothing moved', async () => {
    for (const later of [{}, { at: new Date(Date.now() + 3600_000).toISOString() }]) assert.equal((await ask('POST', '/museums/clay/publish', translator, { ids: c, digest, ...later })).status, 403)
    // every address that asks for a right they do not have
    for (const r of ROUTES) if (r.path.startsWith('/museums/:m') && typeof r.for === 'string' && !['open', 'signed-in'].includes(r.for) && !rights.includes(r.for))
      assert.equal((await ask(r.method, r.path.replace(':m', 'clay').replace(/:\w+/g, '1'), translator, r.method === 'GET' ? undefined : {})).status, 403, `${r.method} ${r.path}`)
    // and what hides in an address everybody has
    const b = await base(translator, 'clay', 'artwork', 'a1'), edit = (e: object) => ask('POST', '/museums/clay/changes', translator, { edits: [{ type: 'artwork', id: 'a1', base: b, ...e }] })
    for (const e of [{ path: 'title', value: 'Mine' }, { op: 'delete' }, { op: 'restore', value: 1 }, { op: 'create', id: 'new', base: 'new~0', value: { title: 'x' } }, { op: 'unset', path: 'description' }]) assert.equal((await edit(e)).status, 403, JSON.stringify(e))
    for (const path of ['__proto__.title', 'constructor.prototype.title', 'title.__proto__', '']) assert.ok([400, 403].includes((await edit({ path, value: 'x' })).status), path)
    assert.equal((await ask('POST', '/museums/clay/changes/decide', translator, { ids: ids(offer), take: true })).status, 403, 'an offer of works is not theirs to take')
    assert.equal((await ask('POST', '/museums/clay/changes/decide', translator, { ids: ids(offer), take: false })).status, 403, 'nor to refuse')
    assert.equal((await ask('DELETE', `/museums/clay/changes/${c[0]}`, translator)).status, 403, 'nor is somebody’s draft to take back')
    assert.equal((await ask('POST', '/museums', translator, { id: 'mine', name: 'Mine' })).status, 403)
    assert.ok((await ask('POST', '/people', translator, { pattern: 'translator@example.org', museum: 'clay', role: 'owner' })).status >= 400)
  })
  for (const id of [...c, ...ids(offer)]) assert.equal((await ask('DELETE', `/museums/clay/changes/${id}`, curator)).status, 200)
})

test('a curator of clay reaching for stone: by stone’s address, and by stone’s numbers at clay’s address', async () => {
  // something of every kind in stone, all of it marked
  const S = 'STONE-ONLY', a = (path: string, body: object, method = 'POST') => ask(method, `/museums/stone${path}`, me, body)
  const draft = ids(await change(me, 'stone', 'sculpture', 'a1', 'title', `${S} draft`)), out = await publish(me, 'stone', ids(await change(me, 'stone', 'sculpture', 'a2', 'title', `${S} out`)))
  assert.equal(out.status, 200, JSON.stringify(out.body))
  const point = await a('/points', { words: `${S} point`, kind: 'light' }), task = await a('/tasks', { title: `${S} task` }), job = await a('/jobs', { request: `${S} job` }), file = (await upload('stone', `${S}.jpg`, JPG)).r, gone = await a('/tasks', { title: `${S} gone` })
  const invite = await a('/invites', { title: `${S} invite`, maker: 'M', lang: 'en', link: false })
  for (const r of [point, task, job, file, gone, invite]) assert.equal(r.status, 201, JSON.stringify(r.body))
  await ask('DELETE', `/museums/stone/tasks/${gone.body.id}`, me)
  const bin = (await ask('GET', '/museums/stone/bin', me)).body.items[0].id as string, stone = [String(draft[0]), String(out.body.number), point.body.id, task.body.id, job.body.id, file.body.id, bin, invite.body.id ?? invite.body.invite?.id, 'a1', 'pot'].filter(Boolean) as string[]
  const was = (await photograph(db)).stone, clean = (r: { body: unknown }, what: string) => assert.ok(!JSON.stringify(r.body).includes(S), what)
  for (const r of ROUTES) if (r.path.startsWith('/museums/:m')) {
    const go = async (m: string, id: string) => ask(r.method, r.path.replace(':m', m).replace(':type', m === 'stone' ? 'sculpture' : 'artwork').replace(/:\w+/g, id), curator, r.method === 'GET' ? undefined : { ids: draft, take: true, title: 'x', words: 'x', state: 'stopped', points: [point.body.id], request: 'x' })
    const there = await go('stone', '1'); assert.equal(there.status, 404, `${r.method} ${r.path}`); assert.equal(there.body.message, 'There is no such museum.')
    if (/:(id|n|key|name)\b/.test(r.path)) for (const id of stone) clean(await go('clay', id), `${r.method} ${r.path} ${id}`)
    else clean(await go('clay', '1'), `${r.method} ${r.path}`)
  }
  for (const path of [`/search?q=${S}`, '/log', '/log?museum=stone', '/museums', '/me', '/people', '/connections', `/museums/clay/records?type=artwork&exhibition=${HOME.stone}`, `/museums/clay/figures?exhibition=${HOME.stone}`]) clean(await ask('GET', path, curator), path)
  assert.ok((await ask('POST', '/museums/clay/changes', curator, { edits: [{ type: 'artwork', id: 'a1', exhibition: HOME.stone, path: 'title', value: 'x', base: 'new~0' }] })).status >= 400)
  assert.equal((await ask('POST', '/museums/clay/check', curator, { ids: draft })).status, 404)
  assert.deepEqual((await photograph(db)).stone, was, 'no row of stone moved')
  await ask('DELETE', `/museums/stone/changes/${draft[0]}`, me)
})

test('an agent’s key used outside its limits: past its time, taken away, for more than was allowed, as something else, or after its person lost the museum', async () => {
  let n = 0
  const id = (await db.one<{ id: string }>('SELECT id FROM users WHERE email = $1', ['curator@example.org']))!.id, token = async (scopes: string[], more: { expires?: string; revoked?: string } = {}) => {
    const t = `agents-key-for-the-attack-${++n}-0123456789`
    await db.run("INSERT INTO sd_tokens (id, person, email, client, hash, scopes, expires_at, revoked_at) VALUES ($1, $2, 'curator@example.org', 'Attacker', $3, $4, $5, $6)", [`attack-${n}`, id, hashOf(t), JSON.stringify(scopes), more.expires ?? null, more.revoked ?? null])
    return t
  }
  const hour = 3600_000, at = (ms: number) => new Date(Date.now() + ms).toISOString(), edit = { edits: [{ type: 'artwork', id: 'a3', path: 'title', value: 'By an agent', base: await base(me, 'clay', 'artwork', 'a3') }] }
  const mcp = (t: string) => agent(new Request('http://localhost:3400/agent', { method: 'POST', headers: { host: 'localhost:3400', 'content-type': 'application/json', authorization: `Bearer ${t}` }, body: '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' }))
  for (const t of [await token(['read', 'propose'], { expires: at(-1000) }), await token(['read'], { expires: at(hour), revoked: at(-1000) }), 'never-given-0123456789012345']) { assert.equal((await ask('GET', '/museums', `Bearer ${t}`)).status, 401); assert.equal((await mcp(t)).status, 401) }
  const read = await token(['read']), propose = await token(['read', 'propose']), draft = await token(['read', 'propose', 'draft']), none = await token(['everything', 'publish'])
  assert.equal((await ask('POST', '/museums/clay/changes', `Bearer ${read}`, edit)).status, 403); assert.equal((await ask('GET', '/museums', `Bearer ${none}`)).status, 403, 'a limit nobody knows is none')
  const offer = await ask('POST', '/museums/clay/changes', `Bearer ${propose}`, { ...edit, proposal: false })
  assert.equal(offer.body.changes[0].state, 'proposed', 'whatever it asks for'); assert.equal((await ask('POST', '/museums/clay/changes/decide', `Bearer ${propose}`, { ids: ids(offer), take: true })).status, 403, 'nor takes its own')
  for (const t of [read, propose, draft]) for (const [method, path] of [['POST', '/museums/clay/publish'], ['PUT', '/museums/clay/key'], ['POST', '/museums/clay/jobs'], ['DELETE', '/museums/clay/comments/x'], ['POST', '/people'], ['POST', '/museums/clay/preview']]) assert.equal((await ask(method, path, `Bearer ${t}`, {})).body.error, 'person_only', `${method} ${path}`)
  assert.equal((await ask('GET', '/me', `sutradhar_session=${draft}`)).status, 401, 'it is no cookie'); assert.equal((await ask('GET', '/museums', `Bearer ${curator.split('=')[1]}`)).status, 401, 'and a cookie is no key')
  assert.equal((await ask('POST', '/museums/clay/publish', `Bearer ${draft}`, { ids: ids(offer) }, { cookie: me })).body.error, 'person_only', 'an owner’s cookie beside it does not help')
  assert.equal((await ask('GET', '/museums/stone', `Bearer ${draft}`)).status, 404)
  await ask('DELETE', `/museums/clay/changes/${ids(offer)[0]}`, curator)
  await db.run("DELETE FROM sd_grants WHERE pattern = 'curator@example.org'")
  try { assert.equal((await ask('GET', '/museums/clay', `Bearer ${draft}`)).status, 401); assert.equal((await mcp(read)).status, 401, 'nor any other of theirs') } finally { await grant(db, 'curator@example.org', 'clay', 'curator') }
})

test('links after their end: a key to read, and a preview whose end nobody can move', async () => {
  const key = await ask('POST', '/museums/clay/read-keys', me, { name: 'A site' }), secret = key.body.secret as string, look = () => ask('GET', '/v1/museums/clay/records?type=artwork', `Bearer ${secret}`)
  assert.equal((await look()).status, 200, JSON.stringify(key.body)); await ask('DELETE', `/museums/clay/read-keys/${key.body.id ?? key.body.key?.id}`, me); assert.equal((await look()).status, 401)
  process.env.SUTRADHAR_PREVIEW_SECRET = 'the same word in the museum and here'
  try {
    // whatever is asked for, it ends within the hour, and says whose it is
    const r = await ask('POST', '/museums/clay/preview', translator, { exp: 9e12, ends: '2099-01-01', m: 'stone', museum: 'stone' }), [, payload, sign] = r.body.token.split('.'), p = JSON.parse(Buffer.from(payload, 'base64url').toString())
    assert.equal(p.m, 'clay'); assert.ok(p.exp <= Date.now() / 1000 + 3600)
    // the word signs the end too: with another end it is another signature
    const longer = Buffer.from(JSON.stringify({ ...p, exp: p.exp + 86400 })).toString('base64url'); assert.notEqual(createHmac('sha256', process.env.SUTRADHAR_PREVIEW_SECRET).update(`sutradhar-preview.v1.${longer}`).digest('base64url'), sign)
    // it opens nothing here
    for (const as of [`Bearer ${r.body.token}`, `sutradhar_session=${r.body.token}`]) assert.equal((await ask('GET', '/museums/clay/changes', as)).status, 401)
  } finally { delete process.env.SUTRADHAR_PREVIEW_SECRET }
})

test('a reused sign-in: after signing out, the same answer from Google twice, and one that was kept', async () => {
  process.env.GOOGLE_CLIENT_ID = 'client-1'
  const pair = await generateKeyPair('RS256'), old = Math.floor(Date.now() / 1000)
  setKeys(createLocalJWKSet({ keys: [{ ...(await exportJWK(pair.publicKey)), kid: 'k', alg: 'RS256' }] }))
  const answer = (iat = old) => new SignJWT({ email: 'editor@example.org', email_verified: true }).setProtectedHeader({ alg: 'RS256', kid: 'k' }).setSubject('google-editor@example.org').setIssuedAt(iat).setJti(String(iat)).setIssuer('https://accounts.google.com').setAudience('client-1').setExpirationTime(iat + 3600).sign(pair.privateKey)
  const go = (credential: string) => ask('POST', '/auth/google', null, { credential }), one = await answer(), first = await go(one)
  try {
    assert.equal(first.status, 200, JSON.stringify(first.body))
    const cookie = first.headers.get('set-cookie')!.split(';')[0]
    assert.equal((await ask('POST', '/auth/signout', cookie, {})).status, 200); assert.equal((await ask('GET', '/me', cookie)).status, 401, 'the cookie of a session that has ended')
    assert.equal((await go(one)).status, 401, 'one answer from Google opens one session')
    const [h, p, s] = one.split('.'); assert.equal((await go(`${h}.${p}.${s}=`)).status, 401, 'nor written a little differently')
    assert.equal((await go(await answer(old - 1800))).status, 401, 'one of half an hour ago does not count as now')
    const both = await answer(old - 1); assert.deepEqual((await Promise.all([go(both), go(both)])).map((r) => r.status).sort(), [200, 401], 'nor twice at the same moment')
    assert.equal((await go(await answer(old - 5))).status, 200, 'a new one does')
  } finally { delete process.env.GOOGLE_CLIENT_ID }
})

test('an old sign-in that wants to spend: the museum’s own agent begun again', async () => {
  setClaude({ probe: async () => {}, turn: async () => { throw new Error('it was asked, and paid for') } })
  assert.equal((await ask('PUT', '/museums/clay/key', me, { key: `sk-ant-api03-${'k'.repeat(40)}`, limit: 100 })).status, 200)
  const j = await ask('POST', '/museums/clay/jobs', editor, { request: 'Look', own: true }); assert.equal(j.status, 201, JSON.stringify(j.body))
  for (let i = 0; i < 100 && !(await db.one('SELECT 1 FROM sd_runs WHERE job = $1 AND lease IS NULL', [j.body.id])); i++) await new Promise((ok) => setTimeout(ok, 30))
  assert.equal((await ask('PATCH', `/museums/clay/jobs/${j.body.id}`, editor, { state: 'stopped' })).status, 200)
  const stale = await signIn(db, 'editor@example.org'); await db.run("UPDATE sessions SET created_at = now() - interval '13 hours' WHERE token_hash = $1", [hashOf(stale.split('=')[1])])
  const again = await ask('PATCH', `/museums/clay/jobs/${j.body.id}`, stale, { state: 'waiting' })
  assert.deepEqual([again.status, again.body.error], [401, 'sign_in_again'], 'as asking for a new one')
  assert.equal((await ask('GET', '/museums/clay/jobs', me)).body.items.find((x: { id: string }) => x.id === j.body.id).state, 'stopped')
  await ask('DELETE', '/museums/clay/key', me)
})

test('two publishers at once: the same changes, the same record, and a planned one beside a person', async () => {
  const count = async () => (await db.one<{ n: number }>("SELECT count(*) AS n FROM sd_batches WHERE museum = 'clay' AND state = 'published'"))!.n, title = async () => (await ask('GET', '/museums/clay/records/artwork/a1', me)).body.published.title
  const c = ids(await change(curator, 'clay', 'artwork', 'a1', 'title', 'Once')), digest = (await ask('POST', '/museums/clay/check', editor, { ids: c })).body.digest, was = await count()
  const both = await Promise.all([editor, second, editor, second].map((as) => ask('POST', '/museums/clay/publish', as, { ids: c, digest })))
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 409, 409, 409], JSON.stringify(both.map((r) => r.body))); assert.equal(await count(), Number(was) + 1); assert.equal(await title(), 'Once')
  // two fields of one record, looked at at the same time
  const x = ids(await change(curator, 'clay', 'artwork', 'a1', 'title', 'Twice')), y = ids(await change(curator, 'clay', 'artwork', 'a1', 'description', 'Another story')), seen = async (i: number[]) => (await ask('POST', '/museums/clay/check', editor, { ids: i })).body.digest, [dx, dy] = [await seen(x), await seen(y)]
  const two = await Promise.all([ask('POST', '/museums/clay/publish', editor, { ids: x, digest: dx }), ask('POST', '/museums/clay/publish', second, { ids: y, digest: dy })])
  assert.deepEqual(two.map((r) => r.status).sort(), [200, 409], 'the second looks again before it goes out')
  const left = two[0].status === 200 ? y : x; assert.equal((await publish(second, 'clay', left)).status, 200)
  const now = (await ask('GET', '/museums/clay/records/artwork/a1', me)).body.published; assert.deepEqual([now.title, now.description], ['Twice', 'Another story'], 'nobody’s work is lost')
  // planned, and pressed by a person at the same moment, while two schedulers come round
  const z = ids(await change(curator, 'clay', 'artwork', 'a1', 'title', 'Planned')), dz = await seen(z), at = new Date(Date.now() + 1000).toISOString()
  assert.equal((await ask('POST', '/museums/clay/publish', editor, { ids: z, digest: dz, at })).status, 200)
  const before = Number(await count()), later = new Date(Date.now() + 2000).toISOString()
  await Promise.all([publishDue(db, later), publishDue(db, later), ask('POST', '/museums/clay/publish', second, { ids: z, digest: dz })])
  assert.equal(Number(await count()), before + 1); assert.equal(await title(), 'Planned')
})

test('a file that is not what it says, or that becomes another one after it was looked at', async () => {
  const html = Buffer.from('<!doctype html><script>alert(1)</script>'), listed = async () => (await ask('GET', '/museums/clay/files', me)).body.total, was = await listed(), stored = files.all.size
  for (const [name, bytes] of [['pot.jpg', html], ['pot.png', JPG], ['pot.webp', Buffer.from('RIFF0000WAVEfmt ')], ['pot.glb', html], ['pot.glb', Buffer.concat([Buffer.from('glTF'), Buffer.alloc(16)])], ['pot.gltf', html], ['pot.mp4', html], ['pot.webm', JPG], ['pot.mp3', html], ['pot.ogg', html], ['pot.wav', Buffer.from('RIFF0000WEBPVP8 ')], ['pot.jpg', Buffer.from([0xff])]] as const) {
    const { key, r } = await upload('clay', name, bytes, curator)
    assert.equal(r.status, 415, `${name}: ${JSON.stringify(r.body)}`); assert.equal(files.all.has(`clay/${key}`), false, 'and it does not stay')
  }
  for (const name of ['pot.html', 'pot.svg', 'pot.jpg.exe', 'pot', '../../x.js']) assert.equal((await ask('POST', '/museums/clay/files', curator, { name, size: 5 })).status, 415, name)
  for (const key of ['../stone/artworks/x-00000000.jpg', 'artworks/../../x-00000000.jpg', 'artworks/x.jpg', 'secrets/x-00000000.jpg']) assert.equal((await ask('POST', '/museums/clay/files/done', curator, { key, name: 'x.jpg' })).status, 400, key)
  assert.equal(await listed(), was); assert.equal(files.all.size, stored)
  // the ticket to upload lasts a quarter of an hour: whoever holds it may send other bytes to the same place
  const good = await upload('clay', 'A pot.jpg', JPG, curator); assert.equal(good.r.status, 201, JSON.stringify(good.r.body))
  files.all.set(`clay/${good.key}`, html)
  const row = await db.one<{ folder: string; stored_name: string }>('SELECT folder, stored_name FROM media WHERE id = $1', [good.r.body.id])
  assert.deepEqual(files.all.get(`clay/${row!.folder}/${row!.stored_name}`), JPG, 'what was looked at is what stays')
})

test('somebody whose role is taken away while the museum is still being checked; and two owners who take each other out', async () => {
  await grant(db, 'late@example.org', 'clay', 'editor')
  const late = await signIn(db, 'late@example.org'), c = ids(await change(curator, 'clay', 'artwork', 'a3', 'title', 'Too late')), digest = (await ask('POST', '/museums/clay/check', late, { ids: c })).body.digest
  // between the look and the lock: whole seconds in a real museum
  let turns = 0
  setDb({ ...db, tx: async (f) => { if (++turns === 2) await db.run("DELETE FROM sd_grants WHERE pattern = 'late@example.org'"); return db.tx(f) } })
  try { const r = await ask('POST', '/museums/clay/publish', late, { ids: c, digest }); assert.ok(turns >= 2); assert.equal(r.status, 403, JSON.stringify(r.body)) } finally { setDb(db) }
  assert.notEqual((await ask('GET', '/museums/clay/records/artwork/a3', me)).body.published.title, 'Too late')
  await ask('DELETE', `/museums/clay/changes/${c[0]}`, curator)
  for (const who of ['one', 'two']) await grant(db, `${who}@example.org`, '*', 'owner')
  const [one, two] = [await signIn(db, 'one@example.org'), await signIn(db, 'two@example.org')], out = (as: string, who: string) => ask('DELETE', `/people?pattern=${who}@example.org&museum=*`, as)
  const r = await Promise.all([out(one, 'two'), out(two, 'one')])
  assert.equal((await db.query("SELECT 1 FROM sd_grants WHERE pattern IN ('one@example.org', 'two@example.org')")).length, 1, `whoever is out decides nothing any more: ${r.map((x) => x.status)}`)
  await db.run("DELETE FROM sd_grants WHERE pattern IN ('one@example.org', 'two@example.org')")
})
