/** Rules before publishing, safety copies, visitors' data, keys that read, other systems, e-mails. */
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { after, before, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { setMail, type Letter } from '../../src/server/mail'
import { findMuseum } from '../../src/server/museum/registry'
import { setSender } from '../../src/server/museum/outside'
import { setFiles } from '../../src/server/museum/storage'
import { ask, OWNER, signIn } from './world'
import { change, fullWorld, grant, HOME, memoryFiles, photograph, publish } from './museums'

let db: Db, me: string, second: string
const files = memoryFiles(), M = '/museums/clay', cron = () => ask('GET', '/cron', 'Bearer the-word')
before(async () => {
  process.env.CRON_SECRET = 'the-word'; process.env.SUTRADHAR_SEAL = 'a word that is long enough to lock with'
  db = await fullWorld(); me = await signIn(db, OWNER); setFiles(files.of)
  await grant(db, 'second@example.org', 'clay', 'editor'); second = await signIn(db, 'second@example.org')
})
after(async () => { setFiles(undefined); setMail(); setSender(); await db.close() })
const ids = (r: { body: { changes: { id: number }[] } }) => r.body.changes.map((x) => x.id)

test('rules before publishing: chosen by an owner, applied to everybody, for planned ones too', async () => {
  const r = await ask('GET', `${M}/rules`, second)
  assert.deepEqual(r.body.items.map((x: { id: string; can: boolean }) => [x.id, x.can]), [['second', true], ['facts', false], ['read', true], ['described', true], ['licence', false], ['speed', false]], JSON.stringify(r.body))
  assert.equal((await ask('PUT', `${M}/rules`, second, { on: [] })).status, 403, 'an editor cannot lift what binds them')
  for (const at of ['rules/publish', 'copies/plan', 'visitors/keep', 'clock/copies']) assert.equal((await ask('PUT', `${M}/values/${at}`, second, { value: [], base: 'new' })).status, 400, `nor around it, by ${at}`)
  assert.equal((await ask('PUT', `${M}/rules`, me, { on: ['speed'] })).status, 400)
  assert.equal((await ask('PUT', `${M}/rules`, me, { on: ['second', 'described'] })).status, 200)
  const c = ids(await change(me, 'clay', 'artwork', 'a1', 'title', 'Mine')), check = await ask('POST', `${M}/check`, me, { ids: c })
  assert.equal(check.body.ok, false); assert.match(check.body.problems[0].message, /second person/)
  assert.equal((await publish(me, 'clay', c)).status, 422)
  assert.equal((await publish(second, 'clay', c)).status, 200, 'somebody else may')
  const d = ids(await change(me, 'clay', 'artwork', 'a2', 'description', ''))
  const no = await publish(second, 'clay', d)
  assert.equal(no.status, 422); assert.match(no.body.message, /no description/)
  await ask('PUT', `${M}/rules`, me, { on: ['read'] })
  const h = ids(await change(me, 'clay', 'artwork', 'a3', 'i18n.hi.title', 'नया')), un = await publish(me, 'clay', h)
  assert.equal(un.status, 422, JSON.stringify(un.body)); assert.match(un.body.message, /Nobody has read it in: hi/)
  assert.equal((await ask('PUT', `${M}/readings/artwork/a3/hi`, me)).status, 200)
  assert.equal((await publish(me, 'clay', h)).status, 200)
  await ask('PUT', `${M}/rules`, me, { on: [] })
  await ask('DELETE', `${M}/changes/${d[0]}`, me)
})

test('the pace of a room: only counts are kept, nonsense is dropped, and a slower room warns and does not stop', async () => {
  const send = (m: string, b: unknown, extra = {}) => ask('POST', `/v1/museums/${m}/pace`, null, b, extra), n = async () => Number((await db.one<{ n: number }>('SELECT coalesce(sum(n), 0) AS n FROM sd_pace'))!.n)
  const { manifest } = await findMuseum(db, 'clay'), own = manifest!.rooms
  manifest!.rooms = [{ id: 'hall', name: 'The hall' } as never]
  try {
    for (const b of [{ room: 'attic', tier: 'high', ms: 16 }, { room: 'hall', tier: 'best', ms: 16 }, { room: 'hall', tier: 'high', ms: '16' }, { room: 'hall', tier: 'high', ms: -1 }, { room: 'hall', tier: 'high', ms: 1e9 }, { x: 'y'.repeat(5000) }]) assert.equal((await send('clay', b)).status, 204)
    assert.equal((await send('nowhere', { room: 'hall', tier: 'high', ms: 16 })).status, 204); assert.equal(await n(), 0)
    assert.equal((await send('clay', { room: 'hall', tier: 'high', ms: 16 }, { origin: 'https://evil.example', 'sec-fetch-site': 'cross-site' })).status, 403)
    // as a page sends it when it goes away: sendBeacon with a string says text/plain
    for (const type of ['text/plain;charset=UTF-8', 'application/json', 'application/x-www-form-urlencoded']) {
      const r = await send('clay', { room: 'hall', tier: 'low', ms: 33.4 }, { 'content-type': type, origin: 'http://localhost:3400', 'sec-fetch-site': 'same-origin' })
      assert.equal(r.status, 204)
    }
    assert.equal(await n(), 3); await db.run('DELETE FROM sd_pace')
    for (let i = 0; i < 25; i++) assert.equal((await send('clay', { room: 'hall', tier: 'ultra', ms: 24.2, session: 'who', email: 'a@b.c' })).status, 204)
    assert.deepEqual(await db.query('SELECT museum, room, tier, ms, n FROM sd_pace'), [{ museum: 'clay', room: 'hall', tier: 'ultra', ms: 24, n: 25 }])
    const see = async () => (await ask('GET', `${M}/pace`, me)).body.rooms[0]
    assert.deepEqual(await see(), { room: 'hall', name: 'The hall', tier: 'ultra', now: 24, before: null, measured: 25, measuredBefore: 0, slower: false })
    await db.run("INSERT INTO sd_pace (museum, day, room, tier, ms, n) VALUES ('clay', current_date - 15, 'hall', 'ultra', 17, 30), ('clay', current_date - 15, 'hall', 'ultra', 50, 5)")
    assert.deepEqual([(await see()).before, (await see()).slower], [17, true])
    assert.deepEqual((await ask('PUT', `${M}/rules`, me, { on: ['speed'] })).body.items.at(-1), { id: 'speed', name: 'No room became slower', help: 'Compares the last week with the four before it, as visitors’ browsers measured them. It warns and does not stop you.', on: true, can: true })
    const c = ids(await change(me, 'clay', 'artwork', 'a3', 'title', 'Slowly')), check = await ask('POST', `${M}/check`, me, { ids: c })
    assert.deepEqual([check.body.ok, check.body.problems.map((p: { level: string }) => p.level)], [true, ['warn']]); assert.match(check.body.problems[0].message, /The hall.*slower.*24 ms.*17 ms/)
    assert.equal((await publish(me, 'clay', c)).status, 200)
  } finally { manifest!.rooms = own; await ask('PUT', `${M}/rules`, me, { on: [] }); await db.run('DELETE FROM sd_pace') }
})

test('a room that became slower, and many faults at visitors, stand once in the log, and go to who asked to be told of trouble', async () => {
  const { tellTrouble } = await import('../../src/server/museum/pace'), { manifest } = await findMuseum(db, 'clay'), own = manifest!.rooms
  manifest!.rooms = [{ id: 'hall', name: 'The hall' } as never]
  try {
    assert.equal(await tellTrouble(db), 0)
    await db.run("INSERT INTO sd_pace (museum, day, room, tier, ms, n) VALUES ('clay', current_date - 15, 'hall', 'ultra', 17, 30), ('clay', current_date - 1, 'hall', 'ultra', 24, 30)")
    const fault = (n: number, at: number, site = 'clay') => db.run("INSERT INTO client_errors (fingerprint, kind, message, created_at, site) SELECT 'f', 'error', 'SECRET', $2, $3 FROM generate_series(1, $1::int)", [n, at, site])
    await fault(14, Date.now() - 3 * 86400_000); await fault(19, Date.now() - 1000); assert.equal(await tellTrouble(db), 1, 'the room; nineteen faults are few'); await fault(6, Date.now() - 1000)
    assert.equal(await tellTrouble(db), 1); assert.equal(await tellTrouble(db), 0, 'told once')
    const l = await db.query<{ museum: string; action: string; line: string }>("SELECT museum, action, line FROM sd_log WHERE action IN ('slow', 'broken') ORDER BY id")
    assert.deepEqual(l.map((x) => [x.museum, x.action]), [['clay', 'slow'], ['clay', 'broken']]); assert.match(l[0].line, /The hall.*slower.*24 ms.*17 ms/); assert.match(l[1].line, /25 faults in a day, usually about 2\. Most often, 25 times on one visit, the museum’s program stumbled\. What to do: open “Errors”/); assert.ok(!JSON.stringify(l).includes('SECRET'))
  } finally { manifest!.rooms = own; await db.run('DELETE FROM sd_pace'); await db.run('DELETE FROM client_errors') }
})

test('the two notices browsers give by themselves are no faults; of real ones the line names the most frequent, on how many visits, and what to do', async () => {
  const { faultsOf, mostly, tellTrouble } = await import('../../src/server/museum/pace'), now = Date.now(), MIN = 60_000
  const put = (n: number, site: string, message: string, { at = now - 60 * MIN, ua = 'a', kind = 'error', print = message } = {}) => db.run('INSERT INTO client_errors (fingerprint, kind, message, ua, created_at, site) SELECT $5, $6, $1, $2, $3, $4 FROM generate_series(1, $7::int)', [message, ua, at, site, print, kind, n])
  const told = async (site: string) => (await db.query<{ line: string; item: string }>("SELECT line, item FROM sd_log WHERE museum = $1 AND action = 'broken' ORDER BY id", [site]))
  try {
    await db.run("DELETE FROM sd_log WHERE action = 'broken'")
    await put(50, 'stone', 'ResizeObserver loop completed with undelivered notifications.'); await put(50, 'stone', 'ResizeObserver loop limit exceeded'); await put(30, 'stone', 'Uncaught Error: ResizeObserver loop limit exceeded', { at: now - 3 * 24 * 60 * MIN })
    assert.deepEqual(await faultsOf(db, 'stone'), { day: 0, usual: 0 }); assert.equal(await mostly(db, 'stone'), null); assert.equal(await tellTrouble(db), 0)
    // our own test browser walks through the live museums too, and is no visitor
    await put(30, 'metal', 'Could not load /models/x.glb: Failed to fetch', { ua: 'Mozilla/5.0 (Windows NT 10.0) HeadlessChrome/159.0.0.0 Safari/537.36' }); assert.deepEqual(await faultsOf(db, 'metal'), { day: 0, usual: 0 }); assert.equal(await mostly(db, 'metal'), null); assert.equal(await tellTrouble(db), 0)
    // twenty real ones beside them; what only begins like a notice is a fault
    await put(4, 'stone', 'WebGL context lost. SECRET', { kind: 'webgl' }); await put(4, 'stone', 'WebGL context lost. SECRET', { kind: 'webgl', at: now - 50 * MIN }); await put(4, 'stone', 'WebGL context lost. SECRET', { kind: 'webgl', ua: 'b' }); await put(1, 'stone', 'WebGL context lost. SECRET', { kind: 'webgl', at: now - 5 * MIN })
    await put(6, 'stone', 'Cannot read properties of undefined (SECRET)'); assert.equal(await tellTrouble(db), 0, 'nineteen')
    await put(1, 'stone', 'ResizeObserver loop limit exceeded in SECRET'); assert.equal((await faultsOf(db, 'stone')).day, 20); assert.equal(await tellTrouble(db), 1); assert.equal(await tellTrouble(db), 0)
    assert.deepEqual(await told('stone'), [{ item: 'picture', line: 'Something breaks at visitors: 20 faults in a day, usually about 0. Most often, 13 times on about 3 visits, the browser lost its 3D picture. What to do: open “Errors” in the museum’s own studio, then look on which devices it happened, and walk through the museum on one like them' }])
    // the museum keeps fifty of a kind: there may have been more
    await put(50, 'clay', 'Loading chunk 12 failed.'); assert.equal(await tellTrouble(db), 1); assert.match((await told('clay'))[0].line, /: 50 or more faults in a day.* a part of the museum’s program did not arrive\./)
    assert.equal((await db.query("SELECT 1 FROM sd_log WHERE line LIKE '%SECRET%'")).length, 0)
  } finally { await db.run('DELETE FROM client_errors'); await db.run("DELETE FROM sd_log WHERE action = 'broken'") }
})

test('a safety copy: made by hand and by the clock, and going back to it makes drafts, nothing more', async () => {
  const c = await ask('POST', `${M}/copies`, me)
  assert.equal(c.status, 201); assert.ok(c.body.records > 3 && c.body.size > 50)
  const title = async (id: string) => (await ask('GET', `${M}/records/artwork/${id}`, me)).body.published?.title, was = await title('a1')
  await publish(me, 'clay', ids(await change(me, 'clay', 'artwork', 'a1', 'title', 'A mistake')))
  await publish(me, 'clay', ids(await change(me, 'clay', 'artwork', 'a2', '', null, { op: 'delete' })))
  await publish(me, 'clay', ids(await change(me, 'clay', 'artwork', 'a9', '', { title: 'New since', description: 'x' }, { op: 'create', base: 'new~0' })))
  const wait = ids(await change(me, 'clay', 'artwork', 'a3', 'title', 'Waits'))
  assert.equal((await ask('POST', `${M}/copies/${c.body.id}/back`, me)).status, 409, 'not mixed with what waits')
  await ask('DELETE', `${M}/changes/${wait[0]}`, me)
  const b = await ask('POST', `${M}/copies/${c.body.id}/back`, me)
  assert.equal(b.status, 200, JSON.stringify(b.body))
  assert.deepEqual(b.body.changes.map((x: { item: string; id: number; op: string }) => x.op).sort(), ['delete', 'restore', 'restore'])
  assert.equal(await title('a1'), 'A mistake', 'visitors still see what is published')
  const out = await publish(me, 'clay', ids(b))
  assert.equal(out.status, 200, JSON.stringify(out.body))
  assert.deepEqual([await title('a1'), await title('a2'), (await ask('GET', `${M}/records/artwork/a9`, me)).status], [was, 'clay 2', 404])
  assert.equal((await ask('POST', `${M}/copies/${c.body.id}/back`, me)).status, 409, 'nothing differs')
  assert.equal((await ask('GET', `/museums/stone/copies/${c.body.id}`, me)).status, 404)
  // the clock: once a night for each museum, not again at once, and not the same thing twice
  await Promise.all([cron(), cron()])
  assert.deepEqual(await db.query("SELECT museum FROM sd_copies WHERE why = 'clock' GROUP BY museum HAVING count(*) > 1"), [], 'two calls at once make one')
  const n = async () => Number((await db.one<{ n: number }>("SELECT count(*) AS n FROM sd_copies WHERE why = 'clock'"))!.n), first = await n()
  assert.ok(first >= 2); await cron(); assert.equal(await n(), first)
  assert.equal((await ask('PUT', `${M}/copies`, me, { every: 'hour', keep: 7, before: true })).status, 200)
  await publish(me, 'clay', ids(await change(me, 'clay', 'artwork', 'a1', 'title', 'Moved on')))
  assert.notEqual((await ask('GET', `${M}/copies`, me)).body.items[0].why, 'publishing', 'the clock’s copy already holds the same')
  await publish(me, 'clay', ids(await change(me, 'clay', 'artwork', 'a1', 'title', 'Copied before')))
  const l = (await ask('GET', `${M}/copies`, me)).body
  assert.deepEqual([l.plan, l.items[0].why], [{ every: 'hour', keep: 7, before: true }, 'publishing'])
  const text = (await ask('GET', `${M}/copies/${l.items[0].id}`, me)).body
  assert.equal(text.content.find((k: { type: string }) => k.type === 'artwork').items.find((i: { id: string }) => i.id === 'a1').title, 'Moved on', 'as it was before')
})

test('a link to the drafts in a museum’s rooms: signed as docs/MUSEUM-SIDE.md says, for who may read there', async () => {
  assert.deepEqual((await ask('POST', `${M}/preview`, me, {})).body, { token: null, ends: null }, 'not set up')
  process.env.SUTRADHAR_PREVIEW_SECRET = 'the same word in the museum and here'
  try {
    const r = await ask('POST', `${M}/preview`, second, {}), [v, payload, sign, ...more] = r.body.token.split('.'), p = JSON.parse(Buffer.from(payload, 'base64url').toString())
    assert.deepEqual([r.status, v, more.length, p.m, p.e, Object.keys(p)], [200, 'v1', 0, 'clay', HOME.clay, ['m', 'e', 'exp']])
    assert.equal(sign, createHmac('sha256', 'the same word in the museum and here').update(`sutradhar-preview.v1.${payload}`).digest('base64url'))
    const left = p.exp - Date.now() / 1000; assert.ok(left > 3000 && left < 3600, String(left))
    assert.equal((await ask('POST', '/museums/stone/preview', second, {})).status, 404)
    assert.equal((await ask('POST', `${M}/preview`, me, { exhibition: HOME.stone })).status, 404, 'not another museum’s')
  } finally { delete process.env.SUTRADHAR_PREVIEW_SECRET }
})

test('one visitor’s data: given out, and erased in this museum only', async () => {
  const at = new Date().toISOString()
  await db.run("INSERT INTO users (id, email, display_name, password_hash) VALUES ('v1', 'visitor@example.org', 'Vee', '')")
  for (const m of ['clay', 'stone']) {
    await db.run("INSERT INTO comments (id, user_id, body, site) VALUES ($1, 'v1', 'Lovely', $2)", [`c-${m}`, m])
    await db.run("INSERT INTO visitor_prints (id, session_id, user_id, display_name, storage_key, url, width, height, size, site) VALUES ($1, 's', 'v1', 'Vee', 'prints/x.png', '', 1, 1, 1, $2)", [`p-${m}`, m])
    await db.run("INSERT INTO market_enquiries (id, site, ref, purpose, name, email, created_at, updated_at) VALUES ($1, $2, 'R1', 'ask', 'Vee', 'Visitor@example.org', $3, $3)", [`e-${m}`, m, at])
    files.all.set(`${m}/prints/x.png`, Buffer.from('png'))
  }
  assert.equal((await ask('POST', `${M}/visitors/person`, second, { email: 'visitor@example.org' })).status, 403)
  const x = await ask('POST', `${M}/visitors/person`, me, { email: 'Visitor@example.org' })
  assert.deepEqual([x.body.comments.length, x.body.prints.length, x.body.enquiries.length, x.body.erased], [1, 1, 1, false], JSON.stringify(x.body))
  const was = await photograph(db), y = await ask('POST', `${M}/visitors/person`, me, { email: 'visitor@example.org', erase: true }), now = await photograph(db)
  assert.equal(y.body.erased, true); assert.deepEqual(now.stone, was.stone); assert.ok(files.all.has('stone/prints/x.png')); assert.ok(!files.all.has('clay/prints/x.png'))
  assert.equal((await ask('POST', `${M}/visitors/person`, me, { email: 'visitor@example.org' })).body.comments.length, 0)
  assert.ok(!JSON.stringify((await ask('GET', '/log?museum=clay', me)).body).includes('visitor@example.org'), 'the log does not name them')
})

test('figures and comments are kept as long as an owner says; without a word nothing goes', async () => {
  const old = Date.now() - 100 * 86400_000, n = async (t: string, m: string) => Number((await db.one<{ n: number }>(`SELECT count(*) AS n FROM ${t} WHERE site = $1`, [m]))!.n)
  for (const m of ['clay', 'stone']) {
    await db.run("INSERT INTO analytics_events (session_id, t, type, received_at, site, exhibition_id) VALUES ('s', $1, 'session_start', $1, $2, $3)", [old, m, HOME[m]])
    await db.run("INSERT INTO comments (id, user_id, body, created_at, site) VALUES ($1, 'v1', 'Old', $2, $3)", [`old-${m}`, new Date(old).toISOString(), m])
  }
  const before = [await n('analytics_events', 'clay'), await n('comments', 'clay')]
  await cron(); assert.deepEqual([await n('analytics_events', 'clay'), await n('comments', 'clay')], before)
  assert.equal((await ask('PUT', `${M}/visitors/keep`, me, { figures: 3 })).status, 400)
  await ask('PUT', `${M}/visitors/keep`, me, { figures: 90, comments: 90 })
  await cron()
  assert.deepEqual([await n('analytics_events', 'clay'), await n('comments', 'clay')], [before[0] - 1, before[1] - 1])
  assert.equal(await n('analytics_events', 'stone'), 1)
})

test('a key reads what is published in its own museum, and nothing else', async () => {
  const k = await ask('POST', `${M}/read-keys`, me, { name: 'The app' })
  assert.equal(k.status, 201)
  const as = `Bearer ${k.body.secret}`, r = await ask('GET', '/v1/museums/clay/records?type=artwork', as)
  assert.equal(r.status, 200, JSON.stringify(r.body)); assert.ok(r.body.items.length >= 3)
  await change(me, 'clay', 'artwork', 'a1', 'title', 'Only a draft')
  assert.ok(!JSON.stringify((await ask('GET', '/v1/museums/clay/records?type=artwork', as)).body).includes('Only a draft'))
  assert.deepEqual([(await ask('GET', '/v1/museums/stone/records?type=sculpture', as)).status, (await ask('GET', '/v1/museums/clay/records?type=artwork')).status, (await ask('GET', '/me', as)).status, (await ask('GET', `${M}/comments`, as)).status], [401, 401, 401, 401])
  assert.ok(!JSON.stringify((await ask('GET', `${M}/read-keys`, me)).body).includes(k.body.secret))
  // what the studio of a museum with releases has not published stays inside
  const s = await ask('POST', '/museums/stone/read-keys', me, { name: 'x' }), live = await ask('GET', '/v1/museums/stone/records?type=sculpture', `Bearer ${s.body.secret}`)
  assert.equal(live.status, 200, JSON.stringify(live.body))
  await ask('DELETE', `${M}/read-keys/${k.body.key.id}`, me)
  assert.equal((await ask('GET', '/v1/museums/clay/records?type=artwork', as)).status, 401)
})

test('another system is told, signed, in order, and again when it did not answer; never inside our own network', async () => {
  for (const url of ['http://example.org/x', 'https://127.0.0.1/x', 'https://[::1]/x', 'https://localhost/x', 'https://a:b@example.org/', 'https://example.org:8443/']) assert.equal((await ask('POST', `${M}/hooks`, me, { url, events: ['published'] })).status, 400, url)
  const h = await ask('POST', `${M}/hooks`, me, { url: 'https://example.org/hear', events: ['published', 'comment'] })
  assert.equal(h.status, 201, JSON.stringify(h.body))
  const heard: { body: string; headers: Record<string, string> }[] = []
  let says = 500
  setSender(async (_url, body, headers) => { heard.push({ body, headers }); return says })
  const later = new Date(Date.now() - 6000).toISOString().replace('Z', '456Z') // as `default now()` writes it
  await db.run("UPDATE sd_hooks SET upto = '2026-12-01T00:00:00Z'"); await db.run("DELETE FROM comments"); await db.run("DELETE FROM sd_batches")
  await db.run("INSERT INTO comments (id, user_id, body, created_at, site) VALUES ('told', 'v1', 'Secret words', $1, 'clay'), ('other', 'v1', 'x', $1, 'stone')", [later])
  await cron(); assert.equal(heard.length, 1)
  assert.deepEqual([(await ask('GET', `${M}/hooks`, me)).body.items[0].lastSaid], ['500'])
  says = 200; await cron(); await cron()
  assert.equal(heard.length, 2, 'again once, and then no more')
  const e = JSON.parse(heard[1].body)
  assert.deepEqual([e.museum, e.event, e.id], ['clay', 'comment', 'told']); assert.ok(!heard[1].body.includes('Secret'))
  assert.equal(heard[1].headers['x-sutradhar-signature'], createHmac('sha256', h.body.secret).update(`${heard[1].headers['x-sutradhar-time']}.${heard[1].body}`).digest('hex'))
  await ask('DELETE', `${M}/hooks/${h.body.hook.id}`, me)
  // the real one refuses a name that leads inside
  setSender(); const { tellOthers } = await import('../../src/server/museum/outside'), { seal } = await import('../../src/server/auth/seal')
  await db.run("INSERT INTO sd_hooks (id, museum, url, events, sealed, by_email, at, upto) VALUES ('in', 'clay', 'https://localhost/x', '[\"comment\"]', $1, 'x', now(), '2026-12-01T00:00:00Z')", [seal('clay', 's')])
  await tellOthers(db)
  assert.equal((await db.one<{ last_status: string }>("SELECT last_status FROM sd_hooks WHERE id = 'in'"))!.last_status, 'EINSIDE')
  await db.run('DELETE FROM sd_hooks')
})

test('e-mails: what each has chosen, of museums they may see, once an hour, without visitors’ words', async () => {
  const sent: Letter[] = []
  setMail(async (l) => { sent.push(l) })
  await cron(); assert.equal(sent.length, 0, 'nothing old is told')
  await ask('PATCH', '/me', second, { prefs: { emails: { published: true, visitor: false } } })
  await db.run("UPDATE sd_mailed SET upto = now() - interval '2 hours'")
  await db.run("DELETE FROM sd_log")
  const past = new Date(Date.now() - 6000).toISOString()
  await db.run("INSERT INTO sd_log (at, museum, by_id, by_email, action, line) SELECT $1, m, u.id, u.email, 'publish', 'Published 1 record in ' || m FROM users u, (VALUES ('clay'), ('stone')) v(m) WHERE u.email = $2", [past, OWNER])
  await db.run("INSERT INTO comments (id, user_id, body, created_at, site) VALUES ('mail', 'v1', 'Secret words', $1, 'clay')", [past])
  await Promise.all([cron(), cron()])
  assert.equal(sent.filter((l) => l.to === OWNER).length, 1, 'two calls at once send one')
  const s = sent.find((l) => l.to === 'second@example.org')!, o = sent.find((l) => l.to === OWNER)!
  assert.match(s.text, /Published 1 record in clay/); assert.ok(!/stone|comment/.test(s.text), s.text)
  assert.match(o.text, /1 new comment/); assert.ok(!/Published|Secret/.test(o.text), o.text)
  assert.match(o.html!, /<h2[^>]*>[^<]+<\/h2>\s*<ul/); assert.match(o.html!, /<li[^>]*>1 new comment<\/li>/); assert.ok(!/Secret/.test(o.html!))
  assert.ok(!sent.some((l) => l.to === 'visitor@example.org'))
  const n = sent.length; await cron(); assert.equal(sent.length, n, 'not again within the hour')
})

test('the kind of content somebody last used in a museum is kept for them alone, beside what they chose before', async () => {
  const save = (kinds: unknown, who = second) => ask('PATCH', '/me', who, { prefs: { kinds } }), of = async (who: string) => (await ask('GET', '/me', who)).body.prefs
  const was = await of(second); assert.deepEqual(was.kinds, {})
  assert.equal((await save({ clay: 'objects' })).status, 200); assert.equal((await save({ stone: 'sculptures' })).status, 200); assert.equal((await save({ clay: 'artworks' })).status, 200)
  assert.deepEqual(await of(second), { ...was, kinds: { clay: 'artworks', stone: 'sculptures' } }); assert.deepEqual((await of(me)).kinds, {})
  for (const x of [null, [], 'objects', { clay: 3 }, { clay: 'a b' }, { '__proto__ ': 'x' }, { clay: 'x'.repeat(200) }]) assert.equal((await save(x)).status, 400, JSON.stringify(x))
})
