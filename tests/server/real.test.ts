/** The database for work on this computer, filled with what the museums' own builds bring. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { Manifest } from '../../src/shared/manifest'
import type { Db } from '../../src/server/db'
import { openTest } from './base'
import { migrate } from '../../src/server/db/migrate'
import { setDb } from '../../src/server/db'
import { prepareLocal } from '../../src/server/dev/prepare'
import { ask, OWNER, signIn } from './world'
import { serve, today, token } from './connector'
import { base, change, ownContent, photograph, publish, settled } from './museums'

let db: Db, me: string
before(async () => {
  process.env.SUTRADHAR_LOCAL_CONTENT = 'real'
  db = await openTest(); await prepareLocal(db); await migrate(db); setDb(db); me = await signIn(db, OWNER)
})
after(async () => { delete process.env.SUTRADHAR_LOCAL_CONTENT; await db.close() })

for (const m of ['clay', 'hand-block', 'stone', 'metal']) test(`${m}: every record is there as its build brings it, and its own checks refuse none`, async () => {
  const own = ownContent(m), man = (await ask('GET', `/museums/${m}/manifest`, me)).body
  for (const t of man.types) {
    const have = new Map<string, Record<string, unknown>>()
    for (let cursor = ''; ;) {
      const r = await ask('GET', `/museums/${m}/records?type=${t.id}&limit=100${cursor && `&cursor=${encodeURIComponent(cursor)}`}`, me)
      assert.equal(r.status, 200, JSON.stringify(r.body).slice(0, 300))
      for (const x of r.body.items) have.set(x.id, x.item)
      if (!(cursor = r.body.cursor ?? r.body.next ?? '')) break
    }
    for (const r of own[t.id] ?? []) for (const [k, v] of Object.entries(r)) if (t.fields.some((f: { path: string }) => f.path === k)) assert.deepEqual(have.get(r.id)?.[k], v, `${m} ${t.id} ${r.id}.${k}`)
    if (t.many) assert.equal(have.size, own[t.id]?.length ?? 0, t.id)
  }
  let c = await ask('POST', `/museums/${m}/check`, me, {})
  for (let i = 0; !c.body.whole && i < 600; i++) { await new Promise((ok) => setTimeout(ok, 500)); c = await ask('POST', `/museums/${m}/check`, me, {}) }
  assert.equal(c.status, 200); assert.deepEqual(c.body.problems.filter((p: { level: string }) => p.level === 'block'), [])
})

// what a build brings has no history of its own in the museum's tables
for (const [m, type, n, path] of [['hand-block', 'artworks', 1, 'title'], ['clay', 'introduction', 0, 'title'], ['clay', 'makers', 0, 'name'], ['stone', 'sculptures', 1, 'title'], ['metal', 'sculptures', 1, 'title']] as const) test(`${m}, ${type}: the first change can be put back, by the version and by the publication`, async () => {
  const id = ownContent(m)[type][n].id, was = String(ownContent(m)[type][n][path]), ids = (r: { body: { changes: { id: number }[] } }) => r.body.changes.map((x) => x.id)
  const now = async () => (await ask('GET', `/museums/${m}/records/${type}/${id}`, me)).body.published
  const versions = async () => (await ask('GET', `/museums/${m}/history?type=${type}&id=${id}`, me)).body.items
  const before = await now(); assert.equal(before[path], was)
  assert.deepEqual(await versions(), [])
  const p = await publish(me, m, ids(await change(me, m, type, id, path, 'Changed once'))); assert.equal(p.status, 200, JSON.stringify(p.body))
  const h = await versions()
  assert.deepEqual(h.map((v: { op: string; item: Record<string, unknown> }) => [v.op === 'before', v.item[path]]), [[false, 'Changed once'], [true, was]])
  assert.deepEqual(h[0].changed.map((x: { path: string; before: string }) => [x.path, x.before]), [[path, was]])
  const r = await ask('POST', `/museums/${m}/changes`, me, { edits: [{ type, id, path: '', op: 'restore', value: h[1].rev, base: await base(me, m, type, id) }] })
  assert.equal(r.status, 200, JSON.stringify(r.body))
  assert.equal((await publish(me, m, ids(r))).status, 200)
  assert.deepEqual(await now(), before)
  assert.equal((await versions()).length, 3, 'the oldest stays the oldest, once')
  // and the whole publication
  const q = await publish(me, m, ids(await change(me, m, type, id, path, 'Changed again')))
  const back = await settled(me, m, await ask('POST', `/museums/${m}/batches/${q.body.number - 1}/back`, me)); assert.equal(back.status, 200, JSON.stringify(back.body))
  assert.deepEqual(await now(), before)
})

test('each museum has its picture, and a second start changes nothing', async () => {
  const l = (await ask('GET', '/museums', me)).body.items as { id: string; picture: string }[]
  for (const m of ['clay', 'hand-block', 'stone', 'metal']) assert.equal(l.find((x) => x.id === m)!.picture, `/sutradhar/museums/${m}.jpg`)
  const was = await photograph(db); await prepareLocal(db); assert.deepEqual(await photograph(db), was)
})

/** Edits in one request, and what the museum's whole check says of them together. The drafts go away again unless they are published. */
async function tryOut(m: string, edits: { type: string; id: string; path: string; value: unknown }[]) {
  const e = []
  for (const x of edits) e.push({ ...x, base: await base(me, m, x.type, x.id) })
  const c = await ask('POST', `/museums/${m}/changes`, me, { edits: e })
  if (c.status !== 200) return { ok: false, said: c.body.message as string, ids: [] as number[] }
  const list = c.body.changes.map((x: { id: number }) => x.id) as number[]
  let k = await ask('POST', `/museums/${m}/check`, me, { ids: list })
  for (let i = 0; !k.body.whole && i < 600; i++) { await new Promise((ok) => setTimeout(ok, 500)); k = await ask('POST', `/museums/${m}/check`, me, { ids: list }) }
  return { ok: k.body.ok as boolean, said: k.body.problems.filter((p: { level: string }) => p.level === 'block').map((p: { message: string }) => p.message).join(' | '), ids: list }
}
const drop = async (m: string, ids: number[]) => { for (const id of ids) await ask('DELETE', `/museums/${m}/changes/${id}`, me) }

test('stone: two works change places in one request, a work is turned; two on one stand are refused', async () => {
  const at = async (id: string) => (await ask('GET', `/museums/stone/records/sculptures/${id}`, me)).body.published, a = await at('radha-krishna'), b = await at('krishna'), put = (id: string, slot: string) => ({ type: 'sculptures', id, path: 'slot', value: slot })
  const both = await tryOut('stone', [put('krishna', a.slot)]); assert.equal(both.ok, false); assert.ok(both.said, 'and it says why'); await drop('stone', both.ids)
  const nowhere = await tryOut('stone', [put('krishna', 'no-such-stand')]); assert.equal(nowhere.ok, false); await drop('stone', nowhere.ids)
  const swap = await tryOut('stone', [put('krishna', a.slot), put('radha-krishna', b.slot), { type: 'sculptures', id: 'krishna', path: 'turn', value: 15 }])
  assert.equal(swap.ok, true, swap.said)
  const out = await publish(me, 'stone', swap.ids); assert.equal(out.status, 200, JSON.stringify(out.body))
  assert.deepEqual([(await at('krishna')).slot, (await at('radha-krishna')).slot, (await at('krishna')).turn], [a.slot, b.slot, 15])
})

for (const [m, id] of [['clay', 'forecourt-planter-1'], ['hand-block', '']] as const) test(`${m}: an object is moved and turned; not out of its room, into a wall or into a door`, async () => {
  type O = { id: string; position: [number, number, number]; zone: string; footprint?: [number, number]; height?: number }
  const man = (await ask('GET', `/museums/${m}/manifest`, me)).body as Manifest, list = ownContent(m).objects as unknown as O[]
  // one on the floor in the middle of a room with a door
  const o = list.find((x) => (id ? x.id === id : x.position[1] === 0 && (x.height ?? 1) > 0.1 && (x.footprint?.[0] ?? 0) > 0.3 && man.doors.some((d) => d.between.includes(x.zone))))!, room = man.rooms.find((r) => r.id === o.zone)!, door = man.doors.find((d) => d.between.includes(o.zone))!
  const at = (path: string, value: unknown) => ({ type: 'objects', id: o.id, path, value }), [x, y, z] = o.position
  const wall = room.outline[0][0], refused = async (to: number[], words: RegExp) => { const r = await tryOut(m, [at('position', to)]); assert.equal(r.ok, false, `${o.id} to ${to}`); assert.match(r.said, words); assert.equal((await publish(me, m, r.ids)).status, 422); await drop(m, r.ids) }
  await refused([x + 500, y, z], /outside its room/)
  await refused([wall[0], y, wall[1]], /in a wall|outside its room/)
  await refused([door.at[0], y, door.at[1]], /in the way between|in a wall|outside its room/)
  const small = await tryOut(m, [at('position', [x + 0.05, y, z]), at('rotationDeg', 35)])
  assert.equal(small.ok, true, small.said); assert.equal((await publish(me, m, small.ids)).status, 200)
  assert.deepEqual((await ask('GET', `/museums/${m}/records/objects/${o.id}`, me)).body.published.position, [x + 0.05, y, z])
})

test('two invented visitors come only when asked for, and one who was erased stays away', async () => {
  const n = async () => (await db.query<{ email: string }>("SELECT email FROM users WHERE id LIKE 'invented-%' ORDER BY id")).map((r) => r.email), env = process.env as Record<string, string | undefined>
  await prepareLocal(db); assert.deepEqual(await n(), [])
  env.SUTRADHAR_LOCAL_VISITOR = '1'
  try {
    env.NODE_ENV = 'production'; await prepareLocal(db); assert.deepEqual(await n(), [], 'never in production'); env.NODE_ENV = 'test'
    await prepareLocal(db); assert.deepEqual(await n(), ['visitor@example.org', 'second.visitor@example.org'])
    const count = async (t: string) => Number((await db.one<{ n: number }>(`SELECT count(*) AS n FROM ${t} WHERE site = 'hand-block' AND id LIKE 'invented-%'`))!.n)
    assert.deepEqual([await count('comments'), await count('market_enquiries')], [3, 1])
    const r = await ask('POST', '/museums/hand-block/visitors/person', me, { email: 'visitor@example.org', erase: true }); assert.equal(r.status, 200, JSON.stringify(r.body))
    assert.deepEqual([await count('comments'), await count('market_enquiries')], [1, 0]); await prepareLocal(db); assert.equal(await count('comments'), 1)
  } finally { env.NODE_ENV = 'test'; delete env.SUTRADHAR_LOCAL_VISITOR }
})

test('metal: opening hour, film and a setting go out together with all its works as they are built, and come back', async () => {
  const m = 'metal', own = ownContent(m), stops = own.film[0].stops as { say?: string }[], ids = (r: { status: number; body: { changes: { id: number }[] } }) => { assert.equal(r.status, 200, JSON.stringify(r.body)); return r.body.changes.map((x) => x.id) }
  const seen = async () => { const rows = await db.query<{ id: string; json: { release?: number; content?: { pieces: unknown[]; opening: string; film: { say?: string }[] } } }>("SELECT ci.id, ci.json FROM content_items ci JOIN exhibitions e ON e.id = ci.exhibition_id WHERE e.site = 'metal' AND ci.collection IN ('stone-state', 'stone-releases')"), n = rows.find((r) => r.id === 'live')!.json.release!, c = rows.find((r) => r.id === `r${String(n).padStart(6, '0')}`)!.json.content!
    return [c.pieces.length, c.opening, c.film[1].say, (await db.one<{ json: string }>("SELECT json FROM sd_values WHERE museum = 'metal' AND key = 'map.view'"))?.json] }
  assert.equal((await publish(me, m, ids(await change(me, m, 'sculptures', own.sculptures[2].id, 'title', 'Another name')))).status, 200); const was = await seen(); assert.deepEqual(was.slice(0, 2), [own.sculptures.length, 'gold'])
  const p = await publish(me, m, [...ids(await change(me, m, 'opening', 'opening', 'hour', 'night')), ...ids(await change(me, m, 'film', 'film', 'stops', stops.map((s, i) => (i === 1 ? { ...s, say: 'Another sentence.' } : s)))), ...ids(await change(me, m, 'value', 'map.view', 'museum', 'plan'))])
  assert.equal(p.status, 200, JSON.stringify(p.body).slice(0, 500)); assert.deepEqual(await seen(), [own.sculptures.length, 'night', 'Another sentence.', 'plan'])
  const back = await settled(me, m, await ask('POST', `/museums/${m}/batches/${p.body.number - 1}/back`, me)); assert.equal(back.status, 200, JSON.stringify(back.body)); assert.deepEqual(await seen(), was)
})

test('metal: a film as long as its museum allows is changed by hand, proposed by an agent, published, read and brought back, with all a stop can turn', async () => {
  const m = 'metal', own = ownContent(m).film[0].stops as { t: number }[], fields = ((await ask('GET', `/museums/${m}/manifest`, me)).body as Manifest).types.find((t) => t.id === 'film')!.fields, most = Number(fields.find((f) => f.path === 'stops')!.help!.match(/and (\d+)\./)![1])
  const { gong: _g, strike: _s, cut: _c, sky: _w, say: _y, ...end } = own.at(-1) as Record<string, unknown> & { t: number }, has = (k: string) => fields.some((f) => f.path === 'stops[].' + k)
  const long = [...own, ...Array.from({ length: most - own.length }, (_, i) => ({ ...end, t: end.t + 2 * (i + 1), ...(has('sky') && i % 9 === 0 ? { sky: 'storm' } : {}), ...(has('cut') && i % 9 === 1 ? { cut: true } : {}), ...(has('strike') && i % 9 === 2 ? { strike: true } : {}) }))]
  const said = (say: string) => long.map((s, i) => (i === most - 1 ? { ...s, say } : s)), read = async () => (await ask('GET', `/museums/${m}/records/film/film`, me)).body
  const hand = await change(me, m, 'film', 'film', 'stops', said('By hand.')); assert.equal(hand.status, 200, JSON.stringify(hand.body).slice(0, 400)); assert.deepEqual((await read()).draft.stops, said('By hand.'))
  const out = await publish(me, m, hand.body.changes.map((c: { id: number }) => c.id)); assert.equal(out.status, 200, JSON.stringify(out.body).slice(0, 400)); assert.deepEqual((await read()).published.stops, said('By hand.'))
  const at = await serve(), c = await today(at.url, await token(db, OWNER)), tool = async (name: string, args: object) => { const r = await c.callTool({ name, arguments: { museum: m, ...args } }); assert.ok(!r.isError, JSON.stringify(r).slice(0, 500)); return r.structuredContent as { published: { stops: unknown[] }; base: string; changes: { id: number; state: string }[] } }
  try {
    const now = await tool('read_record', { type: 'film', id: 'film' }); assert.deepEqual(now.published.stops, said('By hand.'))
    const p = await tool('propose_changes', { why: 'A longer end', proposal: true, edits: [{ type: 'film', id: 'film', path: 'stops', value: said('By an agent.'), base: now.base }] }), id = p.changes[0].id
    const took = await ask('POST', `/museums/${m}/changes/decide`, me, { ids: [id], take: true }); assert.equal(took.status, 200, p.changes[0].state)
    const again = await publish(me, m, took.body.changes.map((x: { id: number }) => x.id)); assert.equal(again.status, 200, JSON.stringify(again.body).slice(0, 400)); assert.deepEqual((await read()).published.stops, said('By an agent.'))
    // one more than the museum allows is refused by the museum's own rule, in its own words
    const over = await change(me, m, 'film', 'film', 'stops', [...long, { ...end, t: long.at(-1)!.t + 2 }]); assert.notEqual(over.status, 200); assert.match(JSON.stringify(over.body), new RegExp(`between 2 and ${most} stops`))
    assert.equal((await settled(me, m, await ask('POST', `/museums/${m}/batches/${again.body.number - 1}/back`, me))).status, 200); assert.deepEqual((await read()).published.stops, said('By hand.'))
  } finally { await c.close(); await at.close() }
})

test('metal: its film is the long one visitors see, and a publication of something else does not carry it', async () => {
  const m = 'metal', own = ownContent(m), stops = own.film[0].stops as { t: number }[]; assert.ok(stops.length > 200 && stops.at(-1)!.t > 400, `${stops.length} stops, ${stops.at(-1)!.t} s`)
  const id = own.sculptures[3].id, c = await change(me, m, 'sculptures', id, 'title', 'Beside the film'); assert.equal((await publish(me, m, c.body.changes.map((x: { id: number }) => x.id))).status, 200)
  const last = await db.one<{ json: { over: { film?: unknown }; content: { film: unknown[] } } }>("SELECT json FROM content_items WHERE exhibition_id = 'metal-bell' AND collection = 'stone-releases' ORDER BY id DESC LIMIT 1")
  // a film changed by the tests before may stand; one that is the build's own is not named in the release
  const film = (await ask('GET', `/museums/${m}/records/film/film`, me)).body.published.stops as unknown[]
  assert.equal(last!.json.over.film === undefined, JSON.stringify(film) === JSON.stringify(stops)); assert.deepEqual(last!.json.content.film, film); assert.ok(film.length > 200)
})
