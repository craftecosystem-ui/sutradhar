/**
 * Numbered releases, as the stone museum keeps them (src/server/stone.ts there). Its rows are a working copy; visitors get
 * the release on show. A release made here holds what is on show now with our changes in it. What somebody has begun in the
 * museum's own studio and not published stays theirs, and stays unpublished.
 */
import 'server-only'
import type { ContentType, Item } from '@/shared/manifest'
import type { Json } from '@/shared/types'
import { json, nowIso, type Q, type Tx } from '../db'
import { studioLog, type Actor } from './log'
import { stable } from './paths'
import { ownRecords, type MuseumInfo } from './registry'
import { exhibitionOf, readAll, readOne, type Exhibition, type Stored } from './stores'

/** What a release row holds: the museum's own shape. */
interface Snapshot { pieces: Item[]; film: Json; opening: Json; texts: { title: string; subtitle: string; intro: string } }
export type Part = keyof Snapshot
const RELEASE_LOCK = 72_2603

export const hasReleases = (m: MuseumInfo) => m.manifest?.publishing?.mode === 'release' && !!m.manifest.publishing.releases
const conf = (m: MuseumInfo) => m.manifest!.publishing!.releases!
/** Which part of a release a type is; null: it is not in it. */
export function partOf(m: MuseumInfo, t: ContentType): Part | null {
  if (!hasReleases(m) || t.shows !== 'release') return null
  const s = t.store
  if (s.table === 'content_items') return t.many ? 'pieces' : s.id === 'film' ? 'film' : s.id === 'opening' ? 'opening' : null
  return s.table === 'exhibitions' && s.column === 'exhibition_text' ? 'texts' : null
}
export const lockReleases = (q: Tx, exhibition: string) => q.query('SELECT pg_advisory_xact_lock($1, hashtext($2))', [RELEASE_LOCK, exhibition])

const row = async <T>(q: Q, m: MuseumInfo, ex: string, collection: string, id: string) =>
  (await q.one<{ json: T }>('SELECT ci.json FROM content_items ci JOIN exhibitions e ON e.id = ci.exhibition_id WHERE e.site = $1 AND ci.exhibition_id = $2 AND ci.collection = $3 AND ci.id = $4', [m.id, ex, collection, id]))?.json
const idOf = (n: number) => `r${String(n).padStart(6, '0')}`
export async function onShow(q: Q, m: MuseumInfo, ex: string): Promise<{ number: number; content: Snapshot | null }> {
  const c = conf(m), number = (await row<{ release?: number }>(q, m, ex, c.live.collection, c.live.id))?.release ?? 0
  return { number, content: number ? ((await row<{ content: Snapshot }>(q, m, ex, c.collection, idOf(number)))?.content ?? null) : null }
}

const isShown = (p: Item) => p.visible !== false && p.held !== true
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
  return (w?.stops ?? []).map((s) => ({ t: s.t ?? 0, p: s.eye ?? [0, 0, 0], l: s.looksAt ?? [0, 0, 0], ...(s.text ? { say: s.text } : {}), ...(s.hour ? { hour: s.hour } : {}) })) as Json
}

export interface Overlay { type: ContentType; id: string; next: Item | null }
/** What visitors would get: what is on show, with these records in it. `clean`: the museum's own form of a stored piece. */
export async function compose(q: Q, m: MuseumInfo, ex: string, over: Overlay[], clean: (t: ContentType, i: Item) => Item | null): Promise<Snapshot> {
  const types = m.manifest!.types, typeFor = (p: Part) => types.find((t) => partOf(m, t) === p)
  const pieces = typeFor('pieces'), stored = pieces ? await readAll(q, m, pieces, ex) : [], live = (await onShow(q, m, ex)).content
  const held = new Set(stored.filter((s) => s.item?.held === true).map((s) => s.id)), order = new Map(stored.map((s, i) => [s.id, i]))
  // nothing published yet: visitors have the build's own pieces, which are the working copy as it was seeded
  const base = live?.pieces ?? stored.flatMap((s) => { const p = pieces && clean(pieces, s.item!); return p && isShown(p) ? [p] : [] })
  const mine = over.filter((o) => partOf(m, o.type) === 'pieces'), changed = new Set(mine.map((o) => o.id))
  const now = [...base.filter((p) => !changed.has(p.id) && !held.has(p.id)), ...mine.flatMap((o) => (o.next && isShown(o.next) ? [o.next] : []))]
    .sort((a, b) => (order.get(a.id) ?? 1e9) - (order.get(b.id) ?? 1e9))
  const single = async (p: 'film' | 'opening', key: string, otherwise: () => Json): Promise<Json> => {
    const t = typeFor(p), o = t && over.find((x) => x.type.id === t.id)
    if (o) return (o.next?.[key] as Json) ?? otherwise()
    return live ? live[p] : (((t && (await readOne(q, m, t, ex, t.id)).item?.[key]) as Json | undefined) ?? otherwise())
  }
  const texts = async () => {
    const t = typeFor('texts'), o = t && over.find((x) => x.type.id === t.id)
    if (live && !o) return live.texts
    const x: Exhibition = await exhibitionOf(q, m.id, ex), v = (o ? o.next : (x.exhibition_text as Item | null)) as Partial<Snapshot['texts']> | null
    return { title: v?.title || x.title, subtitle: v?.subtitle || x.subtitle, intro: v?.intro ?? '' }
  }
  return { pieces: now, film: await single('film', 'stops', () => bundledFilm(m)), opening: await single('opening', 'hour', () => (ownRecords(m)?.opening?.[0]?.hour as Json | undefined) ?? 'local'), texts: await texts() }
}
/** For the gate: type id → records. */
export function asContent(m: MuseumInfo, s: Snapshot): Record<string, Item[]> {
  return Object.fromEntries(m.manifest!.types.flatMap((t) => { const p = partOf(m, t); return !p ? [] : [[t.id, p === 'pieces' ? s.pieces : [fromRelease(s, p, t, t.id)!]]] }))
}
/** A piece the studio has changed since it was last on show: publishing a change of ours to it takes theirs along. */
export const unpublishedInStudio = (live: Snapshot | null, s: Stored, clean: Item | null) => { const p = live?.pieces.find((x) => x.id === s.id); return !!live && !!s.item && (p ? stable(p) !== stable(clean) : clean !== null && isShown(clean)) }

/** Stores a release and puts it on show, row for row as the museum's `store` does. */
export async function storeRelease(q: Tx, m: MuseumInfo, ex: string, content: Snapshot, actor: Actor, note: string, restoredFrom?: number): Promise<number> {
  const c = conf(m), x = await exhibitionOf(q, m.id, ex), at = nowIso()
  const last = await q.one<{ id: string | null }>('SELECT max(id) AS id FROM content_items WHERE exhibition_id = $1 AND collection = $2', [x.id, c.collection]), release = Number(last?.id?.slice(1) ?? 0) + 1
  const info = { release, at, by: actor.email, note, pieces: content.pieces.length, ...(restoredFrom ? { restoredFrom } : {}) }
  const put = (collection: string, id: string, v: unknown) => q.run(
    `INSERT INTO content_items (exhibition_id, collection, id, json, sort, updated_at, updated_by) VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (exhibition_id, collection, id) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at, updated_by = excluded.updated_by`, [x.id, collection, id, json(v), release, at, actor.email])
  await put(c.collection, idOf(release), { id: idOf(release), title: `Release ${release}`, ...info, content })
  await put(c.live.collection, c.live.id, { id: c.live.id, release })
  await q.run('DELETE FROM content_items WHERE exhibition_id = $1 AND collection = $2 AND id <= $3', [x.id, c.collection, idOf(Math.max(0, release - c.kept))])
  await studioLog(q, m.id, actor, {
    action: `${m.id}.${restoredFrom ? 'rollback' : 'publish'}`, kind: 'exhibition', id: x.id, exhibition: x.id, detail: { release, restoredFrom },
    line: restoredFrom ? `Put release ${restoredFrom} of “${x.title}” back on show (as release ${release})` : `Published “${x.title}”: release ${release}, ${content.pieces.length} pieces${note ? ` (${note})` : ''}`,
  })
  return release
}
