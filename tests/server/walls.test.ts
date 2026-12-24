/** The four real museums in one database: every address that writes, used on each, moves no row of another. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { ROUTES } from '../../src/server/api/routes'
import { setFiles } from '../../src/server/museum/storage'
import { ask, OWNER, signIn, type Answer } from './world'
import { base, change, HOMES, memoryFiles, ownContent, photograph, publish, REAL, realWorld, versionOf } from './museums'

let db: Db, me: string
const files = memoryFiles(), used = new Map<string, Set<string>>()
before(async () => { db = await realWorld(); me = await signIn(db, OWNER); setFiles(files.of); process.env.CRON_SECRET = 'the-word' })
after(async () => { setFiles(undefined); await db.close() })

/** Asks as the owner, with the museum in the address's place, and compares every row of everybody else. */
function wall(m: string) {
  return async (method: string, route: string, params: Record<string, string> = {}, body?: unknown, o: { status?: number; as?: string; query?: string } = {}): Promise<Answer> => {
    const path = route.replace(/:(\w+)/g, (_, k: string) => encodeURIComponent(k === 'm' ? m : params[k])) + (o.query ? `?${o.query}` : '')
    const was = await photograph(db), v = await versionOf(db), r = await ask(method, path, o.as ?? me, body), now = await photograph(db)
    assert.equal(r.status, o.status ?? (r.status === 201 ? 201 : 200), `${method} ${path}: ${JSON.stringify(r.body).slice(0, 600)}`)
    for (const k of new Set([...Object.keys(was), ...Object.keys(now)])) if (k !== m) assert.deepEqual(now[k], was[k], `rows of ${k} after ${method} ${path}`)
    if (r.status >= 400) { assert.deepEqual(now[m], was[m], 'a refusal writes nothing'); assert.equal(await versionOf(db), v) }
    else { const key = `${method} ${route.split('?')[0]}`; used.set(key, (used.get(key) ?? new Set()).add(m)) }
    return r
  }
}
const ids = (r: Answer) => r.body.changes.map((x: { id: number }) => x.id)
const WORK: Record<string, string> = { clay: 'objects', 'hand-block': 'artworks', stone: 'sculptures' }

for (const m of REAL) test(`${m}: files, points, walks, tasks, jobs, values, marks, visitors, people`, async () => {
  const go = wall(m)
  // files
  const t = await go('POST', '/museums/:m/files', {}, { name: 'A Fine Pot.JPG', size: 5 })
  assert.match(t.body.key, /^artworks\/a-fine-pot-[0-9a-f]{8}\.jpg$/)
  await go('POST', '/museums/:m/files/done', {}, { key: t.body.key, name: 'A Fine Pot.JPG' }, { status: 400 })
  files.all.set(`${m}/${t.body.key}`, Buffer.from('bytes'))
  const f = await go('POST', '/museums/:m/files/done', {}, { key: t.body.key, name: 'A Fine Pot.JPG' })
  await go('PATCH', '/museums/:m/files/:id', { id: f.body.id }, { licence: 'CC0', focus: [0.5, 0.2] })
  const seen = await ask('GET', `/museums/${m}/files/${f.body.id}`, me)
  assert.deepEqual([seen.body.note.licence, seen.body.uses, seen.body.shown], ['CC0', [], false])
  assert.equal((await ask('GET', `/museums/${m}/files?q=fine&kind=image`, me)).body.total, 1)
  await go('DELETE', '/museums/:m/files/:id', { id: f.body.id })
  assert.equal(files.all.has(`${m}/${t.body.key}`), false)
  // walk and review
  const room = (await ask('GET', `/museums/${m}/manifest`, me)).body.rooms[0].id
  const p = await go('POST', '/museums/:m/points', {}, { room, kind: 'light', words: 'Too dark here', picture: 'data:image/png;base64,AAAA', place: { x: 1 } })
  await go('PATCH', '/museums/:m/points/:id', { id: p.body.id }, { state: 'done' })
  assert.equal((await ask('GET', `/museums/${m}/points/${p.body.id}`, me)).body.picture, 'data:image/png;base64,AAAA', 'a change of state keeps the picture')
  await go('POST', '/museums/:m/walks', {}, { room, verdict: 'right' })
  const k = await go('POST', '/museums/:m/tasks', {}, { title: 'Mend the lamp', due: '2027-01-05', link: { kind: 'point', id: p.body.id } })
  assert.equal(k.body.due, '2027-01-05')
  await go('PATCH', '/museums/:m/tasks/:id', { id: k.body.id }, { column: 'done' })
  await go('DELETE', '/museums/:m/tasks/:id', { id: k.body.id })
  const j = await go('POST', '/museums/:m/jobs', {}, { request: 'Look at the lamps', points: [p.body.id] })
  await go('PATCH', '/museums/:m/jobs/:id', { id: j.body.id }, { state: 'stopped' })
  // values and the card
  await go('PUT', '/museums/:m/values/:scope/:key', { scope: `room:${room}`, key: 'light' }, { value: { warm: 1 }, base: 'new' })
  await go('PUT', '/museums/:m/values/:scope/:key', { scope: `room:${room}`, key: 'light' }, { value: { warm: 2 }, base: 'new' }, { status: 409 })
  await go('PATCH', '/museums/:m', {}, { address: 'https://museum.example.org' })
  // visitors
  await go('PATCH', '/museums/:m/comments/:id', { id: `comment-${m}-1` }, { hidden: true })
  await go('DELETE', '/museums/:m/comments/:id', { id: `comment-${m}-2` })
  assert.deepEqual((await ask('GET', `/museums/${m}/comments`, me)).body.items.map((x: { hidden: boolean; untrusted: boolean }) => [x.hidden, x.untrusted]), [[true, true]])
  for (const n of [1, 2]) files.all.set(`${m}/prints-pending/${n}.png`, Buffer.from('png'))
  const pr = await go('PATCH', '/museums/:m/prints/:id', { id: `print-${m}-1` }, { status: 'approved' })
  assert.match(pr.body.url, new RegExp(`^https://files.example.org/${m}/prints/`)); assert.ok(!files.all.has(`${m}/prints-pending/1.png`))
  await go('DELETE', '/museums/:m/prints/:id', { id: `print-${m}-2` })
  assert.ok(!files.all.has(`${m}/prints-pending/2.png`))
  await go('PATCH', '/museums/:m/enquiries/:id', { id: `enquiry-${m}-1` }, { state: 'answered', note: 'Wrote back' })
  await go('DELETE', '/museums/:m/enquiries/:id', { id: `enquiry-${m}-2` })
  const fig = (await ask('GET', `/museums/${m}/figures?days=7`, me)).body
  assert.deepEqual([fig.visits, fig.usualStay, fig.rooms[0].stay, fig.works[0].opened, fig.works[0].looked], [1, 90, 60, 1, 20])
  // people
  for (const method of ['POST', 'PATCH']) await go(method, '/people', {}, { pattern: 'new@example.org', museum: m, role: method === 'POST' ? 'viewer' : 'curator' })
  await go('DELETE', '/people', {}, undefined, { query: `pattern=new@example.org&museum=${m}` })
  // the other museum's things do not exist here
  const other = REAL.find((x) => x !== m)!
  await go('PATCH', '/museums/:m/comments/:id', { id: `comment-${other}-1` }, { hidden: false }, { status: 404 })
  await go('PATCH', '/museums/:m/enquiries/:id', { id: `enquiry-${other}-1` }, { state: 'closed' }, { status: 404 })
  await go('DELETE', '/museums/:m/prints/:id', { id: `print-${other}-1` }, undefined, { status: 404 })
  assert.ok((await ask('GET', `/log?museum=${m}`, me)).body.items.every((x: { museum: string }) => x.museum === m))
})

for (const m of ['clay', 'hand-block', 'stone']) test(`${m}: its own records through its own checks: edit, publish, restore, trash, put back, plan`, async () => {
  const go = wall(m), type = WORK[m], own = ownContent(m), rec = own[type][0], title = String(rec.title), last = own[type].at(-1)!
  const send = async (path: string, value: unknown, more: object = {}) => go('POST', '/museums/:m/changes', {}, { edits: [{ type, id: rec.id, path, value, base: await base(me, m, type, rec.id), ...more }] })
  const out = async (list: number[], more: object = {}) => go('POST', '/museums/:m/publish', {}, { ids: list, digest: (await ask('POST', `/museums/${m}/check`, me, { ids: list })).body.digest, ...more })
  const stored = async (id: string) => (await ask('GET', `/museums/${m}/records/${type}/${encodeURIComponent(id)}`, me)).body.published

  const first = await out(ids(await send('title', 'Another title')))
  assert.equal((await stored(rec.id)).title, 'Another title')
  const { title: _t, ...rest } = await stored(rec.id), { title: _u, ...was } = rec
  for (const k of Object.keys(was)) assert.deepEqual(rest[k], was[k], `${k} is as it was`)
  await out(ids(await send('title', 'A third title')))
  const h = (await ask('GET', `/museums/${m}/history?type=${type}&id=${rec.id}`, me)).body.items
  await out(ids(await send('', h[1].rev, { op: 'restore' })))
  assert.equal((await stored(rec.id)).title, 'Another title')
  // trash and back out of it
  const gone = await go('POST', '/museums/:m/changes', {}, { edits: [{ type, id: last.id, op: 'delete', base: await base(me, m, type, last.id) }] })
  await out(ids(gone))
  const t = (await ask('GET', `/museums/${m}/trash`, me)).body.items.find((x: { id: string }) => x.id === last.id)
  const back = await go('POST', '/museums/:m/changes', {}, { edits: [{ type, id: last.id, op: 'restore', value: t.rev, base: 'new~0' }] })
  await out(ids(back))
  assert.equal((await stored(last.id)).title, last.title)
  // put back what was before everything
  const zero = await go('POST', '/museums/:m/batches/:n/back', { n: String(first.body.number - 1) })
  assert.equal(zero.body.state, 'published'); assert.equal((await stored(rec.id)).title, title)
  // proposals
  const q = await go('POST', '/museums/:m/changes', {}, { proposal: true, edits: [{ type, id: rec.id, path: 'title', value: 'Proposed', base: await base(me, m, type, rec.id) }] })
  const taken = await go('POST', '/museums/:m/changes/decide', {}, { ids: ids(q), take: true })
  // planned, called off, planned again; the scheduler comes twice at once
  const soon = { at: new Date(Date.now() + 3600_000).toISOString() }, plan = await out(ids(taken), soon)
  await go('DELETE', '/museums/:m/batches/:n', { n: String(plan.body.number) })
  await out(ids(taken), soon)
  await db.run("UPDATE sd_batches SET planned_for = '2026-01-01T00:00:00Z' WHERE museum = $1 AND state = 'planned'", [m])
  const v = await versionOf(db), before = await photograph(db)
  const twice = await Promise.all([ask('GET', '/cron', 'Bearer the-word'), ask('GET', '/cron', 'Bearer the-word')])
  assert.deepEqual(twice.flatMap((x) => x.body.items).map((x: { state: string }) => x.state), ['published'], 'once, not twice')
  assert.equal(await versionOf(db), v + 1)
  const now = await photograph(db)
  for (const k of Object.keys(now)) if (k !== m) assert.deepEqual(now[k], before[k])
  used.set('GET /cron', (used.get('GET /cron') ?? new Set()).add(m))
  assert.equal((await stored(rec.id)).title, 'Proposed')
  // a change taken back; a mark on a text
  const w = await send('title', 'Never mind')
  await go('DELETE', '/museums/:m/changes/:id', { id: String(ids(w)[0]) })
  if (m !== 'stone') {
    const p = { type, id: rec.id, lang: 'hi' }
    await go('PUT', '/museums/:m/readings/:type/:id/:lang', p)
    assert.deepEqual((await ask('GET', `/museums/${m}/readings`, me)).body.counts, { hi: 1 })
    await send('title', 'The English changes')
    assert.equal((await ask('GET', `/museums/${m}/readings?type=${type}&id=${rec.id}`, me)).body.items[0].holds, false, 'the mark falls away')
    await go('DELETE', '/museums/:m/readings/:type/:id/:lang', p)
  }
})

test('every kind of record of every museum goes through: what its build brings is accepted and written back as it is', async () => {
  for (const m of ['clay', 'hand-block', 'stone']) {
    const go = wall(m), man = (await ask('GET', `/museums/${m}/manifest`, me)).body, made: string[] = []
    for (const t of man.types) {
      const r = (await ask('GET', `/museums/${m}/records?type=${t.id}&limit=1`, me)).body.items[0], f = t.fields.find((x: { path: string; control: string; readOnly?: boolean }) => ['title', 'name', 'body', 'intro', 'subtitle'].includes(x.path) && !x.readOnly)
      if (!r || !f) { made.push(`${t.id}: nothing to change`); continue }
      const c = await go('POST', '/museums/:m/changes', {}, { edits: [{ type: t.id, id: r.id, path: f.path, value: 'New words', base: r.base }] }), before = r.item
      const out = await publish(me, m, ids(c)); assert.equal(out.status, 200, `${m} ${t.id}: ${JSON.stringify(out.body)}`)
      const now = (await ask('GET', `/museums/${m}/records/${t.id}/${encodeURIComponent(r.id)}`, me)).body.published
      assert.equal(now[f.path], 'New words')
      for (const k of Object.keys(before)) if (k !== f.path) assert.deepEqual(now[k], before[k], `${m} ${t.id}.${k}`)
      made.push(t.id)
    }
    console.log(m, made.join(', '))
  }
})

test('stone: a listing is made, published and taken away; a museum without its checks takes no content', async () => {
  const c = await change(me, 'stone', 'listings', 'a-bowl', '', { title: 'A bowl', description: 'Turned from one block.', piece: ownContent('stone').sculptures[0].id }, { op: 'create', base: 'new~0' })
  assert.equal(c.status, 200, JSON.stringify(c.body))
  assert.equal((await publish(me, 'stone', ids(c))).status, 200)
  const live = await db.one<{ live: { title: string } }>("SELECT live FROM market_listings WHERE site = 'stone' AND id = 'a-bowl' AND archived = 0")
  assert.equal(live!.live.title, 'A bowl')
  assert.equal((await publish(me, 'stone', ids(await change(me, 'stone', 'listings', 'a-bowl', '', null, { op: 'delete' })))).status, 200)
  assert.equal((await db.one<{ archived: number }>("SELECT archived FROM market_listings WHERE site = 'stone' AND id = 'a-bowl'"))!.archived, 1)
  const m = await ask('POST', '/museums/metal/changes', me, { edits: [{ type: 'objects', id: 'x', path: 'title', value: 'x', base: 'new~0' }] })
  assert.ok(m.status >= 400)
  assert.equal((await db.one<{ n: number }>("SELECT count(*) AS n FROM content_items WHERE exhibition_id = $1", [HOMES.metal]))!.n, 0)
})

test('nothing that writes has been left out', () => {
  const content = /changes|publish|batches|readings|cron/, own = /^\/(auth|me|roles|connect|connections|museums$)/ // of nobody's museum, or of a new one: ground, people, agents, new
  for (const r of ROUTES) if (r.writes && !own.test(r.path)) {
    const k = `${r.method} ${r.path}`, want = r.path.includes('readings') ? ['clay', 'hand-block'] : content.test(r.path) ? ['clay', 'hand-block', 'stone'] : [...REAL]
    assert.deepEqual([...(used.get(k) ?? [])].sort(), [...want].sort(), k)
  }
})
