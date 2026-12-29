/**
 * A maker took a story back: its words leave everything that is kept, not only what is seen. In our own tables the note takes their
 * place, that a story stood here and when it was taken back; in what a museum keeps itself (its history, its older releases) nothing stands
 * there any more, since its own studio may bring such a version back, and the note is no text for visitors. What is on the site now is not
 * touched here: a person takes it off (publish.ts), and what that writes down is cleaned again.
 *
 * Two things cannot be read here: the sounds of the library, which a person removes, and letters, which are sealed and hold no words of records.
 */
import 'server-only'
import { createHash } from 'node:crypto'
import { gunzipSync, gzipSync } from 'node:zlib'
import type { ContentType, Item } from '@/shared/manifest'
import { config } from '../config'
import { json, nowIso, type Param, type Q, type Tx } from '../db'
import { inReleases } from './built'
import { goneOf, Gone, type At, type EndRow, type PlaceRow } from './consent'
import { log } from './log'
import { stable } from './paths'
import { findMuseum, type MuseumInfo } from './registry'

type Part = { table: string; rows: Record<string, unknown>[] }
type Row = Record<string, unknown>

/** Rows of one of our tables in which people and agents write: the note in place of the words. */
const OURS: { table: string; key: string[]; of: string[]; mine?: string }[] = [
  { table: 'sd_points', key: ['id'], of: ['words', 'mends'] }, { table: 'sd_tasks', key: ['id'], of: ['title', 'link'] }, { table: 'sd_remarks', key: ['id'], of: ['title', 'text'] },
  { table: 'sd_routines', key: ['id'], of: ['name', 'request'] }, { table: 'sd_jobs', key: ['id'], of: ['request', 'steps'], mine: '(museum = $1 OR home IS NOT NULL)' }, { table: 'sd_prepared', key: ['id'], of: ['why', 'note', 'seen'] },
  { table: 'sd_story_places', key: ['id'], of: ['title'] }, { table: 'sd_holds', key: ['type', 'item', 'exhibition'], of: ['title'] }, { table: 'sd_links_seen', key: ['check_id', 'url'], of: ['places'] },
  { table: 'sd_site_checks', key: ['story'], of: ['looked'] }, { table: 'sd_log', key: ['id'], of: ['line'], mine: 'museum = $1 AND length(line) > 20' },
]
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

/** Which record a row of `content_items` or of its history is. */
function atOf(m: MuseumInfo, exhibition: string, collection: string, id: string, item: unknown): At | null {
  const kind = isObject(item) ? item.kind : undefined
  const t = m.manifest?.types.find((x) => x.store.table === 'content_items' && x.store.collection === collection && (x.many ? !x.store.kind || x.store.kind === kind : (x.store.id ?? x.id) === id))
  return t ? { type: t.id, exhibition, id: t.many ? id : t.id } : null
}
/** A release: the works, the film, the hour and the texts, once whole and once as what differs from the build. */
function release(g: Gone, m: MuseumInfo, ex: string, row: Row): Row {
  const types = m.manifest!.types.filter((t) => t.shows === 'release'), pieces = types.find((t) => t.many), film = types.find((t) => !t.many && t.store.table === 'content_items' && t.store.id === 'film'), texts = types.find((t) => t.store.table === 'exhibitions')
  const r = (t: ContentType | undefined, id?: string): At | null => (t ? { type: t.id, exhibition: ex, id: id ?? t.id } : null), one = (p: unknown) => g.clean(p, isObject(p) && typeof p.id === 'string' ? r(pieces, p.id) : null, 'nothing')
  const part = (v: unknown): unknown => (!isObject(v) ? v : {
    ...v,
    ...(Array.isArray(v.pieces) ? { pieces: v.pieces.map(one) } : isObject(v.pieces) ? { pieces: Object.fromEntries(Object.entries(v.pieces).map(([id, p]) => [id, g.clean(p, r(pieces, id), 'nothing')])) } : {}),
    ...(Array.isArray(v.added) ? { added: v.added.map(one) } : {}), ...('film' in v ? { film: g.clean(v.film, r(film), 'nothing', 'stops') } : {}), ...('texts' in v ? { texts: g.clean(v.texts, r(texts), 'nothing') } : {}),
  })
  return { ...row, content: part(row.content), ...('over' in row ? { over: part(row.over) } : {}), ...(typeof row.note === 'string' ? { note: g.clean(row.note, null, 'nothing') } : {}) }
}
interface Kept { type: string; exhibition: string | null; items: Item[] }
const copy = (g: Gone, kept: Kept[]): Kept[] => kept.map((k) => ({ ...k, items: k.items.map((i) => g.clean(i, { type: k.type, exhibition: k.exhibition, id: i.id }, 'note')) }))
/** What a safety copy holds, without such words. */
export const copyWithout = (g: Gone | null, kept: Kept[]): Kept[] => (g ? copy(g, kept) : kept)
/** The bytes of a stored copy; null: there is nothing to change in it. */
function repack(g: Gone, bytes: Buffer): { bytes: Buffer; hash: string } | null {
  const was = JSON.parse(gunzipSync(bytes).toString('utf8')) as Kept[], now = stable(copy(g, was))
  return now === stable(was) ? null : { bytes: gzipSync(now), hash: createHash('sha256').update(now).digest('hex') }
}

/** What lies in the bin goes back into its tables one day, and some of them are the museum's: there nothing stands in its place. Visitors' own words are theirs. */
function holds(g: Gone, m: MuseumInfo, kind: string, parts: Part[]): Part[] {
  if (['comment', 'print', 'enquiry'].includes(kind)) return parts
  if (kind === 'copy') return parts.map((p) => ({ ...p, rows: p.rows.map((r) => { const x = typeof r.content === 'string' && r.content.startsWith('\\x') ? repack(g, Buffer.from(r.content.slice(2), 'hex')) : null; return x ? { ...r, content: `\\x${x.bytes.toString('hex')}`, hash: x.hash } : r }) }))
  if (kind !== 'exhibition') return parts.map((p) => ({ ...p, rows: g.clean(p.rows, null, p.table.startsWith('sd_') ? 'note' : 'nothing') }))
  const releases = inReleases(m) ? m.manifest!.publishing!.releases!.collection : null
  return parts.map((p) => ({ ...p, rows: p.rows.map((r) => (p.table !== 'content_items' ? g.clean(r, null, 'nothing') : { ...r, json: r.collection === releases && isObject(r.json) ? release(g, m, String(r.exhibition_id), r.json) : g.clean(r.json, atOf(m, String(r.exhibition_id), String(r.collection), String(r.id), r.json), 'nothing') })) }))
}
/** For the bin, when something is put into it or taken out. */
export async function holdsWithout(q: Q, museum: string, kind: string, parts: Part[]): Promise<Part[]> {
  const g = await goneOf(q, museum)
  return g ? holds(g, await findMuseum(q, museum), kind, parts) : parts
}

const changed = (a: unknown, b: unknown) => json(a) !== json(b)
/**
 * `ends`: the stories just taken back, or of which a person has just said that one more place came from them; everything that is kept is looked
 * through for them. `of`: records just written by a publication; only what is kept of these is looked through, for all that was ever taken back.
 */
export async function erase(q: Tx, m: MuseumInfo, o: { ends: EndRow[] } | { of: At[] }): Promise<void> {
  const all = 'ends' in o, only = all ? null : o.of
  if (all ? !o.ends.length : !only!.length) return
  const g = all ? new Gone(o.ends, await q.query<PlaceRow>('SELECT * FROM sd_story_places WHERE museum = $1 AND story IN (SELECT jsonb_array_elements_text($2::jsonb))', [m.id, json(o.ends.map((e) => e.story))])) : await goneOf(q, m.id)
  if (!g) return
  await changes(q, m, g, only)
  await batches(q, m, g, only)
  const n = await theirs(q, m, g, only)
  if (n && config.lookOnly(m.id)) await log(q, m.id, { id: null, email: ('ends' in o && o.ends[0].by_email) || '', agent: null }, 'lock-passed', `Passed the lock of a museum that can only be looked at, because a maker took back a story: the words left ${n} earlier ${n === 1 ? 'version' : 'versions'} the museum keeps, and nothing else is written`)
  if (!all) return
  for (const { id } of await q.query<{ id: string }>('SELECT id FROM sd_copies WHERE museum = $1', [m.id])) {
    const r = await q.one<{ b: string }>("SELECT encode(content, 'base64') AS b FROM sd_copies WHERE museum = $1 AND id = $2", [m.id, id]), x = r && repack(g, Buffer.from(r.b, 'base64'))
    if (x) await q.run("UPDATE sd_copies SET content = decode($3, 'base64'), hash = $4 WHERE museum = $1 AND id = $2", [m.id, id, x.bytes.toString('base64'), x.hash])
  }
  for (const r of await q.query<{ id: string; kind: string; title: string; says: string; holds: Part[] }>('SELECT id, kind, title, says, holds FROM sd_bin WHERE museum = $1 FOR UPDATE', [m.id])) {
    const now = { title: g.hide(r.title), says: g.hide(r.says), holds: holds(g, m, r.kind, r.holds) }
    if (changed(now, { title: r.title, says: r.says, holds: r.holds })) await q.run('UPDATE sd_bin SET title = $3, says = $4, holds = $5 WHERE museum = $1 AND id = $2', [m.id, r.id, now.title, now.says, json(now.holds)])
  }
  for (const t of OURS) for (const r of await q.query<Row>(`SELECT ${[...t.key, ...t.of].join(', ')} FROM ${t.table} WHERE ${t.mine ?? 'museum = $1'}`, [m.id])) {
    const now = t.of.map((k) => g.hide(r[k]))
    if (now.every((v, i) => v === r[t.of[i]])) continue
    const n = t.key.length
    await q.run(`UPDATE ${t.table} SET ${t.of.map((k, i) => `${k} = $${n + 2 + i}`).join(', ')} WHERE ${t.mine ?? 'museum = $1'} AND ${t.key.map((k, i) => `${k} = $${i + 2}`).join(' AND ')}`, [m.id, ...t.key.map((k) => r[k] as Param), ...now.map((v) => (typeof v === 'string' || v === null ? v : json(v)) as Param)])
  }
  // a machine still at work on the words stops; of one that is through, only what it was given is cleaned
  for (const r of await q.query<{ job: string; tasks: unknown; open: boolean }>("SELECT k.job, k.tasks, j.state IN ('waiting', 'running', 'paused') AS open FROM sd_makes k JOIN sd_jobs j ON j.id = k.job WHERE k.museum = $1", [m.id])) {
    const now = g.hide(r.tasks)
    if (now === r.tasks) continue
    await q.run('DELETE FROM sd_make_parts WHERE museum = $1 AND job = $2', [m.id, r.job])
    if (!r.open) { await q.run('UPDATE sd_makes SET tasks = $3 WHERE museum = $1 AND job = $2', [m.id, r.job, json(now)]); continue }
    await q.run('DELETE FROM sd_makes WHERE museum = $1 AND job = $2', [m.id, r.job])
    await q.run("UPDATE sd_jobs SET state = 'stopped', steps = steps || $2::jsonb, updated_at = $3 WHERE id = $1 AND museum = $4", [r.job, json([{ at: nowIso(), text: 'Stopped: a maker took back a story it had read.' }]), nowIso(), m.id])
  }
  // files taken out for a day, and what a check or a tool has kept so that it is not asked twice
  await q.run('DELETE FROM sd_exports WHERE museum = $1 AND bytes IS NOT NULL', [m.id])
  for (const r of await q.query<{ key: string; json: unknown }>('SELECT key, json FROM sd_checks WHERE museum = $1', [m.id])) if (g.hide(r.json) !== r.json) await q.run('DELETE FROM sd_checks WHERE museum = $1 AND key = $2', [m.id, r.key])
  // answers kept for a program are a person's and name no museum
  for (const r of await q.query<{ hash: string; holds: unknown }>("SELECT hash, holds FROM sd_once WHERE holds <> '{}'")) { const now = g.hide(r.holds); if (now !== r.holds) await q.run('UPDATE sd_once SET holds = $2 WHERE hash = $1', [r.hash, json(now)]) }
}

const LIST = 'jsonb_to_recordset($2::jsonb) AS o(type text, id text, exhibition text)'
async function changes(q: Tx, m: MuseumInfo, g: Gone, only: At[] | null) {
  type C = { id: number; type: string; item: string; exhibition: string | null; path: string; title: string; why: string | null; before: unknown; after: unknown; state: string }
  for (const r of await q.query<C>(`SELECT c.id, c.type, c.item, c.exhibition, c.path, c.title, c.why, c.before, c.after, c.state FROM sd_changes c${only ? ` JOIN ${LIST} ON o.type = c.type AND o.id = c.item AND o.exhibition IS NOT DISTINCT FROM c.exhibition` : ''} WHERE c.museum = $1`, only ? [m.id, json(only)] : [m.id])) {
    const at = { type: r.type, exhibition: r.exhibition, id: r.item }, before = g.clean(r.before, at, 'note', r.path), after = g.clean(r.after, at, 'note', r.path), title = g.hide(r.title), why = g.hide(r.why)
    if (before === r.before && after === r.after && title === r.title && why === r.why) continue
    // one that waits with such words in it does not wait any more: the note is no text for the museum
    const drop = after !== r.after && (r.state === 'draft' || r.state === 'proposed')
    await q.run(`UPDATE sd_changes SET before = $3, after = $4, title = $5, why = $6${drop ? ", state = 'undone', decided_by = 'maker', decided_at = $7" : ''} WHERE museum = $1 AND id = $2`, [m.id, r.id, json(before), json(after), title, why, ...(drop ? [nowIso()] : [])])
  }
}
async function batches(q: Tx, m: MuseumInfo, g: Gone, only: At[] | null) {
  type H = At & { title: string; before: Item | null; after: Item | null }
  for (const r of await q.query<{ number: number; note: string; failure: string | null; held: H[] }>(`SELECT number, note, failure, held FROM sd_batches b WHERE museum = $1${only ? ` AND EXISTS (SELECT 1 FROM jsonb_array_elements(b.held) h JOIN ${LIST} ON o.type = h.value->>'type' AND o.id = h.value->>'id' AND o.exhibition IS NOT DISTINCT FROM h.value->>'exhibition')` : ''}`, only ? [m.id, json(only)] : [m.id])) {
    const held = r.held.map((h) => ({ ...h, title: g.hide(h.title), before: g.clean(h.before, h, 'note'), after: g.clean(h.after, h, 'note') })), note = g.hide(r.note), failure = g.hide(r.failure)
    if (changed(held, r.held) || note !== r.note || failure !== r.failure) await q.run('UPDATE sd_batches SET held = $3, note = $4, failure = $5 WHERE museum = $1 AND number = $2', [m.id, r.number, json(held), note, failure])
  }
}
/** What the museum keeps of its records: earlier versions, and the releases that are not on show. */
async function theirs(q: Tx, m: MuseumInfo, g: Gone, only: At[] | null): Promise<number> {
  const man = m.manifest
  let n = 0
  if (!man) return 0
  const rows = (table: string) => only?.flatMap((a) => { const t = man.types.find((x) => x.id === a.type), s = t?.store; return s?.table !== table ? [] : [{ type: s.table === 'content_items' ? s.collection : '', id: s.table === 'content_items' && !t!.many ? (s.id ?? t!.id) : a.id, exhibition: a.exhibition }] })
  const items = rows('content_items'), listings = rows('market_listings')
  if (!items || items.length) for (const r of await q.query<{ id: number; exhibition_id: string; collection: string; item_id: string; json: unknown }>(`SELECT r.id, r.exhibition_id, r.collection, r.item_id, r.json FROM content_revisions r${items ? ` JOIN ${LIST} ON o.type = r.collection AND o.id = r.item_id AND o.exhibition = r.exhibition_id` : ''} WHERE r.site = $1 AND r.json IS NOT NULL`, items ? [m.id, json(items)] : [m.id])) {
    const now = g.clean(r.json, atOf(m, r.exhibition_id, r.collection, r.item_id, r.json), 'nothing')
    if (now !== r.json) n += await q.run('UPDATE content_revisions SET json = $3 WHERE site = $1 AND id = $2', [m.id, r.id, json(now)])
  }
  const listing = man.types.find((t) => t.store.table === 'market_listings')
  if (listing && (!listings || listings.length)) for (const r of await q.query<{ id: number; listing_id: string; json: unknown }>(`SELECT r.id, r.listing_id, r.json FROM market_revisions r${listings ? ` JOIN ${LIST} ON o.id = r.listing_id` : ''} WHERE r.site = $1 AND r.json IS NOT NULL`, listings ? [m.id, json(listings)] : [m.id])) {
    const now = g.clean(r.json, { type: listing.id, exhibition: null, id: r.listing_id }, 'nothing')
    if (now !== r.json) n += await q.run('UPDATE market_revisions SET json = $3 WHERE site = $1 AND id = $2', [m.id, r.id, json(now)])
  }
  if (inReleases(m)) {
    const c = man.publishing!.releases!, live = new Map((await q.query<{ ex: string; n: number | null }>("SELECT ci.exhibition_id AS ex, (ci.json->>'release')::int AS n FROM content_items ci JOIN exhibitions e ON e.id = ci.exhibition_id WHERE e.site = $1 AND ci.collection = $2 AND ci.id = $3", [m.id, c.live.collection, c.live.id])).map((x) => [x.ex, x.n]))
    for (const { ex, id } of await q.query<{ ex: string; id: string }>('SELECT ci.exhibition_id AS ex, ci.id FROM content_items ci JOIN exhibitions e ON e.id = ci.exhibition_id WHERE e.site = $1 AND ci.collection = $2', [m.id, c.collection])) {
      // the one on show is what stands on the site: it goes by a publication
      if (Number(id.slice(1)) === live.get(ex)) continue
      const r = await q.one<{ json: Row }>('SELECT json FROM content_items WHERE exhibition_id = $1 AND collection = $2 AND id = $3 AND EXISTS (SELECT 1 FROM exhibitions WHERE id = $1 AND site = $4)', [ex, c.collection, id, m.id]), now = r && release(g, m, ex, r.json)
      if (now && changed(now, r!.json)) n += await q.run('UPDATE content_items SET json = $5 WHERE exhibition_id = $1 AND collection = $2 AND id = $3 AND EXISTS (SELECT 1 FROM exhibitions WHERE id = $1 AND site = $4)', [ex, c.collection, id, m.id, json(now)])
    }
  }
  if (only) return n
  for (const r of await q.query<{ id: number; summary: string }>('SELECT id, summary FROM audit_log WHERE site = $1 AND length(summary) > 20', [m.id])) { const now = g.hide(r.summary); if (now !== r.summary) n += await q.run('UPDATE audit_log SET summary = $3 WHERE site = $1 AND id = $2', [m.id, r.id, now]) }
  return n
}
