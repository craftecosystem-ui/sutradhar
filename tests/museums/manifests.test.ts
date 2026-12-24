import assert from 'node:assert/strict'
import test from 'node:test'
import { smallPictureOf } from '../../src/shared/manifest'
import { contentOf, manifestOf, MUSEUMS } from './read'

/** Every value in a record as the path a field would have: lists of groups as "stops[].t", everything else as it is. */
function* paths(v: unknown, at = ''): Generator<string> {
  if (Array.isArray(v) && v.some((x) => typeof x === 'object' && x !== null && !Array.isArray(x))) for (const x of v) yield* paths(x, `${at}[]`)
  else if (typeof v === 'object' && v !== null && !Array.isArray(v)) for (const [k, x] of Object.entries(v)) yield* paths(x, at ? `${at}.${k}` : k)
  else yield at
}

/** In the build's own content but in no field: each is told in `leftOver`. */
const LEFT: Record<string, string[]> = { 'hand-block': [], clay: [], stone: [] }

for (const id of MUSEUMS) test(`${id}: every value the build brings has a field, or is told as left over`, () => {
  const m = manifestOf(id), content = contentOf(id), left = new Set<string>()
  for (const t of m.types) {
    const known = new Set<string>(['id', ...(t.kept ?? []).map((k) => k.path)]), open: string[] = []
    for (const f of t.fields) {
      known.add(f.path)
      if (f.control === 'pairs' || f.control === 'json') open.push(`${f.path}.`, `${f.path}[]`)
      for (const l of f.translations?.languages ?? []) known.add(f.translations!.path.replace('{lang}', l))
    }
    for (const item of content[t.id] ?? []) for (const p of paths(item)) if (!known.has(p) && !open.some((o) => p.startsWith(o))) left.add(`${t.id}: ${p}`)
  }
  const told = m.leftOver.map((l) => l.what)
  assert.deepEqual([...left].filter((p) => !told.some((w) => p === w || p.startsWith(`${w}.`))).sort(), LEFT[id])
})

for (const id of [...MUSEUMS, 'metal']) test(`${id}: what the manifest points to is there`, () => {
  const m = manifestOf(id), rooms = new Set(m.rooms.map((r) => r.id)), levels = new Set(m.levels.map((l) => l.id)), types = new Map(m.types.map((t) => [t.id, t]))
  const once = (what: string, ids: string[]) => assert.equal(new Set(ids).size, ids.length, `${what} of ${id} named twice: ${ids.filter((x, i) => ids.indexOf(x) !== i).join(', ')}`)
  once('rooms', m.rooms.map((r) => r.id)); once('stands', m.stands.map((s) => s.id)); once('settings', m.settings.map((s) => s.id)); once('types', [...types.keys()])
  for (const r of m.rooms) assert.ok(levels.has(r.level), r.id)
  for (const d of m.doors) assert.ok(d.between.every((r) => rooms.has(r)), d.between.join())
  for (const s of m.stands) assert.ok(rooms.has(s.room) && m.standKinds.some((k) => k.id === s.kind) && s.fits.every((t) => types.has(t)), s.id)
  for (const t of m.types) {
    once(`fields of ${t.id}`, t.fields.map((f) => `${f.path} ${f.when?.in.join() ?? ''}`))
    for (const f of t.fields) {
      assert.ok(f.control !== 'choice' || f.options?.length, `${t.id}.${f.path}`)
      assert.ok(f.control !== 'item' || (f.to && types.has(f.to)), `${t.id}.${f.path}`)
      assert.ok(f.control !== 'slider' || (f.min !== undefined && f.max !== undefined), `${t.id}.${f.path}`)
    }
  }
  if (m.state === 'live') {
    const content = contentOf(id as (typeof MUSEUMS)[number])
    for (const s of m.settings) assert.ok(types.get(s.type)?.fields.some((f) => f.path === s.path) && (!s.item || content[s.type].some((x) => x.id === s.item)), s.id)
    for (const w of m.walks) for (const s of w.stops) {
      assert.ok(!s.room || rooms.has(s.room), `${w.id} ${s.id}`)
      if (s.shows) assert.ok(content[s.shows.type].some((x) => x.id === s.shows!.id), `${w.id} ${s.id} shows ${s.shows.id}`)
    }
  }
})

test('a work of the build has a small picture, anything else keeps its own', () => {
  for (const id of ['hand-block', 'clay'] as const) {
    const m = manifestOf(id)
    for (const a of contentOf(id).artworks) assert.match(smallPictureOf(m, a.image as string), /^\/artworks\/[\w-]+\.1024\.webp$/)
    for (const p of ['/uploads/a.jpg', 'https://example.org/artworks/a.jpg', '/artworks/a.png', '/artworks/x/../a.jpg', '/artworks/a.1024.webp', '/artworks/.jpg', '']) assert.equal(smallPictureOf(m, p), p)
  }
  assert.equal(smallPictureOf(manifestOf('stone'), '/artworks/a.jpg'), '/artworks/a.jpg')
})
