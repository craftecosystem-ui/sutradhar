/** The plan of a room and the library, asked by the official clients in the four real museums. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { after, before as first, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { setFiles } from '../../src/server/museum/storage'
import type { Manifest } from '../../src/shared/manifest'
import { before, serve, today, token, type Served } from './connector'
import { grant, memoryFiles, photograph, REAL, realWorld } from './museums'
import { ask, OWNER, signIn } from './world'

let db: Db, s: Served, me: string, all: string
const files = memoryFiles(), PNG = Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'), Buffer.from('the rest of a small picture')])
type Out = { content: { type: string; text?: string; data?: string; mimeType?: string }[]; structuredContent?: any; isError?: boolean } // eslint-disable-line @typescript-eslint/no-explicit-any
type Clients = { today: Awaited<ReturnType<typeof today>>; before: Awaited<ReturnType<typeof before>> }
let c: Clients
const call = (name: string, args: Record<string, unknown>, by: keyof Clients = 'today') => c[by].callTool({ name, arguments: args }) as Promise<Out>
const fine = async (name: string, args: Record<string, unknown>, by?: keyof Clients) => { const r = await call(name, args, by); assert.ok(!r.isError, `${name} ${JSON.stringify(args)}: ${r.content[0].text}`); return r }
const refused = async (name: string, args: Record<string, unknown>, say: RegExp) => { const r = await call(name, args); assert.ok(r.isError, `${name} was not refused`); assert.match(r.content[0].text!, say) }
first(async () => { db = await realWorld(); me = await signIn(db, OWNER); setFiles(files.of); s = await serve(); all = await token(db, OWNER); c = { today: await today(s.url, all), before: await before(s.url, all) } })
after(async () => { await c.today.close(); await c.before.close(); setFiles(undefined); await s.close(); await db.close() })

for (const m of REAL) test(`${m}: every room has a plan, with every stand of it, and every record that says it stands there`, async () => {
  const man = JSON.parse(fs.readFileSync(`museums/${m}/manifest.json`, 'utf8')) as Manifest, on: string[] = []
  assert.ok(man.rooms.length)
  for (const [i, r] of man.rooms.entries()) {
    const p = (await fine('room_plan', { museum: m, room: r.id }, i % 2 ? 'before' : 'today')).structuredContent as { room: { id: string; outline: unknown }; doors: { to: string }[]; stands: { id: string; at: number[]; records: { id: string }[] }[]; elsewhere: { id: string }[] }
    assert.deepEqual([p.room.id, p.room.outline], [r.id, r.outline])
    assert.deepEqual(p.stands.map((x) => [x.id, x.at]), (man.stands ?? []).filter((x) => x.room === r.id).map((x) => [x.id, x.at]))
    assert.equal(p.doors.length, (man.doors ?? []).filter((d) => d.between.includes(r.id)).length); assert.ok(p.doors.every((d) => d.to !== r.id || man.doors.some((x) => x.between[0] === x.between[1])))
    on.push(...p.stands.flatMap((x) => x.records.map((y) => y.id)), ...p.elsewhere.map((x) => x.id))
  }
  // the same records as a person sees, room by room
  let want = 0
  for (const t of man.types.filter((x) => x.many && (x.standPath || x.roomPath))) for (const r of man.rooms) want += (await ask('GET', `/museums/${m}/records?type=${t.id}&room=${r.id}&limit=1`, me)).body.total as number
  assert.equal(on.length, want)
  await refused('room_plan', { museum: m, room: 'nowhere' }, /Rooms here: /)
  // the same room by its address, and its name while somebody types
  const r = man.rooms[0], uri = `sutradhar://museum/${m}/room/${encodeURIComponent(r.id)}`, typed = async (name: string, value: string) => (await c.today.complete({ ref: { type: 'ref/prompt', name: 'translate_room' }, argument: { name, value }, context: { arguments: { museum: m } } })).completion.values
  assert.equal((JSON.parse(((await c.today.readResource({ uri })).contents[0] as { text: string }).text) as { room: { id: string } }).room.id, r.id)
  assert.ok((await typed('room', r.name)).includes(r.id)); assert.deepEqual((await typed('lang', '')).sort(), man.languages.map((l) => l.id).sort().slice(0, 100))
})

test('a program that sends bytes itself: an address, the bytes, the library, and the file looked at with its picture', async () => {
  for (const by of ['today', 'before'] as const) {
    const t = (await fine('start_upload', { museum: 'stone', name: 'A small Lamp.png', size: PNG.length }, by)).structuredContent
    assert.match(t.key, /^artworks\/a-small-lamp-[0-9a-f]{32}\.png$/); assert.equal(t.method, 'PUT'); assert.ok(t.allowed.extensions.includes('.png'))
    await refused('finish_upload', { museum: 'stone', key: t.key, name: 'Lamp.png' }, /did not arrive/)
    files.all.set(`stone/${t.key}`, PNG)
    await refused('finish_upload', { museum: 'clay', key: t.key, name: 'Lamp.png' }, /did not arrive/)
    const f = (await fine('finish_upload', { museum: 'stone', key: t.key, name: 'Lamp.png' }, by)).structuredContent
    assert.ok(!files.all.has(`stone/${t.key}`), 'it lies where the address does not reach')
    const r = await fine('read_file', { museum: 'stone', id: f.id }, by), picture = r.content.find((x) => x.type === 'image')
    assert.deepEqual([r.structuredContent.name, r.structuredContent.uses, r.structuredContent.shown, r.structuredContent.picture], ['Lamp.png', [], false, 'beside this'])
    assert.deepEqual([picture?.mimeType, picture?.data], ['image/png', PNG.toString('base64')])
    await refused('read_file', { museum: 'clay', id: f.id }, /not_found/)
  }
})

test('a picture that is too big, and a file that is no picture, come without one', async () => {
  const add = (id: string, name: string, mime: string, size: number) => db.run("INSERT INTO media (id, folder, stored_name, filename, mime, size, created_at, site) VALUES ($1, 'artworks', $2, $2, $3, $4, now(), 'stone')", [id, name, mime, size])
  await add('big', 'big-00000000.png', 'image/png', 4 * 1024 * 1024); await add('sound', 'sound-00000000.mp3', 'audio/mpeg', 10)
  const a = await fine('read_file', { museum: 'stone', id: 'big' }), b = await fine('read_file', { museum: 'stone', id: 'sound' })
  assert.deepEqual([a.content.length, b.content.length, b.structuredContent.picture], [1, 1, 'not a picture']); assert.match(a.structuredContent.picture, /too big/)
})

test('an upload that is not what it says, not allowed, or into a museum that is only looked at', async () => {
  await refused('start_upload', { museum: 'stone', name: 'x.exe', size: 5 }, /Files may be/)
  await refused('start_upload', { museum: 'stone', name: 'x.png', size: 600 * 1024 * 1024 }, /over 500 MB/)
  const t = (await fine('start_upload', { museum: 'stone', name: 'page.png', size: 9 })).structuredContent, was = await photograph(db)
  files.all.set(`stone/${t.key}`, Buffer.from('<script>'))
  await refused('finish_upload', { museum: 'stone', key: t.key, name: 'page.png' }, /not a PNG file/)
  await refused('finish_upload', { museum: 'stone', key: '../../other.png', name: 'x.png' }, /not a place/)
  process.env.SUTRADHAR_LOOK_ONLY = 'stone'
  try { await refused('start_upload', { museum: 'stone', name: 'x.png', size: 5 }, /look_only/); await refused('finish_upload', { museum: 'stone', key: t.key, name: 'x.png' }, /look_only/) } finally { delete process.env.SUTRADHAR_LOOK_ONLY }
  assert.deepEqual(await photograph(db), was)
  // the person may only translate: so may their agent
  await grant(db, 'words@example.org', 'stone', 'translator'); await signIn(db, 'words@example.org')
  const w = await today(s.url, await token(db, 'words@example.org')), r = await w.callTool({ name: 'start_upload', arguments: { museum: 'stone', name: 'x.png', size: 5 } }) as Out
  assert.match(r.content[0].text!, /not_allowed/); await w.close()
  // and a connection without the right to draft is told what it lacks
  const less = await token(db, OWNER, ['read', 'propose'])
  for (const name of ['start_upload', 'finish_upload']) { const x = await fetch(`${s.url}/agent`, { method: 'POST', headers: { authorization: `Bearer ${less}`, 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: { museum: 'stone' } } }) }); assert.equal(x.status, 403, name) }
})
