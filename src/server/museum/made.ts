/**
 * Museums made here. They have no repository: their description lies in `sd_museums.manifest`, their records in `sd_values`,
 * and a visitors' program reads what is published at /api/v1/museums/<id>. None of it touches a table of the other museums.
 */
import 'server-only'
import { Manifest, type ContentType, type Field, type Item } from '@/shared/manifest'
import type { PublicMuseum } from '@/shared/types'
import type { Call } from '../api/call'
import { config } from '../config'
import { json, nowIso, type Q } from '../db'
import { bad, clash, notAllowed, notFound } from '../errors'
import { actorOf, log } from './log'
import { apply, byRecord, lockMuseum, openChanges } from './drafts'
import { same, titleOf } from './paths'
import { plainGate } from './plain'
import { tryClean } from './records'
import { findMuseum, KNOWN, MUSEUM_ID, museums, type MuseumInfo } from './registry'
import { readAll } from './stores'

/** What is wrong with a description beyond its shape: names that lead nowhere, and places it may not write to. */
function sound(m: Manifest, id: string): Manifest {
  const no = (field: string, message: string) => bad(message, field)
  if (m.id !== id) return no('id', 'The short name of a museum cannot be changed.')
  if (m.source || m.publishing || m.exhibitions.length || m.settings.length || m.links.length) return no('manifest', 'A museum made here has no repository, releases, exhibitions, settings or links read by a program.')
  const twice = (list: string[], where: string, what: string) => { const d = list.find((x, i) => list.indexOf(x) !== i); if (d !== undefined) no(where, `There are two ${what} called “${d}”.`) }
  twice(m.types.map((t) => t.id), 'types', 'kinds of record'); twice(m.rooms.map((r) => r.id), 'rooms', 'rooms'); twice(m.stands.map((s) => s.id), 'stands', 'places'); twice(m.levels.map((l) => l.id), 'levels', 'floors')
  const types = new Set(m.types.map((t) => t.id)), rooms = new Set(m.rooms.map((r) => r.id)), levels = new Set(m.levels.map((l) => l.id))
  for (const [i, t] of m.types.entries()) {
    const at = `types[${i}]`, s = t.store, paths = new Set(t.fields.map((f) => f.path))
    if (s.table !== 'sd_values' || s.key !== t.id || t.of !== 'museum' || t.shows !== 'at-once') return no(`${at}.store`, `“${t.name}” has to be kept in this museum’s own place.`)
    // the same path twice only where the record's kind says which of them holds
    twice(t.fields.filter((f) => !f.when).map((f) => f.path), `${at}.fields`, 'fields')
    for (const [j, f] of t.fields.entries()) {
      const on = `${at}.fields[${j}]`
      if (f.path === 'id' || !/^[A-Za-z_][\w-]*(\[\])?(\.([A-Za-z_][\w-]*(\[\])?|\*))*$/.test(f.path) || /(^|[.\]])(__proto__|prototype|constructor)($|[.[])/.test(f.path)) return no(`${on}.path`, `“${f.path}” cannot be the name of a field.`)
      const list = f.path.lastIndexOf('[]')
      if (list >= 0 && t.fields.find((x) => x.path === f.path.slice(0, list))?.control !== 'list') return no(`${on}.path`, `“${f.path}” is in a list that is not there.`)
      if (f.control === 'choice' && !f.options?.length) return no(`${on}.options`, `“${f.label}” needs something to choose from.`)
      if (f.control === 'item' && (!f.to || !types.has(f.to))) return no(`${on}.to`, `“${f.label}” leads to a kind of record that is not there.`)
      if (f.when && !paths.has(f.when.path)) return no(`${on}.when`, `“${f.label}” depends on a field that is not there.`)
      if (f.min !== undefined && f.max !== undefined && f.min > f.max) return no(`${on}.min`, `“${f.label}”: the least is more than the most.`)
    }
    for (const k of ['titlePath', 'picturePath', 'roomPath', 'standPath'] as const) if (t[k] !== undefined && !paths.has(t[k])) return no(`${at}.${k}`, `“${t[k]}” is not a field of “${t.name}”.`)
  }
  for (const r of m.rooms) if (!levels.has(r.level)) return no('rooms', `“${r.name}” is on a floor that is not there.`)
  for (const s of m.stands) if (!rooms.has(s.room)) return no('stands', `The place “${s.id}” is in a room that is not there.`)
  for (const d of m.doors) if (d.between.some((x) => !rooms.has(x))) return no('doors', 'A door leads to a room that is not there.')
  return m
}
export function readManifest(v: unknown, id: string): Manifest {
  const r = Manifest.safeParse(v)
  if (!r.success) { const i = r.error.issues[0]; return bad(i.message, i.path.reduce<string>((a, p) => (typeof p === 'number' ? `${a}[${p}]` : a ? `${a}.${String(p)}` : String(p)), '') || 'manifest') }
  return sound(r.data, id)
}

/** What a new museum takes from one that exists: kinds of record, rooms and places. Not what only that museum's program knows, and no work. */
function copyOf(from: Manifest, id: string, name: string, craft: string): unknown {
  const field = ({ readBy: _r, inherited: _i, ...f }: Field) => f
  // an exhibition is a row of the shared tables: a museum made here has none
  const taken = from.types.filter((t) => !(t.store.table === 'exhibitions' && t.store.column === '*')), ids = new Set(taken.map((t) => t.id))
  const type = ({ bundled: _b, kept: _k, ...t }: ContentType) => {
    const fields = t.fields.map(field).filter((f) => f.control !== 'item' || (f.to && ids.has(f.to))), paths = new Set(fields.map((f) => f.path))
    const has = (k: 'titlePath' | 'picturePath' | 'roomPath' | 'standPath') => (t[k] !== undefined && paths.has(t[k]) ? { [k]: t[k] } : {}), { titlePath: _1, picturePath: _2, roomPath: _3, standPath: _4, ...rest } = t
    return { ...rest, ...has('titlePath'), ...has('picturePath'), ...has('roomPath'), ...has('standPath'), fields: fields.map(({ when, ...f }) => (when && paths.has(when.path) ? { ...f, when } : f)), store: { table: 'sd_values', key: t.id }, of: 'museum', shows: 'at-once' }
  }
  return {
    schema: 1, id, name, craft, state: 'draft', languages: from.languages, types: taken.map(type), levels: from.levels, rooms: from.rooms, doors: from.doors, standKinds: from.standKinds,
    stands: from.stands.map(({ reserved: _r, ...s }) => ({ ...s, fits: s.fits.filter((x) => ids.has(x)) })),
  }
}

export async function make(c: Call): Promise<MuseumInfo> {
  const b = await c.json(), text = (k: string, max: number, need: boolean) => { const v = b[k] ?? ''; return typeof v === 'string' && v.trim().length <= max && (v.trim() || !need) ? v.trim() : bad(`Between 1 and ${max} letters.`, k) }
  const id = typeof b.id === 'string' && MUSEUM_ID.test(b.id) ? b.id : bad('Small letters, digits and “-”, at most 60.', 'id'), name = text('name', 80, true), craft = text('craft', 60, false), address = text('address', 2000, false)
  if (address && !(URL.canParse(address) && /^https?:$/.test(new URL(address).protocol))) return bad('That is not an address.', 'address')
  let start: unknown = { schema: 1, id, name, craft, state: 'draft' }
  if (b.start !== undefined && b.start !== 'empty') {
    if (typeof b.start !== 'string' || !c.who.rights.in(b.start).rights.includes('read')) return notFound('There is no such museum to begin from.')
    const from = await findMuseum(c.db, b.start)
    start = copyOf(from.manifest ?? bad(from.why ?? 'It has no description yet.', 'start'), id, name, craft)
  }
  const manifest = readManifest(start, id)
  await c.db.tx(async (q) => {
    // its id is its name in every shared table too
    const taken = Object.hasOwn(KNOWN, id) || (await museums(q)).some((m) => m.id === id) || (await q.one('SELECT 1 FROM exhibitions WHERE site = $1 LIMIT 1', [id]))
    if (taken) return clash(`“${id}” is taken. Choose another short name.`)
    const n = await q.run("INSERT INTO sd_museums (id, name, craft, state, address, manifest, sort, created_by) VALUES ($1, $2, $3, 'draft', $4, $5, (SELECT coalesce(max(sort), 99) + 1 FROM sd_museums), $6) ON CONFLICT (id) DO NOTHING", [id, name, craft, address || null, json(manifest), c.who.person.email])
    if (n !== 1) return clash(`“${id}” is taken. Choose another short name.`)
    await log(q, id, actorOf(c.who, id), 'museum', `Made the museum “${name}”`)
  })
  c.status = 201
  return findMuseum(c.db, id)
}

/** Changes what a museum made here is made of. `was`: the description as it was loaded, so that two people do not undo each other. */
export async function describe(c: Call, manifest: unknown, was: unknown): Promise<void> {
  if (!c.access.rights.includes('types')) return notAllowed()
  const m = c.museum
  await c.db.tx(async (q) => {
    await lockMuseum(q, m.id)
    const row = await q.one<{ manifest: unknown }>('SELECT manifest FROM sd_museums WHERE id = $1 FOR UPDATE', [m.id])
    if (!row?.manifest) return notFound('This museum was not made here.')
    const now = Manifest.parse(row.manifest), seen = Manifest.safeParse(was)
    if (!seen.success || !same({ ...seen.data, name: '', craft: '' }, { ...now, name: '', craft: '' })) return clash('Somebody changed what this museum is made of after you opened it. Please load it again.')
    const next = { ...readManifest(manifest, m.id), name: m.name, craft: m.craft, state: 'draft' as const }
    const usedBy = async (t: string, all: boolean) => (await q.one<{ n: number }>("SELECT (SELECT count(*) FROM sd_values WHERE museum = $1 AND scope = 'museum' AND (key = $2 OR starts_with(key, $2 || '/'))) + CASE WHEN $3 THEN (SELECT count(*) FROM sd_changes WHERE museum = $1 AND type = $2 AND state IN ('draft', 'proposed')) ELSE 0 END AS n", [m.id, t, all]))!.n
    for (const t of now.types) {
      const kept = next.types.find((x) => x.id === t.id)
      if ((!kept || kept.many !== t.many) && Number(await usedBy(t.id, true))) return clash(`There are still ${t.plural.toLowerCase()}. Delete them first.`)
    }
    for (const t of next.types) if (!now.types.some((x) => x.id === t.id) && Number(await usedBy(t.id, false))) return clash(`“${t.id}” is already the name of something kept for this museum.`)
    // records and drafts that were in order and would no longer be: nobody could save them again, and no screen would show why
    const before = plainGate(now), will = plainGate(next), waits = byRecord((await openChanges(q, m.id)).filter((x) => x.state === 'draft')), unfit: string[] = []
    for (const t of now.types) if (next.types.some((x) => x.id === t.id)) {
      const all = new Map((await readAll(q, { ...m, manifest: now }, t, null)).map((s) => [s.id, s.item]))
      for (const list of waits.values()) if (list[0].type === t.id) all.set(`${list[0].item} (draft)`, apply(t, list[0].item, all.get(list[0].item) ?? null, list))
      for (const item of all.values()) if (item && !tryClean(before, t, item, item).problem) { const p = tryClean(will, t, item, item).problem; if (p) unfit.push(`“${titleOf(t, item, item.id)}”: ${p.message}`) }
    }
    if (unfit.length) return clash(`${unfit.length} ${unfit.length === 1 ? 'record does' : 'records do'} not fit this any more. ${unfit.slice(0, 3).join(' ')}`)
    await q.run('UPDATE sd_museums SET manifest = $2, updated_at = $3 WHERE id = $1', [m.id, json(next), nowIso()])
    await log(q, m.id, actorOf(c.who, m.id), 'types', 'Changed what the museum is made of')
  })
}

/** GET /v1/museums/:id: open to all. Only a museum that is live, and only what is published. */
export async function open(c: Call): Promise<PublicMuseum> {
  const id = c.params.id, m = MUSEUM_ID.test(id) ? await findMuseum(c.db, id) : notFound('There is no such museum.')
  if (m.state !== 'live') return notFound('There is no such museum.')
  const card = { id: m.id, name: m.name, craft: m.craft, address: m.address, picture: m.picture?.startsWith('/') ? (config.address ? config.address + m.picture : null) : m.picture }
  c.headers.set('cache-control', 'private, max-age=60'); c.headers.set('access-control-allow-origin', '*')
  // the others answer for themselves, at their own address
  if (m.from !== 'here') return { ...card, content: null, rooms: null, stands: null, languages: null }
  const d = m.manifest!
  return { ...card, content: Object.fromEntries(await Promise.all(d.types.map(async (t) => [t.id, await shown(c.db, m, t)] as const))), rooms: d.rooms, stands: d.stands, languages: d.languages.filter((l) => l.shown) }
}
async function shown(q: Q, m: MuseumInfo, t: ContentType): Promise<Item[]> {
  const staff = t.fields.filter((f) => f.staffOnly).map((f) => f.path.split(/[.[]/)[0])
  return (await readAll(q, m, t, null)).map((s) => Object.fromEntries(Object.entries(s.item!).filter(([k]) => !staff.includes(k))) as Item)
}
