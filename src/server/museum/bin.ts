/**
 * The bin. What somebody deletes is taken out of the tables, so neither visitors nor the museum's own studio have it any more,
 * and lies here whole until somebody puts it back or an owner removes it for good. Nothing leaves by itself, except a visitor's
 * words when they ask for that, or after the days an owner has set (privacy.ts).
 *
 * A deleted record of an exhibition does not come here: its museum keeps it in its own history (records.ts, trash).
 */
import 'server-only'
import { randomUUID } from 'node:crypto'
import type { BinItem, BinKind, Right } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { config } from '../config'
import { json, nowIso, type Db, type Param, type Q, type Tx } from '../db'
import { bad, clash, HttpError, notAllowed, notFound, notReady, personOnly } from '../errors'
import { lockMuseum } from './drafts'
import { holdsWithout } from './erase'
import { needleOf, usesOf } from './files'
import { actorOf, log, studioLog, type Actor } from './log'
import { arranged } from './order'
import { lookOnly } from './registry'
import { filesOf } from './storage'
import { tilesOf } from './tiles'

/** Which tables a kind lies in, the first one first, and who may delete it and put it back. */
const KINDS: Record<BinKind, { tables: string[]; right: Right | 'work'; word: string }> = {
  file: { tables: ['media', 'sd_values'], right: 'works', word: 'the file' },
  exhibition: { tables: ['exhibitions', 'content_items'], right: 'settings', word: 'the exhibition' },
  story: { tables: ['sd_stories'], right: 'works', word: 'the story' },
  task: { tables: ['sd_tasks'], right: 'work', word: 'the task' },
  copy: { tables: ['sd_copies'], right: 'people', word: 'the safety copy' },
  comment: { tables: ['comments'], right: 'publish', word: '' },
  print: { tables: ['visitor_prints'], right: 'publish', word: '' },
  enquiry: { tables: ['market_enquiries'], right: 'shop', word: '' },
}
/** Nothing of it lies in a table of the museums or in their files. */
const isOurs = (k: BinKind) => KINDS[k].tables.every((t) => t.startsWith('sd_'))
/** Why it must stay where it is; null: it may go. */
const shut = (c: Call, k: BinKind) => (isOurs(k) ? null : lookOnly(c.museum))
const open = (c: Call, k: BinKind) => { const why = shut(c, k); if (why) throw new HttpError(409, 'look_only', why) }
interface Part { table: string; rows: Record<string, unknown>[] }
export interface BinRow { id: string; museum: string; kind: BinKind; item: string; title: string; says: string; by_email: string; at: string; going_at: string | null; holds: Part[] }

const COLUMN = /^[a-z][a-z0-9_]*$/
/** Takes rows out of their tables and keeps them. `parts`: for each table of the kind which rows, as a WHERE. */
export async function toBin(q: Tx, museum: string, a: Actor, x: { kind: BinKind; item: string; title: string; says?: string }, parts: [where: string, params: Param[]][]): Promise<BinRow> {
  const holds: Part[] = []
  for (const [i, [where, params]] of parts.entries()) {
    const table = KINDS[x.kind].tables[i]
    // as Postgres writes them itself: every column, whatever a museum adds later
    holds.push({ table, rows: (await q.query<{ r: Record<string, unknown> }>(`WITH gone AS (DELETE FROM ${table} WHERE ${where} RETURNING *) SELECT to_jsonb(gone) AS r FROM gone`, params)).map((r) => r.r) })
  }
  if (holds[0].rows.length !== 1) return notFound('It is not there any more.')
  // what a maker took back meanwhile neither lies here nor comes back from here
  const kept = await holdsWithout(q, museum, x.kind, holds)
  return (await q.one<BinRow>('INSERT INTO sd_bin (id, museum, kind, item, title, says, by_email, at, holds) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *', [randomUUID(), museum, x.kind, x.item, x.title.slice(0, 300), x.says ?? '', a.email, nowIso(), json(kept)]))!
}
/** Puts the rows where they were. */
export async function outOfBin(q: Tx, r: BinRow): Promise<void> {
  for (const p of r.holds) {
    if (!KINDS[r.kind].tables.includes(p.table)) throw new Error('not a table of this kind')
    for (const row of p.rows) {
      const cols = Object.keys(row)
      if (!cols.every((c) => COLUMN.test(c))) throw new Error('not a column')
      const list = cols.map((c) => `"${c}"`).join(', ')
      const n = await q.run(`INSERT INTO ${p.table} (${list}) SELECT ${list} FROM jsonb_populate_record(NULL::${p.table}, $1::jsonb) ON CONFLICT DO NOTHING`, [json(row)]).catch((e: { code?: string }) => { if (e.code === '23503') return clash('The account it belongs to no longer exists, so it cannot be put back.'); throw e })
      if (!n) return clash('Something else has taken its place meanwhile. Delete or rename that first.')
    }
  }
  await q.run('DELETE FROM sd_bin WHERE id = $1', [r.id])
}
export const inBin = (q: Q, museum: string, kind: BinKind, item: string) => q.one<BinRow>('SELECT * FROM sd_bin WHERE museum = $1 AND kind = $2 AND item = $3 AND going_at IS NULL ORDER BY at DESC LIMIT 1', [museum, kind, item])

/** What an agent sees of the bin: nothing of visitors, and no safety copies, which are an owner's. An exhibition it sees, and a person puts it back. */
const SEEN: BinKind[] = ['file', 'exhibition', 'story', 'task'], BACK: BinKind[] = ['file', 'story', 'task']
const may = (c: Call, k: BinKind) => { if (c.who.agent && !SEEN.includes(k)) return false; const r = KINDS[k].right; return r === 'work' ? c.access.rights.some((x) => x !== 'read') : c.access.rights.includes(r) }
const isOwner = (c: Call) => c.access.role === 'owner' && c.access.rights.includes('people')
const gone = <T extends { title: string; kind: string; by_email: string; at: string }>(p: URLSearchParams, rows: T[]) => arranged(p, rows, { name: (r) => r.title, made: (r) => Date.parse(r.at), by: (r) => r.by_email, kind: (r) => r.kind }).filter((r) => !p.get('kind') || r.kind === p.get('kind'))
async function list(c: Call): Promise<{ items: BinItem[] }> {
  const kinds = (Object.keys(KINDS) as BinKind[]).filter((k) => may(c, k) || (isOwner(c) && !c.who.agent)), rows = kinds.length ? await c.db.query<Omit<BinRow, 'holds'>>(`SELECT id, kind, item, title, says, by_email, at, going_at FROM sd_bin WHERE museum = $1 AND kind IN (${kinds.map((_, i) => `$${i + 2}`).join(', ')}) ORDER BY at DESC, id LIMIT 1000`, [c.museum.id, ...kinds]) : []
  return { items: gone(c.url.searchParams, rows).map((r) => ({ id: r.id, kind: r.kind, item: r.item, title: r.title, says: r.says, by: r.by_email, at: r.at, going: r.going_at !== null, canRestore: r.going_at === null && may(c, r.kind) && (!c.who.agent || BACK.includes(r.kind)) && !shut(c, r.kind), canRemove: isOwner(c) && !c.who.agent && !shut(c, r.kind) })) }
}
const find = async (q: Q, c: Call, lock = '') => (await q.one<BinRow>(`SELECT * FROM sd_bin WHERE museum = $1 AND id = $2${lock}`, [c.museum.id, c.params.id])) ?? notFound('It is no longer in the bin.')
const nameOf = (r: Pick<BinRow, 'kind' | 'title'>) => (KINDS[r.kind].word ? `${KINDS[r.kind].word} “${r.title}”` : r.title)
const STUDIO: Partial<Record<BinKind, [action: string, kind: string]>> = { file: ['media', 'media'], exhibition: ['exhibition', 'exhibition'], comment: ['comments', 'comment'], print: ['prints', 'print'], enquiry: ['market', 'enquiry'] }

async function restore(c: Call): Promise<{ ok: true }> {
  await c.db.tx(async (q) => {
    await lockMuseum(q, c.museum.id)
    const r = await find(q, c, ' FOR UPDATE'), a = actorOf(c.who, c.museum.id)
    if (!may(c, r.kind)) return notAllowed()
    if (c.who.agent && !BACK.includes(r.kind)) return personOnly()
    open(c, r.kind)
    if (r.going_at) return clash('It is being removed for good.')
    await outOfBin(q, r)
    // visitors do not get it by this: somebody looks, and publishes it
    if (r.kind === 'exhibition') { await q.run("UPDATE exhibitions SET status = 'draft', is_default = 0, updated_at = $3 WHERE id = $1 AND site = $2", [r.item, c.museum.id, nowIso()]); await bump(q) }
    const line = `Took ${nameOf(r)} out of the bin`, s = STUDIO[r.kind]
    if (s) await studioLog(q, c.museum.id, a, { action: `${s[0]}.restore`, kind: s[1], id: r.item, ...(r.kind === 'exhibition' ? { exhibition: r.item } : {}), line })
    await log(q, c.museum.id, a, 'bin-back', line, { kind: r.kind, id: r.item })
  })
  return { ok: true }
}
/** The number every museum's program looks at. The same as in stores.ts, which needs us. */
const bump = (q: Tx) => q.run("INSERT INTO meta (key, value) VALUES ('version', '1') ON CONFLICT (key) DO UPDATE SET value = CAST(CAST(meta.value AS INTEGER) + 1 AS TEXT)")

/** POST …/gone { title }: an owner's, after a sign-in of today, and with the title given back, so that it is that one and no other. */
async function removeForGood(c: Call): Promise<{ ok: true }> {
  if (!isOwner(c)) return notAllowed('Only an owner removes something for good.')
  const b = await c.json(), a = actorOf(c.who, c.museum.id)
  await c.db.tx(async (q) => {
    await lockMuseum(q, c.museum.id)
    const r = await find(q, c, ' FOR UPDATE')
    open(c, r.kind)
    if (b.title !== r.title) return bad('Say which one, by its title: it cannot be brought back afterwards.', 'title')
    if (r.going_at) return
    if (r.kind === 'file') await unused(q, c, r)
    if ((r.kind === 'file' || r.kind === 'print') && !filesOf(c.museum.id)) return notReady('The place for this museum’s files is not set up here.')
    await q.run('UPDATE sd_bin SET going_at = $2 WHERE id = $1', [r.id, nowIso()])
    const line = `Removed ${nameOf(r)} for good`, s = STUDIO[r.kind]
    if (s) await studioLog(q, c.museum.id, a, { action: `${s[0]}.purge`, kind: s[1], id: r.item, ...(r.kind === 'exhibition' ? { exhibition: r.item } : {}), line })
    await log(q, c.museum.id, a, 'bin-gone', line, { kind: r.kind, id: r.item })
  })
  if (!(await empty(c.db, await find(c.db, c)))) throw new HttpError(502, 'failed', 'Its files could not be removed yet. It cannot be put back any more, and it is tried again by itself.')
  return { ok: true }
}
/** What names the file now, or would again: a record, a change that waits, an exhibition in the bin. */
async function unused(q: Q, c: Call, r: BinRow) {
  const { uses, shown, waiting } = await usesOf(q, c.museum, r.holds[0].rows[0] as never)
  if (uses.length || shown) return clash(`“${r.title}” is used by “${uses[0]?.title ?? 'what visitors see'}”. Take it out there first, or put the file back.`)
  if (waiting) return clash('A change that waits uses this file. Publish it or take it back first.')
  if (await q.one("SELECT 1 FROM sd_bin WHERE museum = $1 AND kind = 'exhibition' AND strpos(holds::text, $2) > 0", [c.museum.id, needleOf(r.holds[0].rows[0] as never)])) return clash('An exhibition in the bin uses this file. Decide about that first.')
}
/** The files, and what hangs on it in other tables; then the row itself. False: not all of it went, and the scheduler tries again. */
async function empty(db: Db, r: BinRow): Promise<boolean> {
  try {
    const first = r.holds[0].rows[0] as Record<string, string>
    if (r.kind === 'file' || r.kind === 'print') {
      const f = filesOf(r.museum)
      if (!f) return false
      await f.removeAll(r.kind === 'print' ? [first.storage_key] : first.folder === 'deepzoom' ? await tilesOf(f, first.stored_name) : [`${first.folder}/${first.stored_name}`])
    }
    await db.tx(async (q) => {
      if (r.kind === 'exhibition') {
        // as the museum's own server does. One made since with the same name keeps what is its own
        await q.run('DELETE FROM content_revisions WHERE site = $1 AND exhibition_id = $2 AND created_at <= $3', [r.museum, r.item, r.at])
        await q.run('DELETE FROM analytics_events WHERE site = $1 AND exhibition_id = $2 AND received_at <= $3', [r.museum, r.item, Date.parse(r.at)])
        await q.run('DELETE FROM analytics_heat WHERE site = $1 AND exhibition_id = $2 AND (day < $3 OR NOT EXISTS (SELECT 1 FROM exhibitions WHERE id = $2))', [r.museum, r.item, r.at.slice(0, 10)])
      }
      if (r.kind === 'task') await q.run("DELETE FROM sd_remarks WHERE museum = $1 AND kind = 'task' AND item = $2", [r.museum, r.item])
      await q.run('DELETE FROM sd_bin WHERE id = $1', [r.id])
    })
    return true
  } catch (e) { console.error('[sutradhar] something in the bin did not go:', (e as { name?: string }).name, (e as { code?: string }).code ?? ''); return false }
}
/** For the scheduler: what an owner removed and whose files did not all go. */
export async function emptyBin(db: Db): Promise<number> {
  let n = 0
  for (const r of await db.query<BinRow>("SELECT * FROM sd_bin WHERE going_at < now() - interval '1 minute' ORDER BY going_at LIMIT 20")) if ((isOurs(r.kind) || !config.lookOnly(r.museum)) && await empty(db, r)) n++
  return n
}

const M = '/museums/:m/bin'
export const binRoutes: Route[] = [
  { method: 'GET', path: M, for: 'read', agents: 'read', writes: null, run: list },
  { method: 'POST', path: `${M}/:id/restore`, for: 'read', agents: 'draft', writes: 'bin', run: restore },
  { method: 'POST', path: `${M}/:id/gone`, for: 'people', agents: 'never', fresh: true, writes: 'bin', run: removeForGood },
]
