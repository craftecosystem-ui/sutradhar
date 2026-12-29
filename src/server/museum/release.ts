/**
 * Numbered releases, as the stone museum keeps them (src/server/stone.ts there). Its rows are a working copy; visitors get
 * the release on show. A release made here holds what is on show now with our changes in it. What somebody has begun in the
 * museum's own studio and not published stays theirs, and stays unpublished.
 */
import 'server-only'
import type { ContentType, Item } from '@/shared/manifest'
import type { Json } from '@/shared/types'
import { json, nowIso, type Q, type Tx } from '../db'
import { builtOf, differing, hasBuild, inReleases, isShown, layOver, liveRelease, overOf, type Snapshot } from './built'
import { studioLog, type Actor } from './log'
import { same, stable, titleOf } from './paths'
import { ownRecords, type MuseumInfo } from './registry'
import { exhibitionOf, readAll, readOne, type Exhibition, type Stored } from './stores'

export type Part = keyof Snapshot
const RELEASE_LOCK = 72_2603

export const hasReleases = inReleases
const conf = (m: MuseumInfo) => m.manifest!.publishing!.releases!
/** Which part of a release a type is; null: it is not in it. */
export function partOf(m: MuseumInfo, t: ContentType): Part | null {
  if (!hasReleases(m) || t.shows !== 'release') return null
  const s = t.store
  if (s.table === 'content_items') return t.many ? 'pieces' : s.id === 'film' ? 'film' : s.id === 'opening' ? 'opening' : null
  return s.table === 'exhibitions' && s.column === 'exhibition_text' ? 'texts' : null
}
export const lockReleases = (q: Tx, exhibition: string) => q.query('SELECT pg_advisory_xact_lock($1, hashtext($2))', [RELEASE_LOCK, exhibition])

const idOf = (n: number) => `r${String(n).padStart(6, '0')}`
/** The release on show, with the build's later works and words in it, as the museum's server makes it. `content` null: visitors have the build itself. */
export async function onShow(q: Q, m: MuseumInfo, ex: string): Promise<{ number: number; content: Snapshot | null }> {
  const r = await liveRelease(q, m, ex)
  return { number: r?.release ?? 0, content: r && layOver(m, r) }
}
/** The works visitors have now: the release on show, or the build. */
export async function piecesOnShow(q: Q, m: MuseumInfo, ex: string): Promise<Item[]> {
  const live = (await onShow(q, m, ex)).content, t = m.manifest!.types.find((x) => partOf(m, x) === 'pieces'), stored = t ? await readAll(q, m, t, ex) : [], held = new Set(stored.filter((s) => s.item?.held === true).map((s) => s.id))
  const own = t ? (ownRecords(m)?.[t.id] ?? []) : []
  return (live?.pieces ?? (own.length ? own.filter(isShown) : stored.flatMap((s) => (s.item && isShown(s.item) ? [s.item] : [])))).filter((p) => !held.has(p.id))
}
/** A type's record out of a release, as the CMS shows it. */
export function fromRelease(content: Snapshot, part: Part, type: ContentType, id: string): Item | null {
  if (part === 'pieces') return content.pieces.find((p) => p.id === id) ?? null
  if (part === 'film') return { id: type.id, stops: content.film }
  if (part === 'opening') return { id: type.id, hour: content.opening }
  return { id: type.id, ...content.texts }
}

/** The copy visitors read, where it is another one than the row people work on; null: not on show. undefined: the row itself is what they read. */
export async function shownOf(q: Q, m: MuseumInfo, t: ContentType, ex: string | null, s: Stored): Promise<Item | null | undefined> {
  if (t.shows === 'own') return s.live ?? null
  const part = partOf(m, t), live = part && ex ? (await onShow(q, m, ex)).content : null
  return part && live ? fromRelease(live, part, t, s.id) : undefined
}

/** The film the museum's build brings, used when nobody has saved one yet; from its walk when its records are not here. */
export function bundledFilm(m: MuseumInfo): Json {
  const own = ownRecords(m)?.film?.[0]?.stops
  if (Array.isArray(own)) return own as Json
  const w = m.manifest?.walks.find((x) => x.kind === 'film')
  return (w?.stops ?? []).map((s) => ({ t: s.t ?? 0, p: s.eye ?? [0, 0, 0], l: s.looksAt ?? [0, 0, 0], ...(s.text ? { say: s.text } : {}), ...(s.hour ? { hour: s.hour } : {}), ...(s.sky ? { sky: s.sky } : {}), ...(s.cut ? { cut: true } : {}) })) as Json
}

export interface Overlay { type: ContentType; id: string; next: Item | null }
/** What visitors would get: what is on show, with these records in it. `clean`: the museum's own form of a stored piece. */
export async function compose(q: Q, m: MuseumInfo, ex: string, over: Overlay[], clean: (t: ContentType, i: Item) => Item | null): Promise<Snapshot> {
  const types = m.manifest!.types, typeFor = (p: Part) => types.find((t) => partOf(m, t) === p)
  const pieces = typeFor('pieces'), stored = pieces ? await readAll(q, m, pieces, ex) : [], live = (await onShow(q, m, ex)).content
  const held = new Set(stored.filter((s) => s.item?.held === true).map((s) => s.id)), order = new Map(stored.map((s, i) => [s.id, i]))
  // nothing published yet: visitors have the build's own pieces. A release from before the museums kept the curators' changes apart holds an older build
  const own = new Map(pieces ? builtOf(m, pieces).map((p) => [p.id, p]) : []), row = new Map(stored.map((s) => [s.id, s])), old = live && !(await liveRelease(q, m, ex))?.over, tidy = (p: Item) => { const c = pieces && clean(pieces, p); return c && isShown(c) ? [c] : [] }
  const untouched = (id: string) => { const b = own.get(id), s = row.get(id)?.item; return b && s && !Object.keys(differing(b, s)).length ? b : undefined }
  const base = live ? (old ? [...live.pieces.flatMap((p) => { const b = untouched(p.id); return b ? tidy(b) : [p] }), ...stored.flatMap((s) => (untouched(s.id) && !live.pieces.some((p) => p.id === s.id) ? tidy(s.item!) : []))] : live.pieces) : own.size ? [...own.values()].flatMap(tidy) : stored.flatMap((s) => { const p = pieces && clean(pieces, s.item!); return p && isShown(p) ? [p] : [] })
  const mine = over.filter((o) => partOf(m, o.type) === 'pieces'), changed = new Set(mine.map((o) => o.id))
  const now = [...base.filter((p) => !changed.has(p.id) && !held.has(p.id)), ...mine.flatMap((o) => (o.next && isShown(o.next) ? [o.next] : []))]
    .sort((a, b) => (order.get(a.id) ?? 1e9) - (order.get(b.id) ?? 1e9))
  const single = async (p: 'film' | 'opening', key: string, otherwise: () => Json): Promise<Json> => {
    const t = typeFor(p), o = t && over.find((x) => x.type.id === t.id)
    if (o) return (o.next?.[key] as Json) ?? otherwise()
    if (!live && t && builtOf(m, t).length) return otherwise()
    // an older release holds the film and the hour of its build; what nobody ever saved follows the build
    if (old && t && builtOf(m, t).length && !(await q.one('SELECT 1 FROM content_items ci JOIN exhibitions e ON e.id = ci.exhibition_id WHERE e.site = $1 AND ci.exhibition_id = $2 AND ci.collection = $3 AND ci.id = $4', [m.id, ex, (t.store as { collection: string }).collection, (t.store as { id: string }).id]))) return otherwise()
    return live ? live[p] : (((t && (await readOne(q, m, t, ex, t.id)).item?.[key]) as Json | undefined) ?? otherwise())
  }
  const texts = async () => {
    const t = typeFor('texts'), o = t && over.find((x) => x.type.id === t.id)
    if (live && !o) return live.texts
    const x: Exhibition = await exhibitionOf(q, m.id, ex), v = (o ? o.next : hasBuild(m) ? null : (x.exhibition_text as Item | null)) as Partial<Snapshot['texts']> | null
    return { title: v?.title || x.title, subtitle: v?.subtitle || x.subtitle, intro: v?.intro ?? '' }
  }
  return { pieces: now, film: await single('film', 'stops', () => bundledFilm(m)), opening: await single('opening', 'hour', () => (ownRecords(m)?.opening?.[0]?.hour as Json | undefined) ?? 'local'), texts: await texts() }
}
/** Works that visitors have now and would not have any more, though nobody deleted, hid or held them. There should be none, ever; what finds one refuses. */
export async function lost(q: Q, m: MuseumInfo, ex: string, over: Overlay[], then: Snapshot): Promise<Item[]> {
  const stays = new Set(then.pieces.map((p) => p.id)), meant = new Set(over.filter((o) => partOf(m, o.type) === 'pieces').map((o) => o.id))
  return (await piecesOnShow(q, m, ex)).filter((p) => !stays.has(p.id) && !meant.has(p.id))
}
/** For the gate: type id → records. */
export function asContent(m: MuseumInfo, s: Snapshot): Record<string, Item[]> {
  return Object.fromEntries(m.manifest!.types.flatMap((t) => { const p = partOf(m, t); return !p ? [] : [[t.id, p === 'pieces' ? s.pieces : [fromRelease(s, p, t, t.id)!]]] }))
}
/** A piece the studio has changed since it was last on show: publishing a change of ours to it takes theirs along. */
export const unpublishedInStudio = (live: Snapshot | null, s: Stored, clean: Item | null) => { const p = live?.pieces.find((x) => x.id === s.id); return !!live && !!s.item && (p ? stable(p) !== stable(clean) : clean !== null && isShown(clean)) }

/** Stores a release and puts it on show, row for row as the museum's `store` does. */
export async function storeRelease(q: Tx, m: MuseumInfo, ex: string, content: Snapshot, actor: Actor, note: string, restoredFrom?: number): Promise<number> {
  const c = conf(m), x = await exhibitionOf(q, m.id, ex), at = nowIso(), over = overOf(m, content)
  const last = await q.one<{ id: string | null }>('SELECT max(id) AS id FROM content_items WHERE exhibition_id = $1 AND collection = $2', [x.id, c.collection]), release = Number(last?.id?.slice(1) ?? 0) + 1
  const info = { release, at, by: actor.email, note, pieces: content.pieces.length, ...(restoredFrom ? { restoredFrom } : {}) }
  const put = (collection: string, id: string, v: unknown) => q.run(
    `INSERT INTO content_items (exhibition_id, collection, id, json, sort, updated_at, updated_by) VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (exhibition_id, collection, id) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at, updated_by = excluded.updated_by`, [x.id, collection, id, json(v), release, at, actor.email])
  await put(c.collection, idOf(release), { id: idOf(release), title: `Release ${release}`, ...info, content, ...(over ? { over } : {}) })
  await put(c.live.collection, c.live.id, { id: c.live.id, release })
  await q.run('DELETE FROM content_items WHERE exhibition_id = $1 AND collection = $2 AND id <= $3', [x.id, c.collection, idOf(Math.max(0, release - c.kept))])
  await studioLog(q, m.id, actor, {
    action: `${m.id}.${restoredFrom ? 'rollback' : 'publish'}`, kind: 'exhibition', id: x.id, exhibition: x.id, detail: { release, restoredFrom },
    line: restoredFrom ? `Put release ${restoredFrom} of “${x.title}” back on show (as release ${release})` : `Published “${x.title}”: release ${release}, ${content.pieces.length} pieces${note ? ` (${note})` : ''}`,
  })
  return release
}

/**
 * Back to what the build brings: no release is on show, so the museum's program gives its own works, film, hour and texts, also those of
 * every later build. The rows the build knows go, each with a line in the museum's history, and the curators' own works are hidden. What is held stays held.
 */
export async function toBuild(q: Tx, m: MuseumInfo, ex: string, actor: Actor): Promise<{ type: string; id: string; exhibition: string; title: string; op: 'restore'; before: Item | null; after: Item | null }[]> {
  const x = await exhibitionOf(q, m.id, ex), c = conf(m), at = nowIso(), out: Awaited<ReturnType<typeof toBuild>> = []
  for (const t of m.manifest!.types) {
    const part = partOf(m, t)
    if (!part) continue
    const built = new Map(builtOf(m, t).map((b) => [part === 'pieces' ? b.id : t.id, b]))
    if (part === 'texts') {
      const now = x.exhibition_text as Item | null, was = await readOne(q, m, t, ex, t.id)
      if (!now || (!now.title && !now.subtitle && !now.intro)) continue
      const e = m.manifest!.exhibitions.find((y) => y.id === ex), after: Item = { ...now, id: t.id, title: e?.title ?? x.title, subtitle: e?.subtitle ?? x.subtitle, intro: '' }
      if (same({ ...now, id: t.id }, after)) continue
      const { id: _id, ...text } = after
      await q.run('UPDATE exhibitions SET exhibition_text = $3, updated_at = $4 WHERE id = $1 AND site = $2', [ex, m.id, json(text), at])
      out.push({ type: t.id, id: t.id, exhibition: ex, title: t.name, op: 'restore', before: was.item, after })
      continue
    }
    const s = t.store as { collection: string; id?: string }
    // what was deleted is on show again, and so it is a record again
    if (part === 'pieces') for (const d of await q.query<{ item_id: string }>("SELECT item_id FROM (SELECT DISTINCT ON (item_id) item_id, op FROM content_revisions WHERE site = $1 AND exhibition_id = $2 AND collection = $3 ORDER BY item_id, id DESC) x WHERE op = 'delete'", [m.id, ex, s.collection])) {
      const b = built.get(d.item_id)
      if (!b) continue
      await q.run("INSERT INTO content_revisions (site, exhibition_id, collection, item_id, op, json, actor_id, actor_email, created_at) VALUES ($1, $2, $3, $4, 'restore', $5, $6, $7, $8)", [m.id, ex, s.collection, b.id, json(b), actor.id, actor.email, at])
      out.push({ type: t.id, id: b.id, exhibition: ex, title: titleOf(t, b, b.id), op: 'restore', before: null, after: b })
    }
    for (const r of await readAll(q, m, t, ex)) {
      if (r.built || !r.item || r.item.held === true) continue
      const b = built.get(r.id), rid = t.many ? r.id : (s.id ?? t.id), after: Item | null = b ? { ...b, id: r.id } : t.many ? { ...r.item, visible: false } : null
      if (!after || (!b && r.item.visible === false)) continue
      const changed = !same({ ...r.item, id: r.id }, after), touched = await q.one('SELECT 1 FROM content_revisions WHERE site = $1 AND exhibition_id = $2 AND collection = $3 AND item_id = $4 LIMIT 1', [m.id, ex, s.collection, rid])
      if (!changed && !touched) continue // the seed of a build: it follows the build already
      if (b) await q.run("UPDATE sd_changes SET base = 'new' WHERE museum = $1 AND type = $2 AND item = $3 AND exhibition IS NOT DISTINCT FROM $4 AND state IN ('draft', 'proposed')", [m.id, t.id, r.id, ex])
      if (b) await q.run('DELETE FROM content_items ci USING exhibitions e WHERE e.id = ci.exhibition_id AND e.site = $1 AND ci.exhibition_id = $2 AND ci.collection = $3 AND ci.id = $4', [m.id, ex, s.collection, rid])
      else await q.run('UPDATE content_items ci SET json = $5, updated_at = $6, updated_by = $7 FROM exhibitions e WHERE e.id = ci.exhibition_id AND e.site = $1 AND ci.exhibition_id = $2 AND ci.collection = $3 AND ci.id = $4', [m.id, ex, s.collection, rid, json(after), at, actor.email])
      await q.run("INSERT INTO content_revisions (site, exhibition_id, collection, item_id, op, json, actor_id, actor_email, created_at) VALUES ($1, $2, $3, $4, 'restore', $5, $6, $7, $8)", [m.id, ex, s.collection, rid, json({ ...after, id: rid }), actor.id, actor.email, at])
      if (changed) out.push({ type: t.id, id: r.id, exhibition: ex, title: titleOf(t, after, r.id), op: 'restore', before: r.item, after })
    }
  }
  await q.run('UPDATE content_items ci SET json = $5, updated_at = $6, updated_by = $7 FROM exhibitions e WHERE e.id = ci.exhibition_id AND e.site = $1 AND ci.exhibition_id = $2 AND ci.collection = $3 AND ci.id = $4', [m.id, ex, c.live.collection, c.live.id, json({ id: c.live.id, release: 0 }), at, actor.email])
  await studioLog(q, m.id, actor, { action: `${m.id}.rollback`, kind: 'exhibition', id: ex, exhibition: ex, detail: { release: 0 }, line: `Went back to what the museum’s build brings in “${x.title}”` })
  return out
}
