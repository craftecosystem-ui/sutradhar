/**
 * Records in the shared tables, for any museum. Every function takes the museum first and names it in every statement;
 * `content_items` has no column for it, so an exhibition is always looked up as the museum's own before its rows are touched.
 *
 * A write does what the museum's own server does: the row, its stamp, its history, its line in the log. It is only called
 * by publishing (publish.ts), inside a transaction that holds the museums' own locks.
 */
import 'server-only'
import { createHash } from 'node:crypto'
import type { ContentType, Item, Manifest } from '@/shared/manifest'
import { json, nowIso, stampAfter, type Param, type Q, type Tx } from '../db'
import { bad, clash, notFound } from '../errors'
import { isScope } from '@/shared/reach'
import { inBin, outOfBin, toBin } from './bin'
import { withBuilt } from './built'
import { isValue, rowsOf, VALUE, valuesOfMuseum, type ValueType } from './controls'
import { studioLog, type Actor } from './log'
import { same, stable, titleOf } from './paths'
import type { MuseumInfo } from './registry'

export interface Exhibition { id: string; slug: string; title: string; subtitle: string; status: 'draft' | 'published'; is_default: number; exhibition_text: unknown; sort: number; updated_at: string }
/** A record as it lies in the tables. `item` null: it is not there, and `stamp` is "new". */
export interface Stored {
  id: string
  item: Item | null
  /** Changes with every save. */
  stamp: string
  at: string | null
  by: string | null
  sort: number
  /** The copy visitors get, where the row keeps one of its own (`shows: 'own'`); undefined: there is none. */
  live?: Item | null
  /** The museum's build brings it, and there is no row here yet. */
  built?: true
}
export type Op = 'create' | 'update' | 'delete' | 'restore'
export const NEW = 'new'
const none = (id: string): Stored => ({ id, item: null, stamp: NEW, at: null, by: null, sort: 0 })
const hash = (v: unknown) => `h:${createHash('sha256').update(stable(v)).digest('hex').slice(0, 20)}`

/** The museum's own exhibition, by id or slug; left out: its default one. */
export async function exhibitionOf(q: Q, museum: string, idOrSlug?: string | null): Promise<Exhibition> {
  const x = idOrSlug
    ? await q.one<Exhibition>('SELECT * FROM exhibitions WHERE site = $1 AND (id = $2 OR slug = $2) ORDER BY CASE WHEN id = $2 THEN 0 ELSE 1 END LIMIT 1', [museum, idOrSlug])
    : await q.one<Exhibition>('SELECT * FROM exhibitions WHERE site = $1 ORDER BY is_default DESC, sort, created_at LIMIT 1', [museum])
  return x ?? notFound(idOrSlug ? 'There is no such exhibition in this museum.' : 'This museum has no exhibition yet.')
}
/** The default one; null: the museum has none yet. */
export const firstExhibition = async (q: Q, museum: string): Promise<string | null> => (await q.one<{ id: string }>('SELECT id FROM exhibitions WHERE site = $1 ORDER BY is_default DESC, sort, created_at LIMIT 1', [museum]))?.id ?? null
export const typesOf = (m: MuseumInfo): Manifest => m.manifest ?? bad(m.why ?? 'This museum has no description yet.')
export function typeIn(m: MuseumInfo, id: string): ContentType {
  return typesOf(m).types.find((t) => t.id === id) ?? (id === VALUE ? valuesOfMuseum(m) : null) ?? notFound(`${m.name} has no kind of record called “${id}”.`)
}

const FLAGS = new Set(['verified', 'placeholder', 'is_default', 'archived'])
const fromColumn = (col: string, v: unknown) => (FLAGS.has(col) ? Number(v) === 1 : v)
const toColumn = (col: string, v: unknown): Param => (FLAGS.has(col) ? (v === true ? 1 : 0) : v === undefined || v === null ? (col === 'sort' ? 0 : '') : typeof v === 'object' ? json(v) : (v as Param))
const column = (c: string) => (/^[a-z_]{1,40}$/.test(c) ? c : bad(`“${c}” is not a column.`))

/** Rows of a collection that belong to this type: those of its kind, or those of no kind another type has. */
function mine(m: Manifest, t: ContentType): (kind: unknown) => boolean {
  const s = t.store
  if (s.table !== 'content_items') return () => true
  if (s.kind) return (k) => k === s.kind
  const others = new Set(m.types.flatMap((x) => (x.store.table === 'content_items' && x.store.collection === s.collection && x.store.kind ? [x.store.kind] : [])))
  return (k) => !others.has(k as string)
}
const valueKey = (key: string, t: ContentType, ex: string | null) => [key, ...(ex ? [ex] : []), ...(t.many ? [''] : [])].join('/')
const hasTable = async (q: Q, name: string) => !!(await q.one<{ t: string | null }>('SELECT to_regclass($1)::text AS t', [name]))?.t

/** Every record of a type, in the museum's order. `ex`: the exhibition's id, for a type that belongs to one. */
export async function readAll(q: Q, museum: MuseumInfo, t: ContentType, ex: string | null): Promise<Stored[]> { return withBuilt(q, museum, t, ex, await read(q, museum, t, ex, null, false), null) }
export async function readOne(q: Q, museum: MuseumInfo, t: ContentType, ex: string | null, id: string, lock = false): Promise<Stored> {
  const one = t.many ? id : t.id
  return (await withBuilt(q, museum, t, ex, await read(q, museum, t, ex, one, lock), one))[0] ?? none(one)
}

/** Every line of the ledger is there, with a value of its own or without. */
async function readValues(q: Q, m: MuseumInfo, t: ValueType, id: string | null, lock: boolean): Promise<Stored[]> {
  const rows = (await q.query<{ scope: string; key: string; json: unknown; updated_at: string; updated_by: string | null }>(`SELECT scope, key, json, updated_at, updated_by FROM sd_values WHERE museum = $1${id === null ? '' : ' AND key = $2'} ORDER BY updated_at, scope${lock ? ' FOR UPDATE' : ''}`, [m.id, ...(id === null ? [] : [id])])).filter((r) => isScope(r.scope) && t.lines.has(r.key))
  const by = Map.groupBy(rows, (r) => r.key)
  return (id === null ? [...t.lines.keys()] : t.lines.has(id) ? [id] : []).map((x) => {
    const own = by.get(x) ?? [], last = own.at(-1), item: Item = { id: x, ...Object.fromEntries(own.map((r) => [r.scope, r.json])) }
    return { id: x, item, stamp: hash(item), at: last?.updated_at ?? null, by: last?.updated_by ?? null, sort: 0 }
  })
}
async function writeValue(q: Tx, m: MuseumInfo, w: Write, actor: Actor): Promise<string> {
  const next: Item = w.next ?? { id: w.id }, at = stampAfter(w.stored.at), now = rowsOf(w.id, next)
  for (const r of rowsOf(w.id, w.stored.item)) if (!now.some((x) => x.scope === r.scope)) await q.run('DELETE FROM sd_values WHERE museum = $1 AND scope = $2 AND key = $3', [m.id, r.scope, w.id])
  for (const r of now) if (!same(r.json, w.stored.item?.[r.scope])) await q.run('INSERT INTO sd_values (museum, scope, key, json, updated_by, updated_at) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (museum, scope, key) DO UPDATE SET json = excluded.json, updated_by = excluded.updated_by, updated_at = excluded.updated_at', [m.id, r.scope, w.id, json(r.json), actor.email, at])
  return (await readValues(q, m, w.type as ValueType, w.id, false))[0]?.stamp ?? NEW
}

async function read(q: Q, museum: MuseumInfo, t: ContentType, ex: string | null, id: string | null, lock: boolean): Promise<Stored[]> {
  if (isValue(t)) return readValues(q, museum, t, id, lock)
  const s = t.store, site = museum.id, forUpdate = lock ? ' FOR UPDATE' : ''
  if (s.table === 'content_items') {
    const row = t.many ? id : (s.id ?? t.id), is = mine(typesOf(museum), t)
    const rows = await q.query<{ id: string; json: Item; updated_at: string; updated_by: string | null; sort: number }>(
      `SELECT ci.id, ci.json, ci.updated_at, ci.updated_by, ci.sort FROM content_items ci JOIN exhibitions e ON e.id = ci.exhibition_id
       WHERE e.site = $1 AND ci.exhibition_id = $2 AND ci.collection = $3${row === null ? '' : ' AND ci.id = $4'} ORDER BY ci.sort, ci.id${lock ? ' FOR UPDATE OF ci' : ''}`, [site, ex, s.collection, ...(row === null ? [] : [row])])
    return rows.filter((r) => !t.many || is(r.json.kind)).map((r) => ({ id: t.many ? r.id : t.id, item: { ...r.json, id: t.many ? r.id : t.id }, stamp: r.updated_at, at: r.updated_at, by: r.updated_by, sort: r.sort }))
  }
  if (s.table === 'exhibitions' && s.column !== '*') {
    const wrap = 'wrap' in s ? s.wrap : undefined
    const r = await q.one<{ v: unknown; updated_at: string }>(`SELECT ${column(s.column)} AS v, updated_at FROM exhibitions WHERE site = $1 AND id = $2${forUpdate}`, [site, ex])
    if (!r || r.v === null || (wrap && Array.isArray(r.v) && !r.v.length)) return []
    return [{ id: t.id, item: { ...(wrap ? { [wrap]: r.v } : (r.v as object)), id: t.id }, stamp: hash(r.v), at: r.updated_at, by: null, sort: 0 }]
  }
  if (s.table === 'exhibitions') {
    const cols = Object.entries(s.columns).map(([k, c]) => [k, column(c)] as const), row = t.many ? id : ex
    const rows = await q.query<Record<string, unknown> & { id: string; updated_at: string; sort: number }>(`SELECT * FROM exhibitions WHERE site = $1${row === null ? '' : ' AND id = $2'} ORDER BY is_default DESC, sort, created_at${forUpdate}`, [site, ...(row === null ? [] : [row])])
    return rows.map((r) => {
      const item = { ...Object.fromEntries(cols.map(([k, c]) => [k, fromColumn(c, r[c])])), id: t.many ? r.id : t.id }
      return { id: item.id, item, stamp: hash(item), at: r.updated_at, by: null, sort: r.sort }
    })
  }
  if (s.table === 'artisans') {
    const rows = await q.query<Record<string, unknown> & { id: string; updated_at: string; sort: number }>(`SELECT * FROM artisans WHERE site = $1${id === null ? '' : ' AND id = $2'} ORDER BY sort, name${forUpdate}`, [site, ...(id === null ? [] : [id])])
    return rows.map((r) => ({ id: r.id, item: { ...Object.fromEntries(Object.entries(s.columns).map(([k, c]) => [k, fromColumn(c, r[column(c)])])), id: r.id }, stamp: r.updated_at, at: r.updated_at, by: null, sort: r.sort }))
  }
  if (s.table === 'market_listings') {
    if (!(await hasTable(q, 'market_listings'))) return []
    const rows = await q.query<{ id: string; draft: Item; live: Item | null; archived: number; sort: number; updated_at: string; updated_by: string | null }>(`SELECT id, draft, live, archived, sort, updated_at, updated_by FROM market_listings WHERE site = $1${id === null ? ' AND archived = 0' : ' AND id = $2'} ORDER BY sort, id${forUpdate}`, [site, ...(id === null ? [] : [id])])
    // an archived one is in the trash: not there, but its stamp still tells two writers apart
    return rows.map((r) => ({ id: r.id, item: r.archived ? null : { ...r.draft, id: r.id }, stamp: r.archived ? NEW : r.updated_at, at: r.updated_at, by: r.updated_by, sort: r.sort, live: r.live && { ...r.live, id: r.id } }))
  }
  const base = valueKey(s.key, t, ex)
  const rows = await q.query<{ key: string; json: Item; updated_at: string; updated_by: string | null }>(`SELECT key, json, updated_at, updated_by FROM sd_values WHERE museum = $1 AND scope = 'museum' AND ${t.many && id === null ? 'starts_with(key, $2)' : 'key = $2'} ORDER BY key${forUpdate}`, [site, t.many && id !== null ? base + id : base])
  return rows.map((r) => { const rid = t.many ? r.key.slice(base.length) : t.id; return { id: rid, item: { ...r.json, id: rid }, stamp: r.updated_at, at: r.updated_at, by: r.updated_by, sort: 0 } })
}

/** The museums' own lock on one item (contentStore.ts there): their studio waits for us, and we for it. */
export const ITEM_LOCK = 72_2602
export async function lockRecord(q: Tx, t: ContentType, ex: string | null, id: string) {
  if (t.store.table === 'content_items') await q.query('SELECT pg_advisory_xact_lock($1, hashtext($2))', [ITEM_LOCK, `${ex}/${t.store.collection}/${t.many ? id : (t.store.id ?? t.id)}`])
}

export interface Write { type: ContentType; exhibition: string | null; id: string; stored: Stored; next: Item | null; op: Op; /** What visitors get, when it is not `next`: only for taking words off. */ shown?: Item | null }
const SINGULAR: Record<string, string> = { artworks: 'artwork', exhibits: 'exhibit', infographics: 'infographic', videos: 'video', objects: 'object' }
const VERB: Record<Op, string> = { create: 'Added', update: 'Saved', delete: 'Deleted', restore: 'Restored an earlier version of' }
const REVISIONS_KEPT = 100, LISTING_REVISIONS_KEPT = 50

/** Writes one record as the museum itself would. Returns its new stamp. `next` has been through the museum's gate. */
export async function write(q: Tx, museum: MuseumInfo, w: Write, actor: Actor, via: { batch: number }): Promise<string> {
  const s = w.type.store
  if (isValue(w.type)) return writeValue(q, museum, w, actor)
  if (s.table === 'content_items') return writeItem(q, museum, w, s, actor, via)
  if (s.table === 'exhibitions') return s.column === '*' ? writeExhibition(q, museum, w, s.columns, actor) : writeText(q, museum, w, s, actor)
  if (s.table === 'artisans') return writeMaker(q, museum, w, s.columns, actor)
  if (s.table === 'market_listings') return writeListing(q, museum, w, actor)
  const key = valueKey(s.key, w.type, w.exhibition) + (w.type.many ? w.id : ''), at = stampAfter(w.stored.at)
  if (w.next) await q.run("INSERT INTO sd_values (museum, scope, key, json, updated_by, updated_at) VALUES ($1, 'museum', $2, $3, $4, $5) ON CONFLICT (museum, scope, key) DO UPDATE SET json = excluded.json, updated_by = excluded.updated_by, updated_at = excluded.updated_at", [museum.id, key, json(w.next), actor.email, at])
  else await q.run("DELETE FROM sd_values WHERE museum = $1 AND scope = 'museum' AND key = $2", [museum.id, key])
  return w.next ? at : NEW
}

async function writeItem(q: Tx, museum: MuseumInfo, w: Write, s: { collection: string; id?: string; kind?: string }, actor: Actor, via: { batch: number }) {
  const row = w.type.many ? w.id : (s.id ?? w.type.id), at = stampAfter(w.stored.at), ex = w.exhibition, prev = w.stored.item
  const owned = 'EXISTS (SELECT 1 FROM exhibitions WHERE id = $1 AND site = $2)'
  if (w.next) {
    const text = json({ ...w.next, id: row }), n = w.stored.item && !w.stored.built
      ? await q.run(`UPDATE content_items SET json = $5, updated_at = $6, updated_by = $7 WHERE exhibition_id = $1 AND ${owned} AND collection = $3 AND id = $4`, [ex, museum.id, s.collection, row, text, at, actor.email])
      : await q.run(
        `INSERT INTO content_items (exhibition_id, collection, id, json, sort, updated_at, updated_by)
         SELECT $1::text, $3::text, $4::text, $5::jsonb, (SELECT coalesce(max(sort), -1) + 1 FROM content_items WHERE exhibition_id = $1 AND collection = $3), $6::timestamptz, $7::text WHERE ${owned}
         ON CONFLICT (exhibition_id, collection, id) DO NOTHING`, [ex, museum.id, s.collection, row, text, at, actor.email])
    if (n !== 1) return clash(`“${w.id}” is already used in this museum by something else. Choose another id.`)
  } else await q.run(`DELETE FROM content_items WHERE exhibition_id = $1 AND ${owned} AND collection = $3 AND id = $4`, [ex, museum.id, s.collection, row])
  const kept = w.next ? { ...w.next, id: row } : prev && { ...prev, id: row }
  await q.run('INSERT INTO content_revisions (site, exhibition_id, collection, item_id, op, json, actor_id, actor_email, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)', [museum.id, ex, s.collection, row, w.op, kept && json(kept), actor.id, actor.email, at])
  await q.run(
    `DELETE FROM content_revisions WHERE site = $1 AND exhibition_id = $2 AND collection = $3 AND item_id = $4 AND id <= (
       SELECT id FROM content_revisions WHERE site = $1 AND exhibition_id = $2 AND collection = $3 AND item_id = $4 ORDER BY id DESC LIMIT 1 OFFSET ${REVISIONS_KEPT})`, [museum.id, ex, s.collection, row])
  const title = titleOf(w.type, w.next ?? prev, w.id), word = s.kind ? w.type.name.toLowerCase() : (SINGULAR[s.collection] ?? w.type.name.toLowerCase())
  const lifted = prev?.held === true && w.next !== null && w.next.held !== true, held = !!prev && prev.held !== true && w.next?.held === true
  if (!w.type.many) await studioLog(q, museum.id, actor, { action: `${museum.id}.settings`, kind: 'exhibition', id: ex!, exhibition: ex, line: `Saved ${w.type.name.toLowerCase()}`, detail: { batch: via.batch } })
  else await studioLog(q, museum.id, actor, {
    action: lifted ? `${museum.id}.releaseHold` : `content.${w.op}`, kind: s.collection, id: row, exhibition: ex, detail: { batch: via.batch },
    line: lifted ? `Lifted the hold on “${title}”: ${String(w.next!.releaseNote ?? '')}` : held ? `Put “${title}” on hold` : w.op === 'restore' && !prev ? `Brought back ${word} “${title}”` : `${VERB[w.op]} ${word} “${title}”`,
  })
  return w.next ? at : NEW
}

const TEXTS: Record<string, [string, string]> = { exhibition_text: ['content.exhibitionText', 'Edited the gallery introduction of'], welcome: ['content.welcome', 'Edited the welcome text of'], tour: ['content.tour', 'Saved the tour of'] }
async function writeText(q: Tx, museum: MuseumInfo, w: Write, s: { column: string; wrap?: string }, actor: Actor) {
  const { id: _id, ...rest } = w.next ?? { id: '' }, list = s.wrap ? (rest as Record<string, unknown>)[s.wrap] : undefined
  let value: unknown = s.wrap ? (Array.isArray(list) && list.length ? list : null) : w.next && rest
  // the two texts may not be empty in the table; without one of its own the exhibition says nothing
  if (value === null && s.column !== 'tour') value = s.column === 'welcome' ? { title: '', body: '' } : {}
  const n = await q.run(`UPDATE exhibitions SET ${column(s.column)} = $3, updated_at = $4 WHERE id = $1 AND site = $2`, [w.exhibition, museum.id, value === null ? null : json(value), nowIso()])
  if (n !== 1) return notFound('There is no such exhibition in this museum.')
  const ex = await exhibitionOf(q, museum.id, w.exhibition), [action, line] = TEXTS[s.column] ?? ['content.text', 'Edited a text of']
  await studioLog(q, museum.id, actor, { action, kind: 'exhibition', id: ex.id, exhibition: ex.id, line: value === null ? `Went back to the bundled tour in “${ex.title}”` : `${line} “${ex.title}”` })
  return value === null ? NEW : hash(value)
}

const SLUG = /^[a-z0-9][a-z0-9-]{1,59}$/
async function writeExhibition(q: Tx, museum: MuseumInfo, w: Write, columns: Record<string, string>, actor: Actor) {
  const prev = w.stored.item, id = w.type.many ? w.id : w.exhibition!
  if (!w.next) return binExhibition(q, museum, id, actor)
  const next = w.next
  const by = Object.fromEntries(Object.entries(columns).map(([k, c]) => [column(c), next[k]])), title = String(by.title ?? '').trim()
  if (!title) return bad('Give it a title.', 'title')
  const slug = String(by.slug ?? id).toLowerCase()
  if (!SLUG.test(slug)) return bad('The web address has 2 to 60 small letters, digits and “-”.', 'slug')
  if (by.status !== undefined && by.status !== 'draft' && by.status !== 'published') return bad('It is a draft or published.', 'status')
  if (await q.one('SELECT 1 FROM exhibitions WHERE (slug = $1 OR id = $1) AND id <> $2', [slug, id])) return clash(`The web address “${slug}” is already used, here or in another museum.`)
  if (by.is_default === true && (by.status ?? 'draft') !== 'published') return clash('Publish the exhibition before visitors come to it first.')
  if (prev) {
    const now = await exhibitionOf(q, museum.id, id)
    if (Number(now.is_default) === 1 && by.status === 'draft') return clash('The exhibition visitors come to first cannot be hidden. Make another one the first before.')
    if (Number(now.is_default) === 1 && by.is_default === false) return clash('Visitors have to come to one exhibition first. Choose another one, and this one stops by itself.')
    if (Number(now.is_default) !== 1 && by.is_default === true) await makeFirst(q, museum, id, title, actor)
    const sets = Object.entries(columns).filter(([k, c]) => !['id', 'is_default', 'created_at', 'updated_at', 'site'].includes(c) && !same(prev[k], next[k]))
    const params: Param[] = [id, museum.id, nowIso(), ...sets.map(([k, c]) => (c === 'slug' ? slug : toColumn(c, next[k])))]
    await q.run(`UPDATE exhibitions SET updated_at = $3${sets.map(([, c], i) => `, ${column(c)} = $${i + 4}`).join('')} WHERE id = $1 AND site = $2`, params)
    if (sets.length) await studioLog(q, museum.id, actor, { action: 'exhibition.update', kind: 'exhibition', id, exhibition: id, line: `Edited “${now.title}” (${sets.map(([k]) => k).join(', ')})`, detail: { fields: sets.map(([k]) => k) } })
  } else {
    if (!SLUG.test(id)) return bad('The id of an exhibition has small letters, digits and “-”.', 'id')
    if (await q.one('SELECT 1 FROM exhibitions WHERE id = $1 OR slug = $1', [id])) return clash(`“${id}” is already used, here or in another museum.`)
    const old = await inBin(q, museum.id, 'exhibition', id)
    if (old) {
      if (w.op !== 'restore') return clash(`An exhibition “${old.title}” with this id lies in the bin. Put it back, or choose another id.`)
      await outOfBin(q, old)
      return writeExhibition(q, museum, { ...w, stored: await readOne(q, museum, w.type, w.exhibition, w.id) }, columns, actor)
    }
    if (w.op === 'restore') return clash('This exhibition was removed for good. Make a new one.')
    const at = nowIso(), subtitle = String(by.subtitle ?? '')
    await q.run(
      `INSERT INTO exhibitions (id, slug, title, subtitle, status, is_default, theme, exhibition_text, welcome, tour, sort, created_at, updated_at, site)
       VALUES ($1, $2, $3, $4, $5, 0, $6, $7, $8, NULL, (SELECT coalesce(max(sort), 0) + 1 FROM exhibitions WHERE site = $10), $9, $9, $10)`,
      [id, slug, title, subtitle, by.status === 'published' ? 'published' : 'draft', json(by.theme ?? {}), json({ kicker: '', title, subtitle, intro: '' }), json({ title: `Welcome to ${title}`, body: '' }), at, museum.id])
    await studioLog(q, museum.id, actor, { action: 'exhibition.create', kind: 'exhibition', id, exhibition: id, line: `Created exhibition “${title}”` })
    if (by.is_default === true) await makeFirst(q, museum, id, title, actor)
  }
  return (await readOne(q, museum, w.type, w.exhibition, w.id)).stamp
}

/** Its works, texts and releases go with it; its history and its visitors' figures stay where they are until it is removed for good. */
async function binExhibition(q: Tx, museum: MuseumInfo, id: string, actor: Actor) {
  const x = await exhibitionOf(q, museum.id, id)
  if (Number(x.is_default) === 1) return clash('Visitors come to this exhibition first. Make another one the first before.')
  // the museum's own studio does not delete it either: its program expects it
  if (typesOf(museum).exhibitions.some((e) => e.id === id && e.isDefault)) return clash('This exhibition holds what the museum was built with. It can be hidden, not deleted.')
  if (await q.one("SELECT 1 FROM sd_changes WHERE museum = $1 AND exhibition = $2 AND state IN ('draft', 'proposed') LIMIT 1", [museum.id, id])) return clash('Changes still wait in this exhibition. Publish them or take them back first.')
  const n = Number((await q.one<{ n: number }>('SELECT count(*) AS n FROM content_items WHERE exhibition_id = $1', [id]))!.n)
  await toBin(q, museum.id, actor, { kind: 'exhibition', item: id, title: x.title, says: `With ${n} ${n === 1 ? 'record' : 'records'}, their history and the figures of its visits.` }, [['id = $1 AND site = $2', [id, museum.id]], ['exhibition_id = $1', [id]]])
  await studioLog(q, museum.id, actor, { action: 'exhibition.delete', kind: 'exhibition', id, exhibition: id, line: `Put exhibition “${x.title}” and its ${n} items in Sutradhar’s bin`, detail: { items: n } })
  return NEW
}
async function makeFirst(q: Tx, museum: MuseumInfo, id: string, title: string, actor: Actor) {
  await q.run('UPDATE exhibitions SET is_default = 0 WHERE site = $1 AND is_default = 1 AND id <> $2', [museum.id, id])
  await q.run('UPDATE exhibitions SET is_default = 1 WHERE site = $1 AND id = $2', [museum.id, id])
  await studioLog(q, museum.id, actor, { action: 'exhibition.default', kind: 'exhibition', id, exhibition: id, line: `Made “${title}” the exhibition at /gallery` })
}

async function writeMaker(q: Tx, museum: MuseumInfo, w: Write, columns: Record<string, string>, actor: Actor) {
  const title = titleOf(w.type, w.next ?? w.stored.item, w.id), at = stampAfter(w.stored.at)
  if (!w.next) await q.run('DELETE FROM artisans WHERE id = $1 AND site = $2', [w.id, museum.id])
  else {
    const cols = Object.entries(columns).filter(([, c]) => !['id', 'site', 'created_at', 'updated_at'].includes(c)), vals = cols.map(([k, c]) => toColumn(c, w.next![k]))
    const n = await q.run(
      `INSERT INTO artisans (id, site, created_at, updated_at, ${cols.map(([, c]) => column(c)).join(', ')}) VALUES ($1, $2, $3, $3, ${cols.map((_, i) => `$${i + 4}`).join(', ')})
       ON CONFLICT (id) DO UPDATE SET updated_at = excluded.updated_at, ${cols.map(([, c]) => `${column(c)} = excluded.${column(c)}`).join(', ')} WHERE artisans.site = excluded.site`, [w.id, museum.id, at, ...vals])
    if (n !== 1) return clash('This id is already used by a maker of another museum. Choose another id.')
  }
  const op = w.next ? (w.stored.item ? 'update' : 'create') : 'delete'
  await studioLog(q, museum.id, actor, { action: `artisan.${op}`, kind: 'artisan', id: w.id, line: `${{ update: 'Saved', create: 'Added', delete: 'Deleted' }[op]} maker profile “${title}”` })
  return w.next ? at : NEW
}

/** A listing has a draft and a copy on show; publishing here sets both. Taking it away archives it, as the museum does: nothing is deleted. */
async function writeListing(q: Tx, museum: MuseumInfo, w: Write, actor: Actor) {
  const at = stampAfter(w.stored.at), title = titleOf(w.type, w.next ?? w.stored.item, w.id), there = await q.one<{ archived: number }>('SELECT archived FROM market_listings WHERE site = $1 AND id = $2', [museum.id, w.id])
  const note = async (op: string, item: Item, line: string) => {
    await q.run('INSERT INTO market_revisions (site, listing_id, op, json, actor_email, created_at) VALUES ($1, $2, $3, $4, $5, $6)', [museum.id, w.id, op, json(item), actor.email, at])
    await q.run(`DELETE FROM market_revisions WHERE site = $1 AND listing_id = $2 AND id <= (SELECT id FROM market_revisions WHERE site = $1 AND listing_id = $2 ORDER BY id DESC LIMIT 1 OFFSET ${LISTING_REVISIONS_KEPT})`, [museum.id, w.id])
    await studioLog(q, museum.id, actor, { action: `market.${op}`, kind: 'listing', id: w.id, line: `${line} the bazaar listing “${title}”` })
  }
  if (!w.next) {
    await q.run('UPDATE market_listings SET archived = 1, live = NULL, updated_at = $3, updated_by = $4 WHERE site = $1 AND id = $2', [museum.id, w.id, at, actor.email])
    await note('archive', w.stored.item!, 'Archived')
    return NEW
  }
  // only words taken off: what the museum has begun in its own studio does not go out by it
  if (there && w.shown !== undefined) await q.run('UPDATE market_listings SET draft = $3, live = $4, updated_at = $5, updated_by = $6 WHERE site = $1 AND id = $2', [museum.id, w.id, json(w.next), w.shown && json(w.shown), at, actor.email])
  else if (there) await q.run('UPDATE market_listings SET draft = $3, live = $3, archived = 0, published_at = $4, updated_at = $4, updated_by = $5 WHERE site = $1 AND id = $2', [museum.id, w.id, json(w.next), at, actor.email])
  else await q.run(
    `INSERT INTO market_listings (site, id, draft, live, sort, created_at, updated_at, updated_by, published_at)
     VALUES ($1, $2, $3, $3, (SELECT coalesce(max(sort), -1) + 1 FROM market_listings WHERE site = $1), $4, $4, $5, $4)`, [museum.id, w.id, json(w.next), at, actor.email])
  await note(there ? 'update' : 'create', w.next, there ? 'Saved' : 'Added')
  if (w.shown !== null) await note('publish', w.shown ?? w.next, 'Published')
  return at
}

/** The number every museum's program looks at to see that something changed. One for all of them, and it only goes up. */
export async function bumpVersion(q: Tx) {
  await q.run("INSERT INTO meta (key, value) VALUES ('version', '1') ON CONFLICT (key) DO UPDATE SET value = CAST(CAST(meta.value AS INTEGER) + 1 AS TEXT)")
}
