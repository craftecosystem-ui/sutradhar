/** What the screens read: records with the changes that wait in them, where a value comes from, history, trash. */
import 'server-only'
import { refusalOf, type ContentType, type Field, type Gate, type Item, type Manifest, type Problem } from '@/shared/manifest'
import type { FieldValue, Json, RecordAnswer, RecordRow, RecordState, Records, TrashItem, Version } from '@/shared/types'
import type { Call } from '../api/call'
import { bad, notFound, notReady } from '../errors'
import { apply, baseOf, byRecord, conflictOf, isStale, keyOf, openChanges, toChange, type ChangeRow } from './drafts'
import { isValue } from './controls'
import { goneOf, MARK, strings } from './consent'
import { holdOf } from './holds'
import { arranged, isDown } from './order'
import { differences, getAt, roomOf, setAt, stepsOf, titleOf } from './paths'
import { gateOf, type MuseumInfo } from './registry'
import { fromRelease, hasReleases, onShow, partOf } from './release'
import { exhibitionOf, firstExhibition, readAll, readOne, typeIn, typesOf, type Stored } from './stores'
import type { Q } from '../db'

/** The exhibition a type's records belong to: its id, or null for a type of the whole museum. */
export const placeIn = async (q: Q, m: MuseumInfo, t: ContentType, asked?: string | null) => (t.of === 'exhibition' ? (await exhibitionOf(q, m.id, asked)).id : null)
/** The same for whoever only looks: a museum that has not made its exhibition yet (it does so at its first request) has nothing, and that is no error. */
export const placeSeen = async (q: Q, m: MuseumInfo, t: ContentType, asked?: string | null) => (t.of !== 'exhibition' ? null : asked ? (await exhibitionOf(q, m.id, asked)).id : firstExhibition(q, m.id))
export async function gateFor(m: MuseumInfo): Promise<Gate | null> {
  const g = gateOf(m)
  if (!g && m.from === 'file') return notReady('This museum’s own checks are not here, so nothing can be written.')
  return g
}

type Seen = (t: ContentType, s: Stored) => Item | null | undefined
/** What visitors get of a record; undefined: the same as what is stored. */
async function seenBy(q: Q, m: MuseumInfo, ex: string | null): Promise<Seen> {
  const live = hasReleases(m) && ex ? (await onShow(q, m, ex)).content : null
  return (t, s) => { const p = partOf(m, t); return t.shows === 'own' ? (s.live ?? null) : p && live ? fromRelease(live, p, t, s.id) : undefined }
}
function stateOf(stored: Item | null, draft: Item | null, seen: Item | null | undefined, open: ChangeRow[]): RecordState {
  if (open.some((c) => c.state === 'draft')) return !stored ? 'new' : !draft ? 'leaving' : 'changed'
  return stored && (seen === null || stored.visible === false || stored.held === true || stored.status === 'draft') ? 'hidden' : 'live'
}

interface Last { at: string; by: string | null }
const later = (a: Last | undefined, b: Last | undefined) => (!a || (b && Date.parse(b.at) > Date.parse(a.at)) ? b : a)
/**
 * What was done with each record of a museum, also when it has no row of its own any more: undone, or gone back to what the build brings.
 * The museum's own history, and the changes made here; what is only proposed, or was refused, changed nothing.
 */
async function pastOf(q: Q, m: MuseumInfo, types: ContentType[], ex: string | null): Promise<Map<string, Last>> {
  const out = new Map<string, Last>(), put = (k: string, l: Last) => out.set(k, later(out.get(k), l)!)
  for (const x of await q.query<{ type: string; exhibition: string | null; item: string; at: string; by: string | null }>(`SELECT DISTINCT ON (type, exhibition, item) type, exhibition, item, coalesce(decided_at, at) AS at, CASE WHEN decided_by LIKE '%@%' THEN decided_by ELSE by_email END AS by
    FROM sd_changes WHERE museum = $1 AND state IN ('published', 'undone') ORDER BY type, exhibition, item, coalesce(decided_at, at) DESC`, [m.id])) put(keyOf(x.type, x.exhibition, x.item), x)
  // putting back and going back to the build write no changes: the publication itself says what they touched
  for (const x of await q.query<{ type: string; exhibition: string | null; item: string; at: string; by: string | null }>(`SELECT DISTINCT ON (1, 2, 3) h ->> 'type' AS type, h ->> 'exhibition' AS exhibition, h ->> 'id' AS item, b.at, b.by_email AS by
    FROM sd_batches b, jsonb_array_elements(b.held) h WHERE b.museum = $1 AND b.state = 'published' AND NOT EXISTS (SELECT 1 FROM sd_changes c WHERE c.museum = b.museum AND c.batch = b.number) ORDER BY 1, 2, 3, b.at DESC`, [m.id])) put(keyOf(x.type, x.exhibition, x.item), x)
  const rows = ex && types.some((t) => t.store.table === 'content_items') ? await q.query<{ collection: string; item: string; at: string; by: string | null }>('SELECT DISTINCT ON (collection, item_id) collection, item_id AS item, created_at AS at, actor_email AS by FROM content_revisions WHERE site = $1 AND exhibition_id = $2 ORDER BY collection, item_id, id DESC', [m.id, ex]) : []
  const wrote = new Map(rows.map((r) => [`${r.collection}/${r.item}`, r]))
  for (const t of types) if (t.store.table === 'content_items') {
    const s = t.store
    if (!t.many) { const r = wrote.get(`${s.collection}/${s.id ?? t.id}`); if (r) put(keyOf(t.id, ex, t.id), r) } else for (const r of rows) if (r.collection === s.collection) put(keyOf(t.id, ex, r.item), r)
  }
  return out
}
/** When it was last changed and by whom: what is stored, what was done with it since, or a draft that came after. */
const lastOf = (s: Stored, l: ChangeRow[], past: Last | undefined) => { const x = l.filter((c) => c.state === 'draft').reduce<Last | undefined>((a, c) => later(a, { at: c.at, by: c.by_email }), later(s.at ? { at: s.at, by: s.by } : undefined, past)); return { changedAt: x?.at ?? null, changedBy: x?.by ?? null } }
export async function listRecords(c: Call): Promise<Records> {
  const m = c.museum, p = c.url.searchParams, manifest = typesOf(m), only = p.get('type'), q = (p.get('q') ?? '').trim().toLowerCase(), room = p.get('room'), state = p.get('state')
  const types = only ? [typeIn(m, only)] : manifest.types.filter((t) => !t.settingsOnly)
  const open = byRecord(await openChanges(c.db, m.id)), rows: RecordRow[] = []
  const inOne = types.find((t) => t.of === 'exhibition'), ex = inOne ? await placeSeen(c.db, m, inOne, p.get('exhibition')) : null, seen = await seenBy(c.db, m, ex), past = await pastOf(c.db, m, types, ex)
  for (const t of types) {
    const place = t.of === 'exhibition' ? ex : null, stored = await readAll(c.db, m, t, place), have = new Set(stored.map((s) => s.id))
    // made here and not published yet
    for (const [k, l] of open) if (l[0].type === t.id && l[0].exhibition === place && !have.has(l[0].item) && k && l.some((x) => x.state === 'draft')) stored.push({ id: l[0].item, item: null, stamp: 'new', at: null, by: null, sort: 1e9 })
    const all: RecordRow[] = []
    for (const s of stored) {
      const l = open.get(keyOf(t.id, place, s.id)) ?? [], draft = apply(t, s.id, s.item, l.filter((x) => x.state === 'draft')), item = draft ?? s.item
      if (!item) continue
      const at = roomOf(manifest, t, item), row: RecordRow = {
        type: t.id, id: s.id, exhibition: place, title: titleOf(t, item, s.id), picture: t.picturePath ? ((getAt(item, t.picturePath) as string | undefined) ?? null) : null, room: at.room, stand: at.stand,
        state: stateOf(s.item, draft, seen(t, s), l), base: baseOf(s, l), item, proposals: l.filter((x) => x.state === 'proposed').length, updatedAt: s.at, updatedBy: s.by, ...lastOf(s, l, past.get(keyOf(t.id, place, s.id))), ...(s.built ? { built: true as const } : {}),
      }
      all.push(row)
    }
    // before anything is left out, so that a number stays with its work
    for (const same of Map.groupBy(all, (r) => r.title).values()) if (same.length > 1) [...same].sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true })).forEach((r, i) => { r.twin = { at: i + 1, of: same.length } })
    rows.push(...all.filter((r) => !((q && !`${r.title} ${r.id} ${JSON.stringify(r.item)}`.toLowerCase().includes(q)) || (room && r.room !== room) || (state && r.state !== state))))
  }
  const empty = p.get('empty'), sort = p.get('sort'), down = isDown(p) ? -1 : 1, by = p.get('by')
  const theirs = by ? rows.filter((r) => r.changedBy === by) : rows
  const kept = empty ? theirs.filter((r) => { const v = stepsOf(empty) ? getAt(r.item, empty) : bad('That is not a field.', 'empty'); return v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length) }) : theirs
  if (sort) {
    const of = (r: RecordRow): unknown => (sort === 'title' || sort === 'room' || sort === 'stand' || sort === 'state' || sort === 'changedBy' ? r[sort] : sort === 'changed' ? r.changedAt && Date.parse(r.changedAt) : stepsOf(sort) ? getAt(r.item, sort) : bad('That is not a field.', 'sort'))
    // records without a value come last, whichever way
    kept.sort((a, b) => { const x = of(a) ?? '', y = of(b) ?? ''; return x === '' || y === '' ? Number(x === '') - Number(y === '') : down * (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'en', { numeric: true })) })
  }
  const from = Math.max(0, Number(p.get('cursor')) || 0), limit = Math.min(500, Math.max(1, Number(p.get('limit')) || 100))
  return { items: kept.slice(from, from + limit), next: from + limit < kept.length ? String(from + limit) : null, total: kept.length, people: [...new Set(rows.flatMap((r) => r.changedBy ?? []))].sort() }
}

function valuesOf(manifest: Manifest, t: ContentType, stored: Item | null, draft: Item | null, open: ChangeRow[]): FieldValue[] {
  const own = (i: Item | null, path: string) => { const v = i ? getAt(i, path) : undefined; return v === undefined || v === null || v === '' ? undefined : v }
  const inherited = (f: Field): Pick<FieldValue, 'value' | 'from' | 'says'> => {
    const h = f.inherited
    if (!h) return { value: null, from: 'none', says: null }
    const v = h.from === 'field' && h.path ? own(draft ?? stored, h.path) : (h.value as Json | undefined)
    return { value: v ?? null, from: 'inherited', says: h.says ?? (h.from === 'field' && h.path ? (t.fields.find((x) => x.path === h.path)?.label ?? null) : h.from === 'room' ? (manifest.rooms.find((r) => r.id === roomOf(manifest, t, draft ?? stored).room)?.name ?? null) : null) }
  }
  return t.fields.filter((f) => !/\[\]|\*|\{/.test(f.path)).map((f) => {
    const now = own(draft, f.path), was = own(stored, f.path), drafted = open.some((x) => x.state === 'draft') && JSON.stringify(now) !== JSON.stringify(was), under = inherited(f)
    return {
      path: f.path, ...(now !== undefined ? { value: now, from: drafted ? 'draft' as const : 'record' as const, says: null } : drafted ? { ...under, from: 'draft' as const } : under),
      otherwise: now === undefined || !f.inherited ? null : under,
    }
  })
}

/** What the museum's check says of one record by itself, as a problem and not as an error. */
export function tryClean(gate: Gate | null, t: ContentType, item: Item, stored: Item | null, writer: { restoring?: boolean; admin?: boolean } = {}): { item: Item | null; problem: Problem | null; adminOnly: boolean } {
  // a value is asked about by askValues: the museum's gate knows only its records
  if (!gate || isValue(t)) return { item, problem: null, adminOnly: false }
  try { return { item: gate.normalise(t.id, item, stored, writer), problem: null, adminOnly: false } } catch (e) {
    const r = refusalOf(e)
    if (!r) throw e
    return { item: null, problem: { level: 'block', on: item.id, type: t.id, field: r.field, message: r.message }, adminOnly: r.adminOnly === true }
  }
}

export async function oneRecord(c: Call): Promise<RecordAnswer> {
  const m = c.museum, t = typeIn(m, c.params.type), ex = await placeIn(c.db, m, t, c.url.searchParams.get('exhibition')), id = t.many ? c.params.id : t.id
  const [s, open] = await Promise.all([readOne(c.db, m, t, ex, id), openChanges(c.db, m.id, { type: t.id, exhibition: ex, id })])
  if (!s.item && t.many && !open.length) return notFound('There is no such record. It may have been deleted.')
  const drafts = open.filter((x) => x.state === 'draft'), draft = apply(t, id, s.item, drafts), seen = (await seenBy(c.db, m, ex))(t, s)
  const { problem } = draft && drafts.length ? tryClean(await gateFor(m), t, draft, s.item, { admin: c.access.rights.includes('publish') && !c.who.agent }) : { problem: null }
  return {
    type: t.id, id, exhibition: ex, title: titleOf(t, draft ?? s.item, id), state: stateOf(s.item, draft, seen, open), published: s.item, draft, seen: seen === undefined ? s.item : seen,
    base: baseOf(s, open), hold: await holdOf(c.db, m.id, t.id, ex, id, !!c.who.agent), updatedAt: s.at, updatedBy: s.by, ...(s.built ? { built: true as const } : {}), values: valuesOf(typesOf(m), t, s.item, draft, open), changes: open.map((x) => toChange(m, x, isStale(s, x))),
    conflicts: drafts.filter((x) => isStale(s, x)).map((x) => conflictOf(t, s, x, open)), problems: problem ? [problem] : [],
  }
}

interface Rev { id: number; op: string; json: Item | null; by: string | null; at: string }
/**
 * The museum's own history, and under it what the record was before it was first published from here. What a museum's build brought
 * has no revision of its own, and its first change would otherwise have nothing to go back to. We keep that state with the
 * publication; its number, below zero, is the version's. Nothing is added to the museum's table, which stays as its server writes it.
 */
async function revisions(q: Q, m: MuseumInfo, t: ContentType, ex: string | null, id: string): Promise<Rev[]> {
  const found = await kept(q, m, t, ex, id)
  const all = await q.query<{ number: number; at: string; h: Held }>(
    `SELECT b.number, b.at, h.value AS h FROM sd_batches b, jsonb_array_elements(b.held) h
     WHERE b.museum = $1 AND b.state = 'published' AND h.value->>'type' = $2 AND h.value->>'id' = $3 AND h.value->>'exhibition' IS NOT DISTINCT FROM $4 ORDER BY b.at, b.number`, [m.id, t.id, id, ex]), b = all[0], rows = found.map((r) => noted(r, all))
  if (!b?.h.before || rows.some((r) => Date.parse(r.at) < Date.parse(b.h.since?.began ?? b.at))) return rows
  return [...rows, { id: -b.number, op: 'before', json: b.h.before, by: b.h.since?.by ?? null, at: b.h.since?.at ?? b.at }]
}
/** Where a maker's words were, the museum's own table has nothing (erase.ts); what was published then has the note that they stood there. */
function noted(r: Rev, all: { at: string; h: Held }[]): Rev {
  const h = all.filter((b) => Date.parse(b.h.since?.began ?? b.at) <= Date.parse(r.at)).at(-1)?.h, was = h?.after ?? h?.before
  let json = r.json
  if (json && was) strings(was, '', (path, text) => { if (MARK.test(text) && !getAt(json, path)) json = setAt(json!, path, text) ?? json })
  return json === r.json ? r : { ...r, json }
}
async function kept(q: Q, m: MuseumInfo, t: ContentType, ex: string | null, id: string): Promise<Rev[]> {
  const s = t.store
  if (s.table === 'content_items') return q.query<Rev>('SELECT id, op, json, actor_email AS by, created_at AS at FROM content_revisions WHERE site = $1 AND exhibition_id = $2 AND collection = $3 AND item_id = $4 ORDER BY id DESC', [m.id, ex, s.collection, t.many ? id : (s.id ?? t.id)])
  if (s.table === 'market_listings') return q.query<Rev>('SELECT id, op, json, actor_email AS by, created_at AS at FROM market_revisions WHERE site = $1 AND listing_id = $2 ORDER BY id DESC', [m.id, id])
  // the museums keep no history of these: only what was published from here is known
  const rows = await q.query<{ number: number; by_email: string; at: string; held: Held[] }>("SELECT number, by_email, at, held FROM sd_batches WHERE museum = $1 AND state = 'published' ORDER BY at DESC, number DESC", [m.id])
  return rows.flatMap((r) => r.held.filter((h) => h.type === t.id && h.id === id && h.exhibition === ex).map((h) => ({ id: r.number, op: h.op, json: h.after ?? h.before, by: r.by_email, at: r.at })))
}
export interface Held { type: string; id: string; exhibition: string | null; title: string; op: 'create' | 'update' | 'delete' | 'restore'; before: Item | null; after: Item | null; /** When, and by whom, `before` was written. */ since?: { at: string | null; by: string | null; /** The publication: what the museum's history has from before this moment was there already. */ began: string } }

export async function history(c: Call): Promise<{ items: Version[] }> {
  const p = c.url.searchParams, t = typeIn(c.museum, p.get('type') ?? ''), id = t.many ? (p.get('id') ?? bad('Which record?', 'id')) : t.id, ex = await placeIn(c.db, c.museum, t, p.get('exhibition'))
  const rows = await revisions(c.db, c.museum, t, ex, id)
  return { items: rows.map((r, i) => { const item = r.json && { ...r.json, id }; return { rev: r.id, at: r.at, by: r.by, op: r.op, item, changed: r.op === 'delete' ? [] : differences(t, rows[i + 1]?.json ? { ...rows[i + 1].json!, id } : null, item) } }) }
}
/** The record as it was at a version. */
export async function atVersion(q: Q, m: MuseumInfo, t: ContentType, ex: string | null, id: string, rev: number): Promise<Item> {
  const r = (await revisions(q, m, t, ex, id)).find((x) => x.id === rev)
  if (!r?.json) return notFound('That version is no longer kept.')
  // words that a maker took back do not come back with it
  const item: Item = { ...r.json, id }, gone = await goneOf(q, m.id)
  return gone ? gone.strip(item, { type: t.id, exhibition: ex, id }, true, (await readOne(q, m, t, ex, id)).item) : item
}

export async function trash(c: Call): Promise<{ items: TrashItem[] }> {
  const m = c.museum, out: TrashItem[] = []
  for (const t of typesOf(m).types.filter((x) => x.many)) {
    const s = t.store
    if (s.table === 'exhibitions') continue // they lie in the bin, with all that was in them
    if (s.table === 'content_items') {
      const ex = await placeSeen(c.db, m, t, c.url.searchParams.get('exhibition'))
      const rows = await c.db.query<{ id: number; item_id: string; json: Item | null; by: string | null; at: string }>(
        `SELECT r.id, r.item_id, r.json, r.actor_email AS by, r.created_at AS at FROM content_revisions r
         WHERE r.site = $1 AND r.exhibition_id = $2 AND r.collection = $3 AND r.op = 'delete'
           AND r.id = (SELECT max(x.id) FROM content_revisions x WHERE x.site = r.site AND x.exhibition_id = r.exhibition_id AND x.collection = r.collection AND x.item_id = r.item_id)
           AND NOT EXISTS (SELECT 1 FROM content_items ci WHERE ci.exhibition_id = r.exhibition_id AND ci.collection = r.collection AND ci.id = r.item_id)
         ORDER BY r.id DESC LIMIT 500`, [m.id, ex, s.collection])
      for (const r of rows) if (!s.kind || r.json?.kind === s.kind) out.push({ type: t.id, id: r.item_id, exhibition: ex, title: titleOf(t, r.json, r.item_id), at: r.at, by: r.by, rev: r.id })
    } else {
      const gone = new Map<string, { h: Held; at: string; by: string; rev: number }>()
      for (const b of await c.db.query<{ number: number; at: string; by_email: string; held: Held[] }>("SELECT number, at, by_email, held FROM sd_batches WHERE museum = $1 AND state = 'published' ORDER BY at, number", [m.id])) for (const h of b.held) if (h.type === t.id) { if (h.after) gone.delete(h.id); else gone.set(h.id, { h, at: b.at, by: b.by_email, rev: b.number }) }
      for (const { h, at, by, rev } of gone.values()) if (!(await readOne(c.db, m, t, h.exhibition, h.id)).item) out.push({ type: t.id, id: h.id, exhibition: h.exhibition, title: h.title, at, by, rev: s.table === 'market_listings' ? ((await revisions(c.db, m, t, h.exhibition, h.id))[0]?.id ?? rev) : rev })
    }
  }
  return { items: arranged(c.url.searchParams, out.sort((a, b) => b.at.localeCompare(a.at)), { name: (x) => x.title, made: (x) => Date.parse(x.at), by: (x) => x.by, kind: (x) => x.type }) }
}

/** Records as visitors get them: what is published and shown, without the fields for the staff. */
export async function published(q: Q, m: MuseumInfo, t: ContentType, ex: string | null): Promise<Item[]> {
  const seen = await seenBy(q, m, ex), staff = t.fields.filter((f) => f.staffOnly).map((f) => f.path.split(/[.[]/)[0])
  return (await readAll(q, m, t, ex)).flatMap((s) => {
    const x = seen(t, s), i = x === undefined ? s.item : x
    return !i || i.visible === false || i.held === true || i.status === 'draft' ? [] : [Object.fromEntries(Object.entries({ ...i, id: s.id }).filter(([k]) => !staff.includes(k))) as Item]
  })
}
