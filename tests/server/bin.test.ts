/** The bin: whatever is deleted can be put back as it was, and goes for good only by an owner who says which. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { setFiles } from '../../src/server/museum/storage'
import type { BinItem } from '../../src/shared/types'
import { ask, OWNER, signIn } from './world'
import { allowPage, change, fullWorld, grant, HOME, item, memoryFiles, photograph, publish, saidYes, theirs } from './museums'

let db: Db, me: string, editor: string, curator: string, broken = false
const files = memoryFiles(), M = '/museums/clay', cron = () => ask('GET', '/cron', 'Bearer the-word')
before(async () => {
  process.env.CRON_SECRET = 'the-word'
  db = await fullWorld(); me = await signIn(db, OWNER)
  setFiles((m) => { const f = files.of(m); return { ...f, removeAll: async (k) => { if (broken) { await f.removeAll(k.slice(0, 1)); throw new Error('the store is away') } await f.removeAll(k) } } })
  await grant(db, 'editor@example.org', 'clay', 'editor'); editor = await signIn(db, 'editor@example.org')
  await grant(db, 'curator@example.org', 'clay', 'curator'); curator = await signIn(db, 'curator@example.org')
})
after(async () => { setFiles(undefined); await db.close() })
const ids = (r: { body: { changes: { id: number }[] } }) => r.body.changes.map((x) => x.id)
const bin = async (as = me, m = M): Promise<BinItem[]> => (await ask('GET', `${m}/bin`, as)).body.items
const act = (id: string, what: 'restore' | 'gone', as = me, body: object = {}, m = M) => ask('POST', `${m}/bin/${id}/${what}`, as, body)
const now = async () => theirs((await photograph(db)).clay).filter((r) => !r.startsWith('audit_log')).sort()

const X = 'monsoon-pots'
async function newExhibition() {
  const c = await change(me, 'clay', 'exhibition', X, '', { title: 'Monsoon pots', subtitle: '', slug: X, status: 'published' }, { op: 'create', base: 'new~0' })
  assert.equal(c.status, 200, JSON.stringify(c.body))
  const r = await publish(me, 'clay', ids(c)); assert.equal(r.status, 200, JSON.stringify(r.body))
  for (const i of [1, 2]) await item(db, X, 'artworks', `w${i}`, { title: `Pot ${i}`, picture: 'artworks/rain-0a1b2c3d.jpg' }, i)
  await db.run("INSERT INTO content_revisions (site, exhibition_id, collection, item_id, op, json, created_at) VALUES ('clay', $1, 'artworks', 'w1', 'create', '{}', now())", [X])
  await db.run("INSERT INTO analytics_events (session_id, t, type, received_at, site, exhibition_id) VALUES ('s', $1, 'session_start', $1, 'clay', $2)", [Date.now() - 1000, X])
  await db.run("INSERT INTO analytics_heat (exhibition_id, day, cx, cz, samples, site) VALUES ($1, '2026-12-20', 1, 1, 3, 'clay')", [X])
}
const away = async () => publish(me, 'clay', ids(await change(me, 'clay', 'exhibition', X, '', null, { op: 'delete' })))
const left = async (id = X) => { const n = async (t: string) => Number((await db.one<{ n: number }>(`SELECT count(*) AS n FROM ${t} WHERE exhibition_id = $1`, [id]))!.n); return [await n('content_items'), await n('content_revisions'), await n('analytics_events'), await n('analytics_heat')] }

test('an exhibition: into the bin with its works, back as a hidden one, and for good only by an owner, with its history and figures', async () => {
  await newExhibition()
  const was = await now(), all = await photograph(db)
  assert.equal((await away()).status, 200)
  assert.equal(await db.one('SELECT 1 FROM exhibitions WHERE id = $1', [X]), undefined); assert.deepEqual(await left(), [0, 1, 1, 1])
  const [b] = await bin()
  assert.deepEqual([b.kind, b.title, b.says, b.canRestore, b.canRemove], ['exhibition', 'Monsoon pots', 'With 2 records, their history and the figures of its visits.', true, true])
  assert.deepEqual([(await bin(editor))[0].canRemove, (await bin(curator)).length], [false, 0], 'a curator does not delete exhibitions')
  assert.ok(!(await ask('GET', `${M}/trash`, me)).body.items.some((x: { id: string }) => x.id === X), 'in one place only')
  // its name is not given away meanwhile
  const again = await publish(me, 'clay', ids(await change(me, 'clay', 'exhibition', X, '', { title: 'Another', slug: X }, { op: 'create', base: 'new~0' })))
  assert.equal(again.status, 409); assert.match(again.body.message, /lies in the bin/)
  await db.run("UPDATE sd_changes SET state = 'undone' WHERE museum = 'clay' AND state = 'draft'")
  assert.equal((await act(b.id, 'restore', curator)).status, 403)
  assert.equal((await act(b.id, 'restore', editor)).status, 200)
  const strip = (r: string[]) => r.filter((x) => !x.startsWith(`exhibitions (${X}`))
  assert.deepEqual(strip(await now()), strip(was), 'every row as it was')
  assert.deepEqual(await db.one('SELECT status, is_default, title FROM exhibitions WHERE id = $1', [X]), { status: 'draft', is_default: 0, title: 'Monsoon pots' })
  assert.equal((await bin()).length, 0)
  for (const m of ['stone', 'hand-block']) assert.deepEqual((await photograph(db))[m], all[m])
  // again, and for good
  assert.equal((await away()).status, 200); const [d] = await bin()
  assert.equal((await act(d.id, 'gone', editor, { title: d.title })).status, 403)
  assert.equal((await act(d.id, 'gone', me)).body.field, 'title'); assert.equal((await act(d.id, 'gone', me, { title: 'Other' })).status, 400)
  assert.equal((await act(d.id, 'gone', me, { title: d.title }, '/museums/stone')).status, 404)
  assert.equal((await act(d.id, 'gone', me, { title: d.title })).status, 200)
  assert.deepEqual([(await bin()).length, await left()], [0, [0, 0, 0, 0]])
  // the publication is still known, and cannot make an empty shell of it
  const made = (await ask('GET', `${M}/batches`, me)).body.items.find((x: { records: { op: string }[] }) => x.records[0]?.op === 'create')
  const back = await ask('POST', `${M}/batches/${made.number}/back`, me)
  assert.equal(back.status, 409, JSON.stringify(back.body)); assert.match(back.body.message, /removed for good/)
})

test('an exhibition is put back by putting back a publication too, and is not deleted while it is the first one or work waits in it', async () => {
  await newExhibition()
  const n = (await ask('GET', `${M}/batches`, me)).body.items[0].number
  const w = await change(me, 'clay', 'artwork', 'w1', 'title', 'Not yet', { exhibition: X, base: `${(await db.one<{ updated_at: string }>("SELECT updated_at FROM content_items WHERE exhibition_id = $1 AND id = 'w1'", [X]))!.updated_at}~0` })
  assert.equal(w.status, 200, JSON.stringify(w.body))
  const no = await away(); assert.equal(no.status, 409); assert.match(no.body.message, /still wait/)
  for (const id of ids(w)) await ask('DELETE', `${M}/changes/${id}`, me)
  const open = (await ask('GET', `${M}/changes`, me)).body.items.map((x: { id: number }) => x.id)
  assert.equal((await publish(me, 'clay', open)).status, 200)
  assert.equal((await ask('POST', `${M}/batches/${n}/back`, me)).status, 200)
  assert.deepEqual([(await left())[0], (await db.one<{ status: string }>('SELECT status FROM exhibitions WHERE id = $1', [X]))!.status, (await bin()).length], [2, 'published', 0])
  const first = await publish(me, 'clay', ids(await change(me, 'clay', 'exhibition', HOME.clay, '', null, { op: 'delete' })))
  assert.equal(first.status, 409); assert.match(first.body.message, /first/)
  await db.run("UPDATE sd_changes SET state = 'undone' WHERE museum = 'clay' AND state = 'draft'")
})

const media = (id: string, folder: string, name: string, m = 'clay') => db.run("INSERT INTO media (id, folder, stored_name, filename, mime, size, created_at, site) VALUES ($1, $2, $3, $4, 'image/jpeg', 5, now(), $5)", [id, folder, name, `${id}.jpg`, m])
test('a file and a picture in tiles: the bytes stay until an owner says so, then every tile goes, and what is still used does not', async () => {
  await media('rain', 'artworks', 'rain-0a1b2c3d.jpg'); files.all.set('clay/artworks/rain-0a1b2c3d.jpg', Buffer.from('x'))
  await media('fort', 'deepzoom', 'fort-0a1b2c3d/image.dzi')
  const dz = 'deepzoom/fort-0a1b2c3d', tiles = [...Array(9).keys()].map((l) => `${l}/0_0`).concat('9/0_0', '9/1_0', '10/0_0', '10/1_0', '10/2_0', '10/3_0', '10/0_1', '10/1_1', '10/2_1', '10/3_1')
  files.all.set(`clay/${dz}/image.dzi`, Buffer.from('<Image TileSize="254" Overlap="1" Format="jpg"><Size Width="1000" Height="500"/></Image>'))
  // 1000 by 500: 4 by 2 tiles at the top, 2 by 1 below, then one each
  for (const t of tiles) files.all.set(`clay/${dz}/image_files/${t}.jpg`, Buffer.from('t'))
  files.all.set(`clay/deepzoom/other-0a1b2c3d/image.dzi`, Buffer.from('o')); files.all.set(`stone/${dz}/image.dzi`, Buffer.from('s'))
  assert.equal((await ask('PATCH', `${M}/files/fort`, me, { credit: 'A. Person' })).status, 200)
  const was = await db.query("SELECT * FROM media WHERE id = 'fort'"), n = files.all.size
  assert.equal((await ask('DELETE', `${M}/files/fort`, curator)).status, 200)
  assert.equal(files.all.size, n); assert.equal((await ask('GET', `${M}/files/fort`, me)).status, 404)
  const [b] = await bin(curator); assert.deepEqual([b.kind, b.canRestore, b.canRemove], ['file', true, false])
  assert.equal((await act(b.id, 'restore', curator)).status, 200)
  assert.deepEqual(await db.query("SELECT * FROM media WHERE id = 'fort'"), was); assert.equal((await ask('GET', `${M}/files/fort`, me)).body.note.credit, 'A. Person', 'with what was noted on it')
  // for good, while the store is away: it is tried again and cannot be put back
  await ask('DELETE', `${M}/files/fort`, me); const [d] = await bin()
  broken = true; assert.equal((await act(d.id, 'gone', me, { title: d.title })).status, 502)
  assert.deepEqual([(await bin())[0].going, (await act(d.id, 'restore')).status], [true, 409])
  broken = false; await db.run("UPDATE sd_bin SET going_at = now() - interval '5 minutes'")
  assert.equal((await cron()).body.bin, 1); assert.equal((await bin()).length, 0)
  assert.deepEqual([...files.all.keys()].filter((k) => k.includes('deepzoom')).sort(), ['clay/deepzoom/other-0a1b2c3d/image.dzi', `stone/${dz}/image.dzi`])
  // the exhibition uses this one: hidden, it may go to the bin, but not for good; nor while the exhibition lies there too
  await db.run("UPDATE exhibitions SET status = 'draft' WHERE id = $1", [X])
  const r = await db.one<{ id: string }>("SELECT id FROM media WHERE id = 'rain'"); assert.ok(r)
  const gone = await ask('DELETE', `${M}/files/rain`, me)
  if (gone.status === 409) assert.match(gone.body.message, /looking at this/) // shown: refused already
  else assert.equal((await act((await bin())[0].id, 'gone', me, { title: 'rain.jpg' })).status, 409)
  await away()
  if (gone.status === 409) assert.equal((await ask('DELETE', `${M}/files/rain`, me)).status, 200)
  const f = (await bin()).find((x) => x.kind === 'file')!, e = (await bin()).find((x) => x.kind === 'exhibition')!
  const no = await act(f.id, 'gone', me, { title: f.title }); assert.equal(no.status, 409); assert.match(no.body.message, /in the bin uses/)
  assert.equal((await act(e.id, 'gone', me, { title: e.title })).status, 200); assert.equal((await act(f.id, 'gone', me, { title: f.title })).status, 200)
  assert.ok(!files.all.has('clay/artworks/rain-0a1b2c3d.jpg'))
})

test('what visitors left: back as it was; a print leaves the wall at once; their own data goes from the bin too', async () => {
  await db.run("INSERT INTO users (id, email, display_name, password_hash) VALUES ('v1', 'visitor@example.org', 'Vee', ''), ('v2', 'leaving@example.org', 'Lee', '')")
  await db.run("INSERT INTO comments (id, user_id, body, site) VALUES ('c1', 'v1', 'Lovely', 'clay'), ('c2', 'v2', 'Bye', 'clay')")
  await db.run("INSERT INTO visitor_prints (id, session_id, user_id, display_name, storage_key, url, width, height, size, site, status) VALUES ('p1', 's', 'v1', 'Vee', 'prints/x.png', 'https://files.example.org/clay/prints/x.png', 1, 1, 1, 'clay', 'approved')")
  await db.run("INSERT INTO market_enquiries (id, site, ref, purpose, name, email, created_at, updated_at) VALUES ('e1', 'clay', 'R1', 'ask', 'Vee', 'Visitor@example.org', now(), now())")
  files.all.set('clay/prints/x.png', Buffer.from('png'))
  const was = await db.query("SELECT * FROM comments WHERE id = 'c1'"), e = await db.query('SELECT * FROM market_enquiries')
  for (const at of ['comments/c1', 'comments/c2', 'prints/p1', 'enquiries/e1']) assert.equal((await ask('DELETE', `${M}/${at}`, me)).status, 200, at)
  assert.ok(!files.all.has('clay/prints/x.png'), 'nobody can open it any more')
  const by = Object.fromEntries((await bin()).map((x) => [x.item, x])); assert.equal(Object.keys(by).length, 4)
  assert.ok(!JSON.stringify([by, (await ask('GET', '/log?museum=clay', me)).body]).includes('Lovely'))
  for (const id of ['c1', 'p1', 'e1']) assert.equal((await act(by[id].id, 'restore')).status, 200, id)
  assert.deepEqual(await db.query("SELECT * FROM comments WHERE id = 'c1'"), was); assert.deepEqual(await db.query('SELECT * FROM market_enquiries'), e)
  assert.equal((await ask('GET', `${M}/prints`, me)).body.items[0].status, 'pending'); assert.equal((await ask('GET', `${M}/prints/p1/image`, me)).status, 200)
  for (const at of ['comments/c1', 'prints/p1', 'enquiries/e1']) await ask('DELETE', `${M}/${at}`, me)
  const mine = (await ask('POST', `${M}/visitors/person`, me, { email: 'visitor@example.org' })).body
  assert.deepEqual([mine.comments[0].text, mine.prints.length, mine.enquiries.length], ['Lovely', 1, 1])
  await ask('POST', `${M}/visitors/person`, me, { email: 'visitor@example.org', erase: true })
  assert.deepEqual((await bin()).map((x) => x.item), ['c2']); assert.ok(![...files.all.keys()].some((k) => k.startsWith('clay/prints')))
  // an account that is given up takes its words along
  await db.run("DELETE FROM users WHERE id = 'v2'"); assert.equal((await act(by.c2.id, 'restore')).status, 409)
  await cron(); assert.equal((await bin()).length, 0)
})

test('a task, a story and a safety copy; a maker takes a story out of the bin too', async () => {
  await allowPage(me, M.split('/')[2], 'hi')
  const k = await ask('POST', `${M}/tasks`, curator, { title: 'Mend the lamp' }), inv = await ask('POST', `${M}/invites`, me, { title: 'The first pot', maker: 'Asha', lang: 'hi', days: 7, ask: 'Asha' }), tell = { 'x-tell': inv.body.secret }
  assert.equal((await ask('POST', '/tell/consent', null, saidYes((await ask('GET', '/tell', null, undefined, tell)).body, []), tell)).status, 200)
  const s = await ask('POST', '/tell/stories?key=11111111-aaaa&seconds=4', null, Buffer.from([0, 1, 2, 255]), { ...tell, 'content-type': 'audio/webm' }), c = await ask('POST', `${M}/copies`, me)
  assert.deepEqual([k.status, s.status, c.status], [201, 201, 201], JSON.stringify([k.body, s.body, c.body]))
  const rows = async () => JSON.stringify([await db.query('SELECT * FROM sd_tasks'), await db.query("SELECT id, invite, at, encode(sound, 'hex') AS s FROM sd_stories"), await db.query("SELECT id, at, md5(content) AS c FROM sd_copies WHERE why = 'hand'")]), was = await rows()
  for (const at of [`tasks/${k.body.id}`, `stories/${s.body.id}`, `copies/${c.body.id}`]) assert.equal((await ask('DELETE', `${M}/${at}`, me)).status, 200, at)
  assert.deepEqual((await bin(curator)).map((x) => x.kind).sort(), ['story', 'task'])
  for (const x of await bin()) assert.equal((await act(x.id, 'restore')).status, 200, x.kind)
  assert.equal(await rows(), was, 'also the sound and the packed copy')
  await ask('DELETE', `${M}/stories/${s.body.id}`, me); assert.equal((await bin()).length, 1)
  assert.equal((await ask('DELETE', `/tell/stories/${s.body.id}`, null, undefined, tell)).status, 200); assert.equal((await bin()).length, 0)
})
