import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { setPatience } from '../../src/server/museum/whole'
import { ask, OWNER, signIn } from './world'
import { base, change, fullWorld, grant, HOME, item, photograph, publish, settled, SITES, theirs, versionOf } from './museums'

let db: Db, me: string
before(async () => { db = await fullWorld(); me = await signIn(db, OWNER) })
after(() => db.close())

const WORK: Record<string, string> = { clay: 'artwork', 'hand-block': 'artwork', stone: 'sculpture' }
const get = (m: string, path: string) => ask('GET', `/museums/${m}${path}`, me)
/** What visitors of a museum get, asked for as its own server does (contentStore.getContent; stone.readPublished). */
async function visitors(m: string): Promise<{ id: string; title: string; [k: string]: unknown }[]> {
  const ex = HOME[m], rows = async (c: string) => (await db.query<{ json: never }>('SELECT json FROM content_items WHERE exhibition_id = $1 AND collection = $2 ORDER BY sort, id', [ex, c])).map((r) => r.json as { id: string; title: string; held?: boolean })
  if (m !== 'stone') return rows('artworks')
  const live = (await db.one<{ json: { release: number } }>("SELECT json FROM content_items WHERE exhibition_id = $1 AND collection = 'stone-state' AND id = 'live'", [ex]))?.json.release
  const r = live && (await db.one<{ json: { content: { pieces: { id: string; title: string }[] } } }>("SELECT json FROM content_items WHERE exhibition_id = $1 AND collection = 'stone-releases' AND id = $2", [ex, `r${String(live).padStart(6, '0')}`]))
  const held = new Set((await rows('objects')).filter((x) => x.held === true).map((x) => x.id))
  return r ? r.json.content.pieces.filter((p) => !held.has(p.id)) : []
}

/** Runs it as a museum and shows that no row of another museum, nor of none, was touched. */
async function alone<T>(m: string, run: () => Promise<T>): Promise<T> {
  const was = await photograph(db), out = await run(), now = await photograph(db)
  for (const k of new Set([...Object.keys(was), ...Object.keys(now)])) if (k !== m) assert.deepEqual(now[k], was[k], `rows of ${k} while ${m} was written`)
  return out
}


for (const m of SITES) test(`${m}: an edit waits, a publication reaches visitors, and no other museum's row moves`, async () => {
  const type = WORK[m], was = await photograph(db), v0 = await versionOf(db)
  const e = await alone(m, () => change(me, m, type, 'a1', 'title', 'A new name'))
  assert.equal(e.status, 200, JSON.stringify(e.body))
  assert.deepEqual(theirs((await photograph(db))[m]), theirs(was[m]), 'an edit touches no table of the museum')
  const r = (await get(m, `/records/${type}/a1`)).body
  assert.equal(r.state, 'changed'); assert.equal(r.published.title, `${m} 1`); assert.equal(r.draft.title, 'A new name')
  assert.deepEqual(r.values.find((x: { path: string }) => x.path === 'title').from, 'draft')
  assert.equal(await versionOf(db), v0)

  const p = await alone(m, () => publish(me, m, [e.body.changes[0].id], { note: 'First' }))
  assert.equal(p.status, 200, JSON.stringify(p.body))
  assert.equal(p.body.live, true); assert.equal(p.body.release, m === 'stone' ? 1 : null)
  assert.equal(await versionOf(db), v0 + 1, 'the museums are told once')
  const seen = await visitors(m)
  assert.deepEqual(seen.map((x) => x.title), ['A new name', `${m} 2`, `${m} 3`])
  const row = await db.one<{ op: string; actor_email: string; json: { title: string } }>("SELECT op, actor_email, json FROM content_revisions WHERE site = $1 AND item_id = 'a1' ORDER BY id DESC LIMIT 1", [m])
  assert.deepEqual([row!.op, row!.actor_email, row!.json.title], ['update', OWNER, 'A new name'])
  assert.equal((await db.one<{ n: number }>("SELECT count(*) AS n FROM audit_log WHERE site = $1 AND action = 'content.update' AND target_id = 'a1'", [m]))!.n, 1)
  assert.equal((await get(m, '/changes')).body.total, 0)

  // history, and the version before our time
  const h = (await get(m, `/history?type=${type}&id=a1`)).body.items
  assert.equal(h.length, 2)
  const back = await alone(m, async () => { const c = await change(me, m, type, 'a1', '', h[1].rev, { op: 'restore' }); assert.equal(c.status, 200, JSON.stringify(c.body)); return publish(me, m, c.body.changes.map((x: { id: number }) => x.id)) })
  assert.equal(back.status, 200, JSON.stringify(back.body))
  assert.equal((await visitors(m))[0].title, `${m} first`)

  // delete, trash
  const gone = await alone(m, async () => { const c = await change(me, m, type, 'a3', '', null, { op: 'delete' }); return publish(me, m, c.body.changes.map((x: { id: number }) => x.id)) })
  assert.equal(gone.status, 200, JSON.stringify(gone.body))
  assert.deepEqual((await visitors(m)).map((x) => x.id), ['a1', 'a2'])
  assert.deepEqual((await get(m, '/trash')).body.items.map((x: { id: string }) => x.id), ['a3'])

  // a new record, a maker, a text of the exhibition
  const made = await alone(m, async () => {
    const c = await ask('POST', `/museums/${m}/changes`, me, { edits: [
      { type, id: 'b1', op: 'create', value: { title: 'Brand new' }, base: 'new~0' },
      { type: 'maker', id: `maker-${m}`, path: 'name', value: 'Renamed', base: await base(me, m, 'maker', `maker-${m}`) },
      { type: 'introduction', id: 'introduction', path: 'intro', value: 'Come in', base: await base(me, m, 'introduction', 'introduction') },
    ] })
    assert.equal(c.status, 200, JSON.stringify(c.body))
    return publish(me, m, c.body.changes.map((x: { id: number }) => x.id))
  })
  assert.equal(made.status, 200, JSON.stringify(made.body))
  assert.ok((await visitors(m)).some((x) => x.title === 'Brand new'))
  assert.equal((await db.one<{ name: string }>('SELECT name FROM artisans WHERE id = $1', [`maker-${m}`]))!.name, 'Renamed')
  assert.equal((await db.one<{ t: { intro: string } }>('SELECT exhibition_text AS t FROM exhibitions WHERE id = $1', [HOME[m]]))!.t.intro, 'Come in')

  // put back what was on show after the first publication
  const first = p.body.number, put = await alone(m, () => ask('POST', `/museums/${m}/batches/${first}/back`, me))
  assert.equal(put.status, 200, JSON.stringify(put.body))
  assert.equal(put.body.restored, first); assert.ok(put.body.number > made.body.number)
  assert.deepEqual((await visitors(m)).map((x) => x.title).sort(), ['A new name', `${m} 2`, `${m} 3`])
  assert.equal((await db.one<{ name: string }>('SELECT name FROM artisans WHERE id = $1', [`maker-${m}`]))!.name, `Maker of ${m}`)
})

for (const m of SITES) test(`${m}: two people, one record: 409 with both versions, and nothing written`, async () => {
  const type = WORK[m], b0 = await base(me, m, type, 'a2'), other = await signIn(db, 'second@example.org')
  await grant(db, 'second@example.org', m, 'editor')
  const send = (as: string, value: string, base: string) => ask('POST', `/museums/${m}/changes`, as, { edits: [{ type, id: 'a2', path: 'title', value, base }] })
  const one = await send(other, 'Theirs', b0)
  assert.equal(one.status, 200, JSON.stringify(one.body))
  const two = await alone(m, () => send(me, 'Mine', b0))
  assert.equal(two.status, 409)
  assert.deepEqual([two.body.conflicts[0].yours, two.body.conflicts[0].theirs, two.body.conflicts[0].by], ['Mine', 'Theirs', 'second@example.org'])
  assert.equal((await send(me, 'Mine', two.body.conflicts[0].base)).status, 200, 'after looking, one may go on')

  // the museum's own studio saves it: the waiting change no longer fits
  const mine = (await get(m, '/changes?mine=1')).body.items[0], ex = HOME[m], col = m === 'stone' ? 'objects' : 'artworks', now = (await db.one<{ json: object }>("SELECT json FROM content_items WHERE exhibition_id = $1 AND collection = $2 AND id = 'a2'", [ex, col]))!.json
  await item(db, ex, col, 'a2', { ...now, title: 'From the studio' }, 2, new Date().toISOString(), 'studio@example.org')
  const was = theirs((await photograph(db))[m]), p = await alone(m, () => publish(me, m, [mine.id]))
  assert.equal(p.status, 409)
  assert.deepEqual([p.body.conflicts[0].yours, p.body.conflicts[0].theirs, p.body.conflicts[0].by], ['Mine', 'From the studio', 'studio@example.org'])
  assert.deepEqual(theirs((await photograph(db))[m]), was)
  const w = await alone(m, () => ask('DELETE', `/museums/${m}/changes/${mine.id}`, me))
  assert.equal(w.status, 200)
})

for (const [m, path, bad] of [['clay', 'description', 'FORBIDDEN'], ['stone', 'material', 'Old ivory']] as const) test(`${m}: one record its own checks refuse stops the whole publication`, async () => {
  const type = WORK[m], a = await change(me, m, type, 'a1', 'title', 'Good'), b = await change(me, m, type, 'a2', path, bad)
  assert.equal(b.status, 200, JSON.stringify(b.body))
  const ids = [a, b].map((x) => x.body.changes[0].id), was = await photograph(db)
  const c = await ask('POST', `/museums/${m}/check`, me, { ids })
  assert.equal(c.body.ok, false); assert.equal(c.body.problems.find((x: { level: string }) => x.level === 'block').field, path)
  const p = await publish(me, m, ids)
  assert.equal(p.status, 422); assert.equal(p.body.problems[0].on, 'a2')
  assert.deepEqual(await photograph(db), was, 'nothing at all is written')
  for (const id of ids) await ask('DELETE', `/museums/${m}/changes/${id}`, me)
})

test('what the museum refuses in one field is refused at once, with its words', async () => {
  const r = await change(me, 'stone', 'sculpture', 'a1', 'height', 40)
  assert.equal(r.status, 400); assert.equal(r.body.field, 'height'); assert.equal(r.body.message, 'This must be between 0.1 and 8.')
  assert.equal((await change(me, 'stone', 'sculpture', 'a1', 'nonsense', 1)).status, 400)
})

test('a stone release holds only what was published: somebody’s unfinished studio work stays out', async () => {
  const now = (await db.one<{ json: object }>("SELECT json FROM content_items WHERE exhibition_id = 'stone-mountain' AND collection = 'objects' AND id = 'a3'"))!.json
  await item(db, 'stone-mountain', 'objects', 'a3', { ...now, title: 'Not ready' }, 3, new Date().toISOString(), 'studio@example.org')
  const c = await change(me, 'stone', 'sculpture', 'a1', 'title', 'Out it goes'), p = await publish(me, 'stone', [c.body.changes[0].id])
  assert.equal(p.status, 200, JSON.stringify(p.body))
  const titles = (await visitors('stone')).map((x) => x.title)
  assert.ok(titles.includes('Out it goes')); assert.ok(!titles.includes('Not ready'))
  // a change to that very piece takes the studio's along, and says so before
  const d = await change(me, 'stone', 'sculpture', 'a3', 'text', 'Words')
  assert.ok((await ask('POST', '/museums/stone/check', me, { ids: [d.body.changes[0].id] })).body.problems.some((x: { level: string; on: string }) => x.level === 'warn' && x.on === 'a3'))
  await ask('DELETE', `/museums/stone/changes/${d.body.changes[0].id}`, me)
})

test('a hold: a curator cannot lift it, an editor says who confirmed it, and putting back never lifts it', async () => {
  const curator = await signIn(db, 'curator@example.org')
  await grant(db, 'curator@example.org', 'stone', 'curator')
  const h = await change(me, 'stone', 'sculpture', 'a1', 'held', true), p = await publish(me, 'stone', [h.body.changes[0].id])
  assert.equal(p.status, 200, JSON.stringify(p.body))
  assert.ok(!(await visitors('stone')).some((x) => x.id === 'a1'))
  const lift = await change(curator, 'stone', 'sculpture', 'a1', 'held', false)
  assert.equal(lift.status, 403); assert.equal(lift.body.field, 'held')
  const back = await ask('POST', `/museums/stone/batches/${p.body.number - 1}/back`, me)
  assert.ok(!(await visitors('stone')).some((x) => x.id === 'a1'), `still held (${back.status})`)
})

for (const m of ['clay', 'stone']) test(`${m}: a proposal, a planned publication, and one that is called off`, async () => {
  const type = WORK[m], q = await alone(m, () => ask('POST', `/museums/${m}/changes`, me, { proposal: true, why: 'Better', edits: [{ type, id: 'a2', path: 'title', value: 'Proposed', base: 'x~0' }] }))
  assert.equal(q.status, 409, 'a proposal needs a true base too')
  const b = await base(me, m, type, 'a2'), send = () => ask('POST', `/museums/${m}/changes`, me, { proposal: true, edits: [{ type, id: 'a2', path: 'title', value: 'Proposed', base: b }] })
  const x = await send(), id = x.body.changes[0].id
  assert.equal(x.body.changes[0].state, 'proposed')
  assert.equal((await publish(me, m, [id])).status, 409, 'a proposal is not published')
  const t = await alone(m, () => ask('POST', `/museums/${m}/changes/decide`, me, { ids: [id], take: true }))
  assert.equal(t.status, 200, JSON.stringify(t.body))
  const ids = [t.body.changes[0].id], soon = new Date(Date.now() + 3600_000).toISOString(), was = await visitors(m)
  const plan = await alone(m, () => publish(me, m, ids, { at: soon }))
  assert.equal(plan.body.state, 'planned', JSON.stringify(plan.body)); assert.deepEqual(await visitors(m), was)
  // what already has its day is no longer among what one could publish, and is not counted there
  const open = async () => (await ask('GET', `/museums/${m}/changes?state=draft&planned=0`, me)).body, all = async () => (await ask('GET', `/museums/${m}/changes?state=draft`, me)).body.items.find((x: { id: number }) => x.id === ids[0]), waits = async () => (await ask('GET', `/museums/${m}`, me)).body.counts.drafts
  const left = await waits(); assert.ok(!(await open()).items.some((x: { id: number }) => x.id === ids[0])); assert.equal((await open()).total, left); assert.equal((await all()).planned, soon)
  const off = await alone(m, () => ask('DELETE', `/museums/${m}/batches/${plan.body.number}`, me))
  assert.ok((await open()).items.some((x: { id: number }) => x.id === ids[0])); assert.equal((await open()).total, left + 1); assert.equal(await waits(), left + 1); assert.equal((await all()).planned, undefined)
  assert.equal(off.body.state, 'cancelled')
  const again = await publish(me, m, ids, { at: soon })
  assert.equal(again.status, 200)
  process.env.CRON_SECRET = 'the-word'
  assert.equal((await ask('GET', '/cron')).status, 401)
  assert.deepEqual((await ask('GET', '/cron', 'Bearer the-word')).body.items, [], 'not yet')
  await db.run("UPDATE sd_batches SET planned_for = '2026-01-01T00:00:00Z' WHERE museum = $1 AND number = $2", [m, again.body.number])
  const out = await alone(m, () => ask('GET', '/cron', 'Bearer the-word'))
  assert.equal(out.body.items[0].state, 'published', JSON.stringify(out.body))
  assert.ok((await visitors(m)).some((y) => y.title === 'Proposed'))
})

test('a planned publication says at once that it cannot go out, when something in it was changed afterwards', async () => {
  const c = await change(me, 'clay', 'artwork', 'a2', 'title', 'For tomorrow'), p = await publish(me, 'clay', [c.body.changes[0].id], { at: new Date(Date.now() + 3600_000).toISOString() }), n = p.body.number
  const one = async () => (await ask('GET', '/museums/clay/batches', me)).body.items.find((b: { number: number }) => b.number === n)
  assert.equal((await one()).overtaken, undefined)
  await change(me, 'clay', 'artwork', 'a2', 'title', 'Another thought'); assert.equal((await one()).overtaken, true)
  const off = await ask('DELETE', `/museums/clay/batches/${n}`, me); assert.equal(off.body.state, 'cancelled'); assert.equal((await one()).overtaken, undefined)
  for (const x of (await ask('GET', '/museums/clay/changes?state=draft', me)).body.items) await ask('DELETE', `/museums/clay/changes/${x.id}`, me)
})

test('a planned publication fails, and says why, when its person may no longer publish', async () => {
  const editor = await signIn(db, 'leaver@example.org')
  await grant(db, 'leaver@example.org', 'clay', 'editor')
  const c = await change(editor, 'clay', 'artwork', 'a1', 'title', 'Too late'), p = await publish(editor, 'clay', [c.body.changes[0].id], { at: new Date(Date.now() + 60_000).toISOString() })
  await db.run("DELETE FROM sd_grants WHERE pattern = 'leaver@example.org'")
  await db.run("UPDATE sd_batches SET planned_for = '2026-01-01T00:00:00Z' WHERE museum = 'clay' AND number = $1", [p.body.number])
  const was = theirs((await photograph(db)).clay), out = await ask('GET', '/cron', 'Bearer the-word')
  assert.equal(out.body.items[0].state, 'failed'); assert.match(out.body.items[0].why, /may no longer publish/)
  assert.deepEqual(theirs((await photograph(db)).clay), was)
})

test('who may not publish, or not there, cannot', async () => {
  const curator = await signIn(db, 'curator@example.org')
  const c = await change(curator, 'stone', 'sculpture', 'a2', 'text', 'By a curator')
  assert.equal(c.status, 200, JSON.stringify(c.body))
  assert.equal((await publish(curator, 'stone', [c.body.changes[0].id])).status, 403)
  assert.equal((await change(curator, 'stone', 'opening', 'opening', 'hour', 'night')).status, 403, 'a setting')
  assert.equal((await change(curator, 'clay', 'artwork', 'a1', 'title', 'x')).status, 404, 'another museum')
  assert.equal((await ask('POST', '/museums/clay/publish', me, { ids: [c.body.changes[0].id], digest: 'x' })).status, 404, 'a change of another museum')
})

test('a whole check that takes long: the answer is 202, the publication is seen being checked, and then it is out, once', async () => {
  setPatience(0)
  try {
    const c = await change(me, 'stone', 'sculpture', 'a3', 'title', 'After a long check'), ids = [c.body.changes[0].id], look = () => ask('POST', '/museums/stone/check', me, { ids })
    const k = await look()
    assert.deepEqual([k.body.whole, k.body.ok], [false, true])
    const [a, b] = await Promise.all([1, 2].map(() => ask('POST', '/museums/stone/publish', me, { ids, digest: k.body.digest })))
    const first = a.status < 300 ? a : b, second = first === a ? b : a
    assert.deepEqual([first.status, first.body.state, first.body.checking, second.status], [202, 'planned', true, 409], JSON.stringify([a.body, b.body]))
    const done = await settled(me, 'stone', first)
    assert.deepEqual([done.status, done.body.number, done.body.checking], [200, first.body.number, false], JSON.stringify(done.body))
    assert.equal((await ask('GET', '/museums/stone/records/sculpture/a3', me)).body.published.title, 'After a long check')
    // putting back goes the same way
    const title = async () => (await ask('GET', '/museums/stone/records/sculpture/a3', me)).body.published.title, next = await change(me, 'stone', 'sculpture', 'a3', 'title', 'Soon gone')
    assert.equal((await publish(me, 'stone', [next.body.changes[0].id])).status, 200)
    assert.equal(await title(), 'Soon gone')
    await db.run('DELETE FROM sd_checks')
    const back = await ask('POST', `/museums/stone/batches/${first.body.number}/back`, me)
    assert.deepEqual([back.status, back.body.checking], [202, true], JSON.stringify(back.body))
    const out = await settled(me, 'stone', back)
    assert.deepEqual([out.status, out.body.restored], [200, first.body.number], JSON.stringify(out.body))
    assert.equal(await title(), 'After a long check')
  } finally { setPatience(2500) }
})

test('the last publication is undone in its own exhibition, though the one before was of another', async () => {
  await db.run("INSERT INTO exhibitions (id, slug, title, subtitle, status, is_default, theme, exhibition_text, welcome, sort, created_at, updated_at, site) SELECT 'clay-monsoon', 'monsoon', 'Monsoon', '', 'published', 0, theme, exhibition_text, welcome, 1, created_at, updated_at, site FROM exhibitions WHERE id = $1", [HOME.clay])
  await item(db, 'clay-monsoon', 'artworks', 'm1', { title: 'Before', description: 'A story' })
  const title = async (ex: string, id: string) => (await db.one<{ json: { title: string } }>("SELECT json FROM content_items WHERE exhibition_id = $1 AND collection = 'artworks' AND id = $2", [ex, id]))!.json.title
  const rec = async (ex: string, id: string, value: string) => { const b = (await get('clay', `/records/artwork/${id}?exhibition=${ex}`)).body.base, c = await ask('POST', '/museums/clay/changes', me, { edits: [{ type: 'artwork', id, path: 'title', value, base: b, exhibition: ex }] }); assert.equal(c.status, 200, JSON.stringify(c.body)); const p = await publish(me, 'clay', [c.body.changes[0].id]); assert.equal(p.status, 200, JSON.stringify(p.body)); return p.body }
  const one = await rec(HOME.clay, 'a2', 'Of the first'), two = await rec('clay-monsoon', 'm1', 'Of the monsoon')
  assert.deepEqual([one.exhibition, two.exhibition], [HOME.clay, 'clay-monsoon'])
  const back = await settled(me, 'clay', await ask('POST', `/museums/clay/batches/${one.number}/back?exhibition=${two.exhibition}`, me))
  assert.equal(back.status, 200, JSON.stringify(back.body))
  assert.deepEqual([await title('clay-monsoon', 'm1'), await title(HOME.clay, 'a2')], ['Before', 'Of the first'])
})

test('search says in which field the words stand, and nothing of it when they are in the title', async () => {
  const hit = async (q: string) => (await ask('GET', `/search?museum=clay&q=${encodeURIComponent(q)}`, me)).body.items.find((x: { kind: string; id: string }) => x.kind === 'record' && x.id === 'a2')
  assert.equal((await hit('a story')).field, 'description'); assert.equal((await hit('Of the first')).field, undefined)
})
