/** Every list by name, by time and by whom, both ways; narrowed; page after page; and never beyond its museum. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { ask, OWNER, signIn } from './world'
import { change, publish, realWorld } from './museums'

let db: Db, me: string
const A = '/museums/hand-block', day = (n: number) => `2026-11-0${n}T10:00:00.000Z`
before(async () => { db = await realWorld(); me = await signIn(db, OWNER) })
after(() => db.close())
const get = async (p: string) => { const r = await ask('GET', A + p, me); assert.equal(r.status, 200, p + ' ' + JSON.stringify(r.body)); return r.body }
const refused = async (...all: string[]) => { for (const p of all) assert.equal((await ask('GET', A + p, me)).status, 400, p) }

test('files: by name without regard to capitals, by size, page after page', async () => {
  await db.run("DELETE FROM media WHERE site = 'hand-block'")
  for (const [i, [name, size]] of ([['b.png', 30], ['A.png', 20], ['c.png', 10]] as const).entries()) await db.run("INSERT INTO media (id, folder, stored_name, filename, mime, size, created_at, site) VALUES ($1, 'images', $1, $2, 'image/png', $3, $4, 'hand-block')", ['f' + i, name, size, day(i + 1)])
  await db.run("INSERT INTO media (id, folder, stored_name, filename, mime, size, created_at, site) VALUES ('other', 'images', 'other', '0.png', 'image/png', 1, $1, 'clay')", [day(1)])
  const names = async (q: string) => (await get('/files?' + q)).items.map((x: { name: string }) => x.name).join(' ')
  assert.equal(await names(''), 'c.png A.png b.png'); assert.equal(await names('sort=made'), 'b.png A.png c.png'); assert.equal(await names('sort=name'), 'A.png b.png c.png'); assert.equal(await names('sort=name&down=1'), 'c.png b.png A.png'); assert.equal(await names('sort=size'), 'c.png A.png b.png')
  const seen: string[] = []; for (let cursor: string | null = ''; cursor !== null;) { const p: { items: { name: string }[]; next: string | null } = await get('/files?sort=name&limit=1&cursor=' + cursor); seen.push(...p.items.map((x) => x.name)); cursor = p.next }
  assert.deepEqual(seen, ['A.png', 'b.png', 'c.png']); await refused('/files?sort=stored_name', '/files?sort=constructor')
})
test('works: by their last change and by whom, a draft counted too', async () => {
  const id = (await get('/records?type=artworks&limit=3')).items[2].id, c = await change(me, 'hand-block', 'artworks', id, 'title', 'Zebra'); assert.equal(c.status, 200)
  const p = await get('/records?type=artworks&sort=changed&down=1&limit=1'); assert.equal(p.items[0].id, id); assert.equal(p.items[0].changedBy, OWNER); assert.ok(p.people.includes(OWNER))
  assert.deepEqual((await get('/records?type=artworks&by=' + encodeURIComponent(OWNER))).items.map((x: { id: string }) => x.id), [id]); assert.equal((await get('/records?type=artworks&by=nobody@example.org')).total, 0)
})
test('changes, publications and what was done', async () => {
  const rows = (await get('/records?type=artworks&limit=2')).items; for (const [i, t] of ['Bell', 'Arch'].entries()) await change(me, 'hand-block', 'artworks', rows[i].id, 'title', t)
  const all = (await get('/changes')).items as { id: number; title: string; by: string }[], ids = async (q: string) => (await get('/changes?' + q)).items.map((x: { id: number }) => x.id)
  assert.ok(all.length >= 2); assert.deepEqual(await ids('sort=made'), all.map((x) => x.id).reverse()); assert.deepEqual(await ids('by=nobody@example.org'), []); assert.deepEqual(await ids('type=artworks'), all.map((x) => x.id)); assert.deepEqual(await ids('q=zz-not-there'), [])
  const one = await get('/changes?sort=name&limit=1'), two = await get('/changes?sort=name&limit=1&cursor=' + one.next); assert.notEqual(one.items[0].id, two.items[0].id)
  for (const x of all.slice(0, 2)) assert.equal((await publish(me, 'hand-block', [x.id])).status, 200)
  const n = async (q: string) => (await get('/batches?' + q)).items.map((b: { number: number }) => b.number), down = await n(''); assert.ok(down.length >= 2); assert.deepEqual(await n('sort=made'), [...down].reverse()); assert.deepEqual(await n('sort=made&down=1'), down); assert.deepEqual(await n('state=failed'), []); assert.deepEqual(await n('by=' + encodeURIComponent(OWNER)), down)
  const log = async (q: string) => (await ask('GET', '/log?museum=hand-block&limit=200' + q, me)).body.items.map((x: { id: string }) => x.id), late = await log(''); assert.deepEqual(await log('&sort=made'), [...late].reverse()); assert.ok((await log('&q=publi')).length < late.length)
  const first = (await ask('GET', '/log?museum=hand-block&sort=made&limit=1', me)).body, then = (await ask('GET', '/log?museum=hand-block&sort=made&limit=1&cursor=' + encodeURIComponent(first.next), me)).body; assert.deepEqual([first.items[0].id, then.items[0].id], [...late].reverse().slice(0, 2))
  await refused('/changes?sort=base', '/batches?sort=digest'); assert.equal((await ask('GET', '/log?museum=hand-block&sort=by', me)).status, 400)
})
test('tasks, points and jobs', async () => {
  for (const [title, who, due] of [['Lamps', 'Ravi', '2027-02-01'], ['arch', null, null], ['Doors', 'Asha', '2027-01-01']]) assert.equal((await ask('POST', A + '/tasks', me, { title, who, due })).status, 201)
  const tasks = async (q: string) => (await get('/tasks?' + q)).items.map((x: { title: string }) => x.title).filter((t: string) => ['Lamps', 'arch', 'Doors'].includes(t)).join(' ')
  assert.equal(await tasks('sort=name'), 'arch Doors Lamps'); assert.equal(await tasks('sort=due'), 'Doors Lamps arch'); assert.equal(await tasks('sort=due&down=1'), 'Lamps Doors arch', 'without a day: at the end, whichever way'); assert.equal(await tasks('who=asha'), 'Doors'); assert.equal(await tasks('q=lam%20rav'), 'Lamps'); assert.equal(await tasks('column=done'), '')
  for (const [i, words] of ['One', 'Two'].entries()) await db.run("INSERT INTO sd_points (id, museum, room, kind, words, by_email, at, updated_at) VALUES ($1, 'hand-block', 'r', $2, $3, $4, $5, $6)", ['p' + i, i ? 'A' : 'B', words, OWNER, day(i + 1), day(9 - i)])
  const points = async (q: string) => (await get('/points?room=r&' + q)).items.map((x: { words: string }) => x.words).join(' ')
  assert.equal(await points(''), 'Two One'); assert.equal(await points('sort=made'), 'One Two'); assert.equal(await points('sort=changed&down=1'), 'One Two'); assert.equal(await points('sort=kind'), 'Two One'); assert.equal(await points('q=tw'), 'Two')
  for (const [i, r] of ['Shorter labels', 'better titles'].entries()) await db.run("INSERT INTO sd_jobs (id, museum, request, by_email, at, updated_at) VALUES ($1, 'hand-block', $2, $3, $4, $4)", ['j' + i, r, OWNER, day(i + 1)])
  const jobs = async (q: string) => (await get('/jobs?' + q)).items.map((x: { id: string }) => x.id).filter((x: string) => /^j\d$/.test(x)).join(' ')
  assert.equal(await jobs(''), 'j1 j0'); assert.equal(await jobs('sort=made'), 'j0 j1'); assert.equal(await jobs('sort=name'), 'j1 j0'); assert.equal(await jobs('q=label'), 'j0'); assert.equal(await jobs('state=waiting&sort=made'), 'j0 j1'); await refused('/jobs?sort=cost', '/tasks?sort=museum', '/points?sort=look')
})
test('what visitors and makers left, and what was deleted', async () => {
  for (const p of ['/comments', '/prints', '/enquiries', '/stories']) { const usual = await get(p); for (const s of ['made', 'name']) for (const d of ['', '&down=1']) assert.equal((await get(`${p}?sort=${s}${d}`)).total, usual.total, p); assert.equal((await get(p + '?q=zz-not-there')).items.length, 0); await refused(p + '?sort=email') }
  const c = (await get('/comments')).items[0]; assert.ok(c); assert.ok((await get('/comments?q=' + encodeURIComponent(c.name))).items.some((x: { id: string }) => x.id === c.id))
  for (const t of (await get('/tasks')).items) assert.equal((await ask('DELETE', `${A}/tasks/${t.id}`, me)).status, 200)
  const bin = async (q: string) => (await get('/bin?' + q)).items.map((x: { title: string }) => x.title); assert.deepEqual(await bin('kind=task&sort=name'), ['arch', 'Doors', 'Lamps']); assert.deepEqual(await bin('kind=task&sort=name&down=1'), ['Lamps', 'Doors', 'arch']); assert.deepEqual(await bin('kind=file'), []); await refused('/bin?sort=says', '/trash?sort=rev')
})
