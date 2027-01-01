/** What a museum's build brings and the database does not know: on show, in every draft, release and copy, and never lost by a publication. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { after, before, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { gunzipSync, gzipSync } from 'node:zlib'
import { ask, OWNER, signIn } from './world'
import { setMuseums } from '../../src/server/museum/registry'
import { base, change, HOMES, item, ownContent, publish, realWorld, settled } from './museums'

let db: Db, me: string
before(async () => { db = await realWorld(); me = await signIn(db, OWNER) })
after(() => db.close())

interface Release { content: { pieces: { id: string; title: string; text?: string }[]; film: unknown[] }; over: { pieces: Record<string, object>; added: { id: string }[]; gone: string[]; film?: unknown } }
const TYPE: Record<string, string> = { stone: 'sculptures', metal: 'sculptures' }
const ids = (r: { status: number; body: { changes: { id: number }[] } }) => { assert.equal(r.status, 200, JSON.stringify(r.body)); return r.body.changes.map((x) => x.id) }
const out = async (m: string, i: number[]) => { const p = await publish(me, m, i); assert.equal(p.status, 200, JSON.stringify(p.body).slice(0, 600)); return p.body }
const newest = async (m: string) => (await db.one<{ json: Release }>("SELECT json FROM content_items WHERE exhibition_id = $1 AND collection = 'stone-releases' ORDER BY id DESC LIMIT 1", [HOMES[m]]))!.json
const live = async (m: string) => (await db.one<{ json: { release: number } }>("SELECT json FROM content_items WHERE exhibition_id = $1 AND collection = 'stone-state' AND id = 'live'", [HOMES[m]]))?.json.release ?? 0
const drop = (m: string, some: string[]) => db.run(`DELETE FROM content_items WHERE exhibition_id = $1 AND collection = 'objects' AND id IN (${some.map((_, i) => `$${i + 2}`).join(', ')})`, [HOMES[m], ...some])

for (const m of ['stone', 'metal']) test(`${m}: 52 works the database does not know are listed, can be changed, and survive a publication`, async () => {
  const own = ownContent(m)[TYPE[m]], shown = own.filter((p) => p.held !== true && p.visible !== false).map((p) => p.id), few = own.slice(-52).map((p) => p.id), mine = shown.find((i) => !few.includes(i))!, other = shown.findLast((i) => few.includes(i))!
  await drop(m, few)
  const rows = (await ask('GET', `/museums/${m}/records?type=${TYPE[m]}&limit=500`, me)).body; assert.equal(rows.total, own.length); assert.equal((await ask('GET', `/museums/${m}/records/${TYPE[m]}/${other}`, me)).body.built, true)
  const first = await out(m, ids(await change(me, m, TYPE[m], mine, 'title', 'A curator’s title'))); let r = await newest(m)
  assert.deepEqual(r.content.pieces.map((p) => p.id).sort(), [...shown].sort(), 'not one is gone')
  assert.deepEqual([Object.keys(r.over.pieces), r.over.added, r.over.gone, r.over.film], [[mine], [], [], undefined], JSON.stringify(r.over).slice(0, 800)); assert.deepEqual(r.over.pieces[mine], { title: 'A curator’s title' })
  assert.deepEqual([first.words?.[0].before, first.words?.[0].after], [own.find((p) => p.id === mine)!.title, 'A curator’s title'])
  // one without a row is changed like any other
  await out(m, ids(await change(me, m, TYPE[m], other, 'title', 'Changed without a row'))); r = await newest(m)
  assert.equal(r.content.pieces.length, shown.length); assert.deepEqual(Object.keys(r.over.pieces).sort(), [mine, other].sort())
  // undone, and the history says what
  const back = await ask('POST', `/museums/${m}/batches/${first.number}/back`, me); assert.ok([200, 202].includes(back.status), JSON.stringify(back.body).slice(0, 400))
})

test('clay: an object the museum puts up itself is there without a row, and its first change makes the row; any other without a row is not', async () => {
  const own = ownContent('clay').objects, puts = (JSON.parse(fs.readFileSync('museums/clay/puts-up.json', 'utf8')) as { objects: string[] }).objects, [one, two] = ['c-wall-bracket-1', 'craft-longpi-c-wall-1']
  const other = own.find((o) => !puts.includes(o.id) && o.kind !== 'spectacle')!.id, of = (id: string) => own.find((o) => o.id === id)!, see = (id: string) => ask('GET', `/museums/clay/records/objects/${id}`, me)
  const row = (id: string) => db.one<{ json: object }>("SELECT json FROM content_items WHERE exhibition_id = $1 AND collection = 'objects' AND id = $2", [HOMES.clay, id])
  await drop('clay', [one, two, other])
  assert.equal((await ask('GET', '/museums/clay/records?type=objects&limit=1', me)).body.total, own.length - 1); assert.equal((await see(other)).status, 404)
  const r = (await see(one)).body; assert.equal(r.built, true); assert.deepEqual(r.published, of(one))
  const draft = ids(await change(me, 'clay', 'objects', one, 'title', 'A shelf')); assert.equal(await row(one), undefined, 'a draft makes no row')
  await out('clay', draft); assert.deepEqual((await row(one))!.json, { ...of(one), title: 'A shelf' }); assert.equal((await see(one)).body.built, undefined)
  assert.equal(await row(two), undefined); assert.equal((await see(two)).body.built, true)
})

test('clay: what the museum puts up itself cannot be deleted; what was deleted before can be put back, and that undone', async () => {
  const [one, two] = ['c-wall-bracket-1', 'craft-longpi-c-wall-1'], of = ownContent('clay').objects.find((o) => o.id === one)!, other = ownContent('clay').objects[0].id, see = async (id: string) => (await ask('GET', `/museums/clay/records/objects/${id}`, me)).body.published
  const edit = async (id: string) => ({ type: 'objects', id, op: 'delete', path: '', value: null, base: await base(me, 'clay', 'objects', id) }), send = (edits: object[]) => ask('POST', '/museums/clay/changes', me, { edits })
  for (const few of [[one], [two], [other, one]]) { const r = await send(await Promise.all(few.map(edit))); assert.equal(r.status, 409, JSON.stringify(r.body)); assert.match(r.body.message, /puts “.+” up itself and would show it again\. It cannot be deleted\./) }
  assert.deepEqual((await ask('GET', '/museums/clay/changes?state=draft', me)).body.items, [], 'with several, none is kept')
  // as it was left by a delete from before
  await drop('clay', [one]); await db.run("INSERT INTO content_revisions (site, exhibition_id, collection, item_id, op, json, actor_id, actor_email, created_at) VALUES ('clay', $1, 'objects', $2, 'delete', $3, 'x', 'x@example.org', now())", [HOMES.clay, one, JSON.stringify({ ...of, title: 'A shelf' })])
  const copy = await ask('POST', '/museums/clay/copies', me), bin = (await ask('GET', '/museums/clay/trash', me)).body.items.find((x: { id: string }) => x.id === one)
  const put = () => send([{ type: 'objects', id: one, op: 'restore', path: '', value: bin.rev, base: 'new~0' }])
  const done = await out('clay', ids(await put())); assert.equal((await see(one)).title, 'A shelf')
  // back to a copy or a publication from when it was in the bin: the museum's own, not a delete
  const back = await ask('POST', `/museums/clay/copies/${copy.body.id}/back`, me); assert.deepEqual(back.body.changes.map((x: { item: string; op: string }) => [x.item, x.op]), [[one, 'restore']], JSON.stringify(back.body).slice(0, 300))
  for (const i of ids(back)) await ask('DELETE', `/museums/clay/changes/${i}`, me)
  const undone = await settled(me, 'clay', await ask('POST', `/museums/clay/batches/${done.number - 1}/back`, me)); assert.equal(undone.status, 200, JSON.stringify(undone.body).slice(0, 300)); assert.equal((await see(one)).title, of.title)
})

test('back to what the build brings: an action of the history, a publication like any other', async () => {
  const m = 'metal', waits = await change(me, m, 'sculptures', ownContent(m).sculptures[5].id, 'title', 'Still a draft'); assert.equal(waits.status, 200)
  assert.ok((await live(m)) > 0); assert.equal((await ask('GET', `/museums/${m}/batches`, me)).body.canBuild, true)
  const b = await ask('POST', `/museums/${m}/build/back`, me, {}); assert.equal(b.status, 200, JSON.stringify(b.body)); assert.equal(b.body.build, true); assert.equal(await live(m), 0)
  const list = (await ask('GET', `/museums/${m}/batches`, me)).body; assert.deepEqual([list.canBuild, list.items[0].build], [false, true])
  assert.equal((await ask('POST', `/museums/${m}/build/back`, me, {})).status, 409, 'nothing more to go back to')
  const own = ownContent(m).sculptures; for (const p of own.slice(0, 3)) assert.equal((await ask('GET', `/museums/${m}/records/sculptures/${p.id}`, me)).body.published.title, p.title)
  // the draft that waited can still go out, over the build
  await out(m, ids(waits)); assert.deepEqual(Object.keys((await newest(m)).over.pieces), [own[5].id])
})

test('a release from before, made of an older build, loses none of the newer works at the next publication', async () => {
  const m = 'metal', own = ownContent(m).sculptures, shown = own.filter((p) => p.held !== true && p.visible !== false), r = await newest(m), { over: _over, ...old } = r as Release & Record<string, unknown>
  void _over
  const fresh = shown.slice(-4).map((p) => p.id); await drop(m, fresh); await db.run("DELETE FROM content_revisions WHERE exhibition_id = $1 AND item_id = $2", [HOMES[m], fresh[0]])
  await db.run("UPDATE content_items SET json = $2 WHERE exhibition_id = $1 AND collection = 'stone-releases' AND id = (SELECT max(id) FROM content_items WHERE exhibition_id = $1 AND collection = 'stone-releases')", [HOMES[m], JSON.stringify({ ...old, content: { ...r.content, pieces: r.content.pieces.filter((p) => !fresh.includes(p.id)) } })])
  await out(m, ids(await change(me, m, 'sculptures', shown[7].id, 'title', 'One more')))
  assert.equal((await newest(m)).content.pieces.length, shown.length); assert.deepEqual((await newest(m)).over.gone, [])
})

test('the walk: its stops are there to be changed, and one more does not take the others', async () => {
  for (const [m, type] of [['stone', 'film'], ['metal', 'film'], ['clay', 'tour']] as const) {
    if (type === 'tour') await db.run("UPDATE exhibitions SET tour = NULL WHERE site = $1", [m]); else await db.run("DELETE FROM content_items WHERE exhibition_id = $1 AND collection = 'stone-settings' AND id = 'film'", [HOMES[m]])
    const r = (await ask('GET', `/museums/${m}/records/${type}/${type}`, me)).body, stops = r.draft?.stops as unknown[]
    assert.equal(stops?.length, (ownContent(m)[type][0].stops as unknown[]).length, `${m}: ${JSON.stringify(r).slice(0, 200)}`)
    // a film may already be as long as its museum allows: there one makes room first
    const most = Number(((await ask('GET', `/museums/${m}/manifest`, me)).body.types as { id: string; fields: { path: string; help?: string }[] }[]).find((t) => t.id === type)!.fields.find((f) => f.path === 'stops')!.help?.match(/and (\d+)\./)?.[1] ?? Infinity)
    if (stops.length === most) stops.pop()
    const last = stops.at(-1) as { t?: number }, c = await change(me, m, type, type, 'stops', [...stops, type === 'tour' ? { ...last, id: 'one-more' } : { ...last, t: last.t! + 5 }]); assert.equal(c.status, 200, `${m}: ${JSON.stringify(c.body).slice(0, 400)}`)
    assert.equal(((await ask('GET', `/museums/${m}/records/${type}/${type}`, me)).body.draft.stops as unknown[]).length, stops.length + 1)
  }
})

test('two windows of the same person: the second is told, and overwrites nothing', async () => {
  const id = ownContent('stone').sculptures[9].id, b = await base(me, 'stone', 'sculptures', id), save = (value: string, from: string) => ask('POST', '/museums/stone/changes', me, { edits: [{ type: 'sculptures', id, path: 'text', value, base: from }] })
  const one = await save('From the first window.', b); assert.equal(one.status, 200)
  const two = await save('From the second.', b); assert.equal(two.status, 409); assert.equal(two.body.conflicts[0].mine, true); assert.equal(two.body.conflicts[0].theirs, 'From the first window.')
  assert.equal((await save('Once more from the first.', one.body.bases[`sculptures/${id}`])).status, 200, 'one’s own next step goes on')
})

test('a safety copy holds the works without a row; one museum that fails holds up no other, and a night that is missing is said', async () => {
  const m = 'stone', own = ownContent(m).sculptures; await drop(m, own.slice(-52).map((p) => p.id)); await db.run("DELETE FROM content_revisions WHERE exhibition_id = $1 AND op = 'delete'", [HOMES[m]])
  const c = await ask('POST', `/museums/${m}/copies`, me); assert.equal(c.status, 201)
  const kept = JSON.parse(gunzipSync(Buffer.from((await db.one<{ b: string }>("SELECT encode(content, 'base64') AS b FROM sd_copies WHERE id = $1", [c.body.id]))!.b, 'base64')).toString()) as { type: string; items: unknown[] }[]
  assert.equal(kept.find((k) => k.type === 'sculptures')!.items.length, own.length)
  const last = async (x: string, at: string) => db.run("INSERT INTO sd_values (museum, scope, key, json, updated_at) VALUES ($1, 'copies', 'last', $2, $3) ON CONFLICT (museum, scope, key) DO UPDATE SET json = excluded.json", [x, JSON.stringify({ at }), at]), ago = (h: number) => new Date(Date.now() - h * 3600_000).toISOString()
  await last(m, ago(76)); const gone = (await ask('GET', `/museums/${m}/copies`, me)).body.missing; assert.equal(gone.nights, 3)
  await last(m, ago(25)); assert.equal((await ask('GET', `/museums/${m}/copies`, me)).body.missing, null, 'a little late is not missing')
  for (const x of ['clay', 'hand-block', 'stone', 'metal']) await last(x, ago(80))
  // clay cannot be written: the trigger refuses its copy
  await db.run("CREATE FUNCTION no_clay() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.museum = 'clay' THEN RAISE EXCEPTION 'no room'; END IF; RETURN NEW; END $$"); await db.run('CREATE TRIGGER no_clay BEFORE INSERT ON sd_copies FOR EACH ROW EXECUTE FUNCTION no_clay()')
  process.env.CRON_SECRET = 'the-word'; const r = await ask('GET', '/cron', null, undefined, { authorization: 'Bearer the-word' }); assert.equal(r.status, 200, JSON.stringify(r.body))
  const seen = async (x: string) => (await ask('GET', `/museums/${x}/copies`, me)).body
  for (const x of ['hand-block', 'stone', 'metal']) { const s = await seen(x); assert.equal(s.missing, null, x); assert.ok(Date.now() - Date.parse(s.checkedAt) < 60_000, x) }
  const clay = await seen('clay'); assert.equal(clay.missing.nights, 3); assert.ok(clay.missing.why)
})

test('a work a curator put there of their own stays through it all, and a work that was deleted stays away', async () => {
  const m = 'stone', own = ownContent(m).sculptures, shown = own.filter((p) => p.held !== true && p.visible !== false), gone = shown[11].id
  const d = await ask('POST', `/museums/${m}/changes`, me, { edits: [{ type: 'sculptures', id: gone, op: 'delete', path: '', value: null, base: await base(me, m, 'sculptures', gone) }] }); await out(m, ids(d))
  let r = await newest(m); assert.deepEqual([r.over.gone, r.content.pieces.some((p) => p.id === gone)], [[gone], false]); assert.equal((await ask('GET', `/museums/${m}/records/sculptures/${gone}`, me)).status, 404)
  await item(db, HOMES[m], 'objects', 'a-guest', { ...own[11], kind: 'stone-piece', id: 'a-guest', title: 'A guest' }, 900)
  await out(m, ids(await change(me, m, 'sculptures', 'a-guest', 'title', 'The guest'))); r = await newest(m); assert.deepEqual([r.over.added.map((p) => p.id), r.over.gone], [['a-guest'], [gone]])
})

test('what a review found: an old copy deletes no work, a deleted work is a record again, and a film nobody changed follows the build', async () => {
  const m = 'stone', type = 'sculptures', own = ownContent(m)[type], gone = own.filter((p) => p.held !== true && p.visible !== false)[11].id
  const back = await ask('POST', `/museums/${m}/build/back`, me, {}); assert.equal(back.status, 200, JSON.stringify(back.body)); assert.equal((await ask('GET', `/museums/${m}/records/${type}/${gone}`, me)).status, 200, 'visitors see it, and so do we')
  // a copy of the time when the database knew fewer works
  const c = await ask('POST', `/museums/${m}/copies`, me), row = (await db.one<{ b: string }>("SELECT encode(content, 'base64') AS b FROM sd_copies WHERE id = $1", [c.body.id]))!, all = JSON.parse(gunzipSync(Buffer.from(row.b, 'base64')).toString()) as { type: string; items: { id: string; title?: string }[] }[]
  const works = all.find((k) => k.type === type)!; works.items = works.items.slice(0, 20); works.items[0].title = 'As it was then'
  await db.run("UPDATE sd_copies SET content = decode($2, 'base64') WHERE id = $1", [c.body.id, gzipSync(JSON.stringify(all)).toString('base64')])
  for (const x of (await ask('GET', `/museums/${m}/changes?limit=500`, me)).body.items) await ask('DELETE', `/museums/${m}/changes/${x.id}`, me)
  const r = await ask('POST', `/museums/${m}/copies/${c.body.id}/back`, me); assert.equal(r.status, 200, JSON.stringify(r.body).slice(0, 300))
  const without = new Set((await db.query<{ id: string }>("SELECT id FROM content_items WHERE exhibition_id = $1 AND collection = 'objects'", [HOMES[m]])).map((x) => x.id))
  assert.deepEqual((r.body.changes as { op: string; item: string }[]).filter((x) => x.op === 'delete' && !without.has(x.item)), [], 'none that only the build brings')
  // metal: its film was saved as an older build had it, and published unchanged
  const film = ownContent('metal').film[0].stops as { say?: string }[], older = film.map((x, i) => (i ? x : { ...x, say: 'An older sentence.' }))
  await item(db, HOMES.metal, 'stone-settings', 'film', { id: 'film', stops: older }, 0)
  const n = await newest('metal'); assert.equal(n.over.film, undefined)
  await db.run("UPDATE content_items SET json = $2 WHERE exhibition_id = $1 AND collection = 'stone-releases' AND id = (SELECT max(id) FROM content_items WHERE exhibition_id = $1 AND collection = 'stone-releases')", [HOMES.metal, JSON.stringify({ ...n, content: { ...n.content, film: older } })])
  assert.deepEqual((await ask('GET', '/museums/metal/records/film/film', me)).body.published.stops, film)
})

test('put back to an entry that went back to the build: the museum follows its build again, and a newer build is seen', async () => {
  const m = 'stone', type = TYPE[m], shown = ownContent(m)[type].filter((p) => p.held !== true && p.visible !== false), [work, other] = [shown[3], shown[4]]
  const seen = async (id: string) => (await ask('GET', `/museums/${m}/records/${type}/${id}`, me)).body.published.title, put = async (n: number) => settled(me, m, await ask('POST', `/museums/${m}/batches/${n}/back`, me))
  for (const x of (await ask('GET', `/museums/${m}/changes?limit=500`, me)).body.items) await ask('DELETE', `/museums/${m}/changes/${x.id}`, me)
  const home = await ask('POST', `/museums/${m}/build/back`, me, {}); assert.ok([200, 409].includes(home.status), JSON.stringify(home.body))
  const entry = (await ask('GET', `/museums/${m}/batches`, me)).body.items.find((b: { build?: boolean }) => b.build).number; assert.equal(await live(m), 0)
  await out(m, ids(await change(me, m, type, work.id, 'title', 'A word for a moment'))); assert.ok((await live(m)) > 0); assert.equal(await seen(work.id), 'A word for a moment')
  const back = await put(entry); assert.equal(back.status, 200, JSON.stringify(back.body).slice(0, 400)); assert.deepEqual([back.body.build, back.body.restored, back.body.release], [true, entry, null])
  assert.equal(await live(m), 0, 'no release is on show: the museum gives what its build brings'); assert.equal(await seen(work.id), work.title)
  assert.equal((await ask('GET', `/museums/${m}/batches`, me)).body.canBuild, false)
  // the next build says something else about the same work
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'newer-build-')), file = path.join(dir, m, 'content.json')
  fs.cpSync(path.join(process.cwd(), 'museums'), dir, { recursive: true })
  const all = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, { id: string; title: string }[]>; all[type].find((p) => p.id === work.id)!.title = 'As the newer build says'; fs.writeFileSync(file, JSON.stringify(all))
  setMuseums(dir)
  try {
    assert.equal(await seen(work.id), 'As the newer build says')
    // also beside a publication of another work, and when that one is undone
    const p = await out(m, ids(await change(me, m, type, other.id, 'title', 'Another word'))); assert.ok((await live(m)) > 0); assert.equal((await newest(m)).content.pieces.find((x) => x.id === work.id)!.title, 'As the newer build says')
    const undo = await put(p.number - 1); assert.equal(undo.status, 200, JSON.stringify(undo.body).slice(0, 400)); assert.equal(await live(m), 0); assert.deepEqual([await seen(work.id), await seen(other.id)], ['As the newer build says', other.title])
    // put back to a publication that had made a release: that is a release again
    const then = await put(p.number); assert.equal(then.status, 200, JSON.stringify(then.body).slice(0, 400)); assert.ok(!then.body.build && then.body.release > 0); assert.equal(await seen(other.id), 'Another word')
  } finally { setMuseums(undefined) }
})
