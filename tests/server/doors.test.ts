/** Sutradhar inside a museum's own address: a small server passes /sutradhar/* on, as the museum's rewrite does, and a real request goes through it. */
import assert from 'node:assert/strict'
import http from 'node:http'
import type { AddressInfo } from 'node:net'
import { after, before, test } from 'node:test'
import { handle } from '../../src/server/api/handle'
import { oauth } from '../../src/server/agent/oauth'
import type { Db } from '../../src/server/db'
import { doors, isOurs } from '../../src/server/doors'
import { ask, OWNER, signIn } from './world'
import { fullWorld, grant } from './museums'

const MUSEUMS = ['hand-block', 'clay', 'stone', 'metal']
let db: Db, me: string, ours: http.Server
const at: Record<string, string> = {}, proxies: http.Server[] = []
const listen = (s: http.Server) => new Promise<string>((ok) => s.listen(0, 'localhost', () => ok(`http://localhost:${(s.address() as AddressInfo).port}`)))
const bytes = async (r: http.IncomingMessage) => { const p: Buffer[] = []; for await (const b of r) p.push(b as Buffer); return Buffer.concat(p) }

before(async () => {
  db = await fullWorld(); me = await signIn(db, OWNER)
  // ours, as Next hands it to the API
  ours = http.createServer(async (q, a) => {
    const url = new URL(q.url!, `http://${q.headers.host}`), body = await bytes(q)
    const r = await handle(new Request(url, { method: q.method, headers: q.headers as Record<string, string>, body: body.length ? new Uint8Array(body) : undefined }), url.pathname.split('/').slice(3).map(decodeURIComponent))
    a.writeHead(r.status, { ...Object.fromEntries(r.headers), ...(r.headers.getSetCookie().length ? { 'set-cookie': r.headers.getSetCookie() } : {}) }); a.end(Buffer.from(await r.arrayBuffer()))
  })
  at.own = await listen(ours)
  const to = new URL(at.own)
  // a museum: its own page, and what lies under /sutradhar passed on with our Host and everything else as it came
  for (const m of [...MUSEUMS, 'evil']) {
    const p = http.createServer((q, a) => {
      if (!q.url!.startsWith('/sutradhar')) { a.end('the museum'); return }
      const n = http.request({ host: to.hostname, port: to.port, path: q.url, method: q.method, headers: { ...q.headers, host: to.host, 'x-forwarded-host': q.headers.host } }, (r) => { a.writeHead(r.statusCode!, r.headers); r.pipe(a) })
      q.pipe(n)
    })
    proxies.push(p); at[m] = await listen(p)
  }
  process.env.SUTRADHAR_DOORS = MUSEUMS.map((m) => `${m}=${at[m]}`).join(', ')
})
after(async () => { delete process.env.SUTRADHAR_DOORS; delete process.env.SUTRADHAR_ADDRESS; for (const s of [ours, ...proxies]) { s.closeAllConnections(); s.close() } await db.close() })

/** As a browser at `door` would, with the cookies it has there. */
const from = (door: string, path: string, o: { method?: string; body?: unknown; origin?: string | null; headers?: Record<string, string>; cookie?: string } = {}) =>
  fetch(`${at[door]}/sutradhar/api${path}`, { method: o.method ?? 'GET', headers: { cookie: o.cookie ?? me, ...(o.method && o.origin !== null ? { origin: o.origin ?? at[door] } : {}), ...(o.body === undefined ? {} : { 'content-type': 'application/json' }), ...o.headers }, body: o.body === undefined ? undefined : JSON.stringify(o.body) })
const save = (door: string, o: Parameters<typeof from>[2] = {}) => from(door, '/me', { method: 'PATCH', body: { prefs: { still: true } }, ...o })

test('through each museum’s address, and our own: it reads and writes, and every museum is there', async () => {
  const seen: string[] = []
  for (const d of ['own', ...MUSEUMS]) {
    const r = await from(d, '/me'), list = JSON.stringify((await (await from(d, '/museums')).json()).items.map((x: { id: string }) => x.id))
    assert.equal(r.status, 200); assert.equal(r.headers.get('cache-control'), 'private, no-store'); seen.push(list)
    const w = await save(d); assert.equal(w.status, 200, `${d}: ${await w.text()}`)
  }
  assert.equal(new Set(seen).size, 1, 'the door changes nothing of what somebody may see')
  const o = await (await from('stone', '/auth/options')).json()
  assert.deepEqual(o.doors.map((d: { museum: string }) => d.museum), MUSEUMS)
})

test('rights do not come from the door', async () => {
  await grant(db, 'clay-only@example.org', 'clay', 'editor')
  const c = await signIn(db, 'clay-only@example.org')
  assert.deepEqual([(await from('stone', '/museums/stone', { cookie: c })).status, (await from('stone', '/museums/clay', { cookie: c })).status], [404, 200])
})

test('any other address is refused, whatever it says of itself', async () => {
  assert.equal((await save('evil')).status, 403, 'passed on by a stranger')
  for (const origin of ['https://evil.example', 'null', `${at.stone}.evil.example`, at.stone.replace('localhost', 'sub.localhost'), at.stone.replace('http:', 'https:'), `${at.stone}/`]) assert.equal((await save('stone', { origin })).status, 403, origin)
  // forged: it names a museum, or itself, as the host it was asked by
  for (const h of [new URL(at.stone).host, 'evil.example']) assert.equal((await save('own', { origin: 'https://evil.example', headers: { 'x-forwarded-host': h, forwarded: `host=${h}` } })).status, 403)
  assert.equal((await save('stone', { origin: null, headers: { 'sec-fetch-site': 'cross-site' } })).status, 403)
})

test('a page at one door cannot send to another, or to our own address: each is on the list, but only its own page may ask', async () => {
  for (const [door, from] of [['own', 'stone'], ['clay', 'stone'], ['stone', 'own']]) for (const site of ['same-site', 'cross-site'])
    assert.equal((await save(door, { origin: at[from], headers: { 'sec-fetch-site': site } })).status, 403, `${from} to ${door}, ${site}`)
  for (const door of ['own', 'stone']) assert.equal((await save(door, { headers: { 'sec-fetch-site': 'same-origin' } })).status, 200, 'a real one')
  // what needs no body is what a plain form of another page could send
  assert.equal((await from('own', '/museums/clay/copies', { method: 'POST', origin: at.stone, headers: { 'sec-fetch-site': 'same-site' } })).status, 403)
})

test('the list is read exactly: no pattern, no path, no plain http on the net', () => {
  const was = process.env.SUTRADHAR_DOORS
  process.env.SUTRADHAR_DOORS = 'a=https://a.example.org, b=https://*.example.org, c=http://c.example.org, d=https://d.example.org/path, e=https://x:y@e.example.org, nonsense, f=https://f.example.org/'
  try {
    assert.deepEqual(doors(), [{ museum: 'a', origin: 'https://a.example.org' }, { museum: 'f', origin: 'https://f.example.org' }])
    assert.deepEqual(['https://a.example.org', 'https://b.example.org', 'https://a.example.org.evil.example', 'http://a.example.org'].map((o) => isOurs(o, null)), [true, false, false, false])
  } finally { process.env.SUTRADHAR_DOORS = was }
})

test('the cookie: for this address alone and only under /sutradhar; the museum’s own are neither read nor answered', async () => {
  process.env.SUTRADHAR_DEV_SIGNIN = '1'
  await grant(db, 'cook@example.org', 'clay', 'viewer')
  const r = await from('clay', '/auth/dev', { method: 'POST', body: { email: 'cook@example.org' }, cookie: 'museum_session=SECRET-OF-THE-MUSEUM' })
  delete process.env.SUTRADHAR_DEV_SIGNIN
  const set = r.headers.getSetCookie(), all = `${JSON.stringify([...r.headers])}${await r.text()}`
  assert.equal(r.status, 200, all); assert.equal(set.length, 1)
  assert.match(set[0], /^sutradhar_session=[\w-]+; Path=\/sutradhar; Max-Age=\d+; HttpOnly; SameSite=Lax$/); assert.ok(!all.includes('SECRET'))
  const env = process.env as Record<string, string | undefined>, was = env.NODE_ENV
  env.NODE_ENV = 'production'
  try { const { startSession } = await import('../../src/server/auth/session'), h = new Headers(); await startSession(db, h, (await db.one<{ id: string }>('SELECT id FROM users LIMIT 1'))!.id); assert.match(h.getSetCookie()[0], /; Secure$/) } finally { env.NODE_ENV = was }
})

test('people, keys, publishing, money and what cannot be undone need a sign-in of the last twelve hours; the rest does not', async () => {
  const old = await signIn(db, OWNER), hash = (await import('../../src/server/auth/session')).hashOf(old.split('=')[1])
  await db.run("UPDATE sessions SET created_at = now() - interval '13 hours' WHERE token_hash = $1", [hash])
  for (const [method, path] of [['POST', '/people'], ['PATCH', '/people'], ['DELETE', '/people'], ['PATCH', '/roles'], ['POST', '/connect/x'], ['DELETE', '/connections/x'], ['PUT', '/museums/clay/key'], ['PUT', '/museums/clay/services/anthropic'], ['DELETE', '/museums/clay/services/anthropic'], ['PUT', '/museums/clay/uses/agent'], ['PUT', '/museums/clay/money'], ['PUT', '/services/anthropic'], ['DELETE', '/services/anthropic'], ['PUT', '/services/money'], ['PUT', '/me/services/anthropic'], ['DELETE', '/me/services/anthropic'], ['PUT', '/me/services/money'], ['POST', '/museums/clay/read-keys'], ['POST', '/museums/clay/hooks'],
    ['POST', '/museums/clay/publish'], ['POST', '/museums/clay/batches/1/back'], ['POST', '/museums/clay/bin/x/gone'], ['POST', '/museums'], ['PATCH', '/museums/clay'], ['PUT', '/museums/clay/rules'], ['PUT', '/museums/clay/copies'], ['PUT', '/museums/clay/visitors/keep'], ['POST', '/museums/clay/visitors/person']]) {
    const r = await ask(method, path, old, {})
    assert.deepEqual([r.status, r.body.error], [401, 'sign_in_again'], `${method} ${path}`)
  }
  assert.equal((await ask('POST', '/museums/clay/jobs', old, { request: 'x', own: true })).body.error, 'sign_in_again', 'it costs money'); assert.equal((await ask('POST', '/museums/clay/jobs', old, { request: 'x' })).status, 201)
  assert.equal((await ask('GET', '/people', old)).status, 200); assert.equal((await ask('PATCH', '/me', old, { prefs: { still: false } })).status, 200)
  await db.run("UPDATE sessions SET created_at = now() - interval '11 hours' WHERE token_hash = $1", [hash])
  assert.equal((await ask('DELETE', '/connections/x', old)).status, 404)
})

test('agents come in at our own address only, whichever door the person uses', async () => {
  process.env.SUTRADHAR_ADDRESS = at.own
  assert.equal((await (await from('stone', '/connections')).json()).address, `${at.own}/agent`)
  assert.equal((await (await from('stone', '/auth/options')).json()).address, `${at.own}/sutradhar`)
  const r = await oauth(new Request(`${at.stone}/oauth/x`, { headers: { host: new URL(at.stone).host, 'x-forwarded-host': 'evil.example' } }), 'oauth-protected-resource')
  assert.equal((await r.json()).resource, `${at.own}/agent`)
})
