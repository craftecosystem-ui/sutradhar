/**
 * What a museum's build brings and its tables do not have, or have only as an older build left it. The museum's own server does the same
 * (src/server/over.ts there), and a release holds, beside the whole, `over`: only what curators changed against the build. So a later
 * build's new works and corrected words reach visitors, and a curator's own word stays.
 */
import 'server-only'
import type { ContentType, Item } from '@/shared/manifest'
import type { Json } from '@/shared/types'
import type { Q } from '../db'
import { same } from './paths'
import { oldPlaces, oldWords, ownRecords, putsUp, type MuseumInfo, type OldPlace } from './registry'
import type { Stored } from './stores'

export interface Texts { title: string; subtitle: string; intro: string }
/** What a release row holds: the museum's own shape. */
export interface Snapshot { pieces: Item[]; film: Json; opening: Json; texts: Texts }
type Fields = Record<string, Json>
export interface Over { v: 1; /** null: the field was taken away. */ pieces: Record<string, Fields>; added: Item[]; gone: string[]; film?: Json; opening?: Json; texts?: Partial<Texts> }
export interface Released { release: number; content: Snapshot; over?: Over }
export const hasBuild = (m: MuseumInfo) => piecesOf(m).length > 0

export const inReleases = (m: MuseumInfo) => m.manifest?.publishing?.mode === 'release' && !!m.manifest.publishing.releases
export const isShown = (p: Item) => p.visible !== false && p.held !== true
/** The records of a type as the build has them, the way a row holds them. Nothing for a museum made here. */
export function builtOf(m: MuseumInfo, t: ContentType): Item[] {
  if (m.from !== 'file') return []
  const kind = t.store.table === 'content_items' ? t.store.kind : undefined
  return (ownRecords(m)?.[t.id] ?? []).map((r) => (kind ? { kind, ...r } : r))
}
/** The build's own copy of a record the museum puts up itself: without a row that is what visitors see, so it can be changed back to this but not deleted. */
export const putUpItself = (m: MuseumInfo, t: ContentType, id: string) => (putsUp(m)?.[t.id]?.includes(id) ? builtOf(m, t).find((r) => r.id === id) : undefined)
export const staysUp = (title: string) => `The museum puts “${title}” up itself and would show it again. It cannot be deleted.`
export function differing(base: Item, mine: Item): Fields {
  const out: Fields = {}
  for (const k of new Set([...Object.keys(base), ...Object.keys(mine)])) if (k !== 'kind' && !same(base[k] ?? null, mine[k] ?? null)) out[k] = (mine[k] ?? null) as Json
  return out
}
function withFields(base: Item, f: Fields): Item {
  const out: Item = { ...base }
  for (const [k, v] of Object.entries(f)) if (v === null) delete out[k]; else out[k] = v
  return out
}
/** Of a row: the build's record with the fields a curator changed. The release on show names them; without one that does, every field that differs counts. */
function current(row: Item, base: Item, live: Released | null): Item {
  const now = differing(base, row), was = live?.over && live.content.pieces.find((p) => p.id === row.id)
  if (!was) return withFields(base, now)
  const named = live!.over!.pieces[row.id] ?? {}, since = differing(was, row)
  return withFields(base, Object.fromEntries(Object.entries(now).filter(([k]) => k in named || k in since)))
}
export async function liveRelease(q: Q, m: MuseumInfo, ex: string): Promise<Released | null> {
  const c = m.manifest!.publishing!.releases!, row = async (collection: string, id: string) => (await q.one<{ json: unknown }>('SELECT ci.json FROM content_items ci JOIN exhibitions e ON e.id = ci.exhibition_id WHERE e.site = $1 AND ci.exhibition_id = $2 AND ci.collection = $3 AND ci.id = $4', [m.id, ex, collection, id]))?.json
  const n = ((await row(c.live.collection, c.live.id)) as { release?: number } | undefined)?.release ?? 0
  return n ? (((await row(c.collection, `r${String(n).padStart(6, '0')}`)) as Released | undefined) ?? null) : null
}

const isItem = (v: unknown): v is Fields => !!v && typeof v === 'object' && !Array.isArray(v)
/**
 * A saved sentence that is, word for word, one the museum says no more gives way to the build's own for that very field, or to nothing if
 * it has none: so visitors read it (src/museum/content/giveWay.ts in the hand block and clay museums, the same step by step). What was
 * saved in other languages for it translates the old sentence and goes with it. Everything else stays as it was saved.
 */
export function giveWay(saved: Fields, own: Fields | undefined, old: ReadonlySet<string>, byId = false): Fields {
  const out: Fields = { ...saved }, isOld = (v: unknown) => typeof v === 'string' && old.has(v)
  const part = (x: Fields, i: number, of: unknown) => { const list = Array.isArray(of) ? of.filter(isItem) : []; return byId ? list.find((y) => y.id === x.id) : isOld(x.label) ? list[i] : list.find((y) => y.label === x.label) }
  for (const [k, v] of Object.entries(saved)) {
    if (Array.isArray(v)) out[k] = v.map((x, i) => (isItem(x) ? giveWay(x, part(x, i, own?.[k]), old) : x)) as Json
    if (!isOld(v) || (!own && ['title', 'name', 'label'].includes(k))) continue
    if (own?.[k] !== undefined) out[k] = own[k]; else if (own) delete out[k]; else out[k] = ''
    const said: Fields = { ...(isItem(saved.i18n) ? saved.i18n : {}), ...(isItem(out.i18n) ? out.i18n : {}) }, ours = isItem(own?.i18n) ? own.i18n : {}
    for (const lang of new Set([...Object.keys(said), ...Object.keys(ours)])) {
      const words: Fields = { ...(isItem(said[lang]) ? said[lang] : {}) }, theirs = ours[lang], word = isItem(theirs) ? theirs[k] : undefined
      delete words[k]
      if (word !== undefined) words[k] = word
      said[lang] = words
    }
    if (Object.keys(said).length) out.i18n = said
  }
  return out
}
/** A saved place that is, to the last digit, where the code once hung the thing gives way to the build's own (placeGivesWay there). Any other was chosen and stays. */
export function placeGivesWay(saved: Fields, own: Fields | undefined, old: OldPlace | undefined): Fields {
  const p = saved.placement
  return old && own?.placement && isItem(p) && p.surface === old.surface && p.at === old.at ? { ...saved, placement: own.placement } : saved
}
/** The rows as visitors read them, where the museum has sentences it says no more, or has moved a thing: works, makers and the stops of the tour. */
function plain(m: MuseumInfo, t: ContentType, rows: Stored[]): Stored[] {
  const old = m.from === 'file' ? oldWords(m) : null, places = m.from === 'file' ? oldPlaces(m) : null, tour = t.store.table === 'exhibitions' && t.store.column === 'tour'
  if (!(old || places) || !(tour || t.store.table === 'artisans' || (t.store.table === 'content_items' && t.many))) return rows
  const own = new Map((ownRecords(m)?.[t.id] ?? []).map((r) => [r.id, r]))
  return rows.map((r) => {
    const mine = own.get(r.id) as Fields | undefined
    return r.item ? { ...r, item: { ...placeGivesWay(giveWay(r.item as Fields, mine, old ?? new Set(), tour), mine, places?.[r.id]), id: r.id } as Item } : r
  })
}

/** The rows of a type with what the build brings: in place of a seed nobody has touched, under what a curator changed, and where there is no row. */
export async function withBuilt(q: Q, m: MuseumInfo, t: ContentType, ex: string | null, saved: Stored[], id: string | null): Promise<Stored[]> {
  const s = t.store, rows = plain(m, t, saved)
  if (m.from !== 'file' || !ex || s.table === 'artisans' || s.table === 'market_listings' || (s.table === 'exhibitions' && s.column === '*')) return rows
  // what a build brings is the museum's first exhibition; another one has what was put there
  if (ex !== m.manifest!.exhibitions.find((e) => e.isDefault)?.id && ex !== m.manifest!.exhibitions[0]?.id) return rows
  const own = builtOf(m, t)
  if (!own.length) return rows
  if (!t.many) {
    const { id: _id, ...item } = own[0], part = s.table === 'content_items' && inReleases(m) ? ({ film: 'stops', opening: 'hour' } as const)[s.id as 'film' | 'opening'] : undefined
    if (rows.length && part && rows[0].item) {
      // saved, and the build's own again when it was published: it goes on with the build
      const live = await liveRelease(q, m, ex), key = (s as { id: string }).id as 'film' | 'opening'
      if (live?.over && live.over[key] === undefined && same(rows[0].item[part] ?? null, live.content[key])) return [{ ...rows[0], item: { ...rows[0].item, [part]: item[part] } }]
    }
    if (rows.length) return rows
    return [{ id: t.id, item: { ...item, id: t.id }, stamp: 'new', at: null, by: null, sort: 0, built: true }]
  }
  if (s.table !== 'content_items') return rows
  // in the other museums visitors read the rows themselves, and beside them what the museum puts up itself where there is no row and nobody deleted it
  const releases = inReleases(m), itself = new Set(releases ? [] : putsUp(m)?.[t.id]), there = new Set(rows.map((r) => r.id))
  const lacks = own.filter((p) => (id === null || p.id === id) && itself.has(p.id) && !there.has(p.id))
  if (!releases && !lacks.length) return rows
  const last = new Map((await q.query<{ item_id: string; op: string }>(
    `SELECT DISTINCT ON (item_id) item_id, op FROM content_revisions WHERE site = $1 AND exhibition_id = $2 AND collection = $3${id === null ? '' : ' AND item_id = $4'} ORDER BY item_id, id DESC`, [m.id, ex, s.collection, ...(id === null ? [] : [id])])).map((r) => [r.item_id, r.op]))
  if (!releases) return [...rows, ...lacks.filter((p) => last.get(p.id) !== 'delete').map((p): Stored => ({ id: p.id, item: p, stamp: 'new', at: null, by: null, sort: 1e6, built: true }))]
  const have = new Map(rows.map((r) => [r.id, r])), built = new Map(own.map((p) => [p.id, p])), live = rows.some((r) => last.has(r.id) && built.has(r.id)) ? await liveRelease(q, m, ex) : null
  const laid = (r: Stored): Stored => { const b = built.get(r.id); return !b || !r.item ? r : last.has(r.id) ? { ...r, item: current(r.item, b, live) } : { ...r, item: b } }
  const fresh = own.filter((p) => (id === null || p.id === id) && !have.has(p.id) && last.get(p.id) !== 'delete')
  if (id !== null) return rows.length ? rows.map(laid) : fresh.map((p): Stored => ({ id: p.id, item: p, stamp: 'new', at: null, by: null, sort: 0, built: true }))
  // as the museum orders them: the build's, then what was added
  const at = new Map(own.map((p, i) => [p.id, i]))
  return [...rows.map(laid), ...fresh.map((p): Stored => ({ id: p.id, item: p, stamp: 'new', at: null, by: null, sort: at.get(p.id)!, built: true }))].sort((a, b) => (at.get(a.id) ?? 1e6 + a.sort) - (at.get(b.id) ?? 1e6 + b.sort))
}

const usual = (m: MuseumInfo): Texts => { const x = m.manifest!.exhibitions.find((e) => e.isDefault) ?? m.manifest!.exhibitions[0]; return { title: x?.title ?? '', subtitle: x?.subtitle ?? '', intro: '' } }
const partBuilt = (m: MuseumInfo, id: string): Item | undefined => { const t = m.manifest!.types.find((x) => x.store.table === 'content_items' && !x.many && x.store.id === id); return t && builtOf(m, t)[0] }
const piecesOf = (m: MuseumInfo): Item[] => { const t = m.manifest!.types.find((x) => x.many && x.store.table === 'content_items' && x.shows === 'release'); return t ? builtOf(m, t) : [] }

/** null: the build is not here, so a release can only be stored whole. */
export function overOf(m: MuseumInfo, now: Snapshot): Over | null {
  const all = piecesOf(m), film = partBuilt(m, 'film')?.stops, opening = partBuilt(m, 'opening')?.hour
  if (!all.length) return null
  const built = new Map(all.map((p) => [p.id, p])), mine = new Set(now.pieces.map((p) => p.id)), out: Over = { v: 1, pieces: {}, added: [], gone: all.filter((p) => isShown(p) && !mine.has(p.id)).map((p) => p.id) }
  for (const p of now.pieces) { const b = built.get(p.id), f = b && differing(b, p); if (!f) out.added.push(p); else if (Object.keys(f).length) out.pieces[p.id] = f }
  if (film !== undefined && !same(film, now.film)) out.film = now.film
  if (opening !== undefined && opening !== now.opening) out.opening = now.opening
  const u = usual(m), texts = Object.fromEntries(Object.entries(now.texts).filter(([k, v]) => v && v !== u[k as keyof Texts])) as Partial<Texts>
  if (Object.keys(texts).length) out.texts = texts
  return out
}
/** What visitors get of a release that has `over`, from the build as we have it here. */
export function layOver(m: MuseumInfo, r: Released): Snapshot {
  const o = r.over, all = piecesOf(m)
  if (!o || !all.length) return r.content
  const gone = new Set(o.gone), known = new Set(all.map((p) => p.id))
  return {
    pieces: [...all.filter((p) => !gone.has(p.id)).map((p) => (o.pieces[p.id] ? withFields(p, o.pieces[p.id]) : p)).filter(isShown), ...o.added.filter((p) => !known.has(p.id))],
    film: o.film ?? (partBuilt(m, 'film')?.stops as Json | undefined) ?? r.content.film, opening: o.opening ?? (partBuilt(m, 'opening')?.hour as Json | undefined) ?? r.content.opening, texts: { ...usual(m), ...o.texts },
  }
}
