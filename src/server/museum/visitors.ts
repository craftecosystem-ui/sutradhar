/** What visitors left and did: comments, prints, enquiries, and figures. Their words are data and are marked so. Nothing here waits to be published: hiding a comment hides it. */
import 'server-only'
import { randomUUID } from 'node:crypto'
import { BASE } from '@/shared/base'
import type { Enquiry, Figures, Page, VisitorComment, VisitorPrint } from '@/shared/types'
import type { Call } from '../api/call'
import { nowIso, stampAfter, type Param } from '../db'
import { bad, clash, notFound, notReady } from '../errors'
import { exhibitionOf, firstExhibition, readAll } from './stores'
import { toBin } from './bin'
import { actorOf, log, studioLog } from './log'
import { named, orderOf, wordsIn } from './order'
import { titleOf } from './paths'
import { filesOf } from './storage'

const pageOf = (c: Call) => { const p = c.url.searchParams; return { from: Math.max(0, Number(p.get('cursor')) || 0), limit: Math.min(200, Math.max(1, Number(p.get('limit')) || 50)) } }
/** `ways`: what else it can be sorted by beside its usual order; `text`: the columns in which words are looked for. */
async function paged<R, T>(c: Call, table: string, begin: string, params: Param[], ways: Record<string, string>, text: string, to: (r: R) => T, select = 't.*', join = ''): Promise<Page<T>> {
  const { from, limit } = pageOf(c), p = c.url.searchParams, usual = 't.created_at DESC, t.id', order = orderOf(p, { made: 't.created_at', ...ways }, usual) ?? usual
  const where = [begin, ...wordsIn(p, text, (v) => { params.push(v); return `$${params.length}` })].join(' AND ')
  const [rows, n] = await Promise.all([c.db.query<R & object>(`SELECT ${select} FROM ${table} t ${join} WHERE ${where} ORDER BY ${order} LIMIT ${limit + 1} OFFSET ${from}`, params), c.db.one<{ n: number }>(`SELECT count(*) AS n FROM ${table} t ${join} WHERE ${where}`, params)])
  return { items: rows.slice(0, limit).map((r) => to(r as R)), next: rows.length > limit ? String(from + limit) : null, total: n!.n }
}

/* ------------------------------------------------------------------ comments */
interface CommentRow { id: string; item_kind: string; item_id: string; body: string; hidden: number; created_at: string; display_name: string; email: string }
const toComment = (c: Call) => (r: CommentRow): VisitorComment => ({ id: r.id, name: r.display_name, email: !c.who.agent && c.access.rights.includes('publish') ? r.email : null, about: r.item_kind ? { kind: r.item_kind, id: r.item_id } : null, text: r.body, hidden: Number(r.hidden) === 1, at: r.created_at, untrusted: true })
const U = 'JOIN users u ON u.id = t.user_id', CS = 't.*, u.display_name, u.email'
export function comments(c: Call): Promise<Page<VisitorComment>> {
  const h = c.url.searchParams.get('hidden')
  return paged(c, 'comments', `t.site = $1${h === '1' || h === '0' ? ` AND t.hidden = ${h}` : ''}`, [c.museum.id], { name: named('u.display_name') }, 'u.display_name, t.body', toComment(c), CS, U)
}
async function onComment(c: Call, act: 'hide' | 'unhide' | 'delete'): Promise<CommentRow> {
  const a = actorOf(c.who, c.museum.id)
  return c.db.tx(async (q) => {
    const r = (await q.one<CommentRow>(`SELECT ${CS} FROM comments t ${U} WHERE t.id = $1 AND t.site = $2`, [c.params.id, c.museum.id])) ?? notFound('There is no such comment.')
    if (act !== 'delete') await q.run('UPDATE comments SET hidden = $3 WHERE id = $1 AND site = $2', [r.id, c.museum.id, act === 'hide' ? 1 : 0])
    // never the words: they must be able to go
    const what = `a comment ${r.item_kind ? `on ${r.item_kind} “${r.item_id}”` : 'in the guestbook'}`
    const line = `${{ hide: 'Hid', unhide: 'Showed', delete: 'Deleted' }[act]} ${what}`
    if (act === 'delete') await toBin(q, c.museum.id, a, { kind: 'comment', item: r.id, title: what }, [['id = $1 AND site = $2', [r.id, c.museum.id]]])
    await studioLog(q, c.museum.id, a, { action: `comments.${act}`, kind: 'comment', id: r.id, line, detail: { length: r.body.length } })
    await log(q, c.museum.id, a, 'visitors', line, { kind: 'comment', id: r.id })
    return { ...r, hidden: act === 'hide' ? 1 : 0 }
  })
}
export async function patchComment(c: Call) { const b = await c.json(); return typeof b.hidden === 'boolean' ? toComment(c)(await onComment(c, b.hidden ? 'hide' : 'unhide')) : bad('Send { hidden: true or false }.', 'hidden') }
export async function deleteComment(c: Call) { await onComment(c, 'delete'); return { ok: true } }

/* ------------------------------------------------------------------ prints */
interface PrintRow { id: string; display_name: string; motif: string; storage_key: string; url: string; width: number; height: number; status: VisitorPrint['status']; created_at: string; reviewed_by: string | null }
const PRIVATE = 'prints-pending/', STATES = ['pending', 'approved', 'rejected']
const toPrint = (c: Call) => (r: PrintRow): VisitorPrint => ({ id: r.id, url: r.status === 'approved' ? r.url : `${BASE}/api/museums/${c.museum.id}/prints/${encodeURIComponent(r.id)}/image`, name: r.display_name, motif: r.motif, status: r.status, width: r.width, height: r.height, at: r.created_at, reviewedBy: r.reviewed_by, untrusted: true })
export function prints(c: Call): Promise<Page<VisitorPrint>> {
  const s = c.url.searchParams.get('status')
  if (s && !STATES.includes(s)) return Promise.resolve(bad(`“status” is one of ${STATES.join(', ')}.`, 'status'))
  return paged(c, 'visitor_prints', `t.site = $1${s ? ' AND t.status = $2' : ''}`, [c.museum.id, ...(s ? [s] : [])], { name: named('t.display_name'), kind: named('t.motif'), state: 't.status' }, 't.display_name, t.motif', toPrint(c))
}
const store = (c: Call) => filesOf(c.museum.id) ?? notReady('The place for this museum’s files is not set up here.')
const printOf = async (c: Call) => (await c.db.one<PrintRow>('SELECT * FROM visitor_prints WHERE id = $1 AND site = $2', [c.params.id, c.museum.id])) ?? notFound('There is no such print.')
const nameOf = (r: PrintRow) => (r.display_name ? `the print by ${r.display_name}` : r.motif ? `a “${r.motif}” print` : 'an anonymous print')
const drop = (c: Call, key: string) => store(c).remove(key).catch((e: Error) => console.warn('[sutradhar] the file of a print stays behind:', e.name))

/** A print on the wall lies where everybody can open it, any other where nobody can. The file is copied first, and the old one goes once the row is saved. */
export async function patchPrint(c: Call): Promise<VisitorPrint> {
  const b = await c.json(), status = STATES.includes(b.status as string) ? (b.status as PrintRow['status']) : bad(`“status” is one of ${STATES.join(', ')}.`, 'status'), r = await printOf(c), f = store(c), a = actorOf(c.who, c.museum.id)
  const open = status === 'approved', moves = open === r.storage_key.startsWith(PRIVATE), key = moves ? `${open ? 'prints/' : PRIVATE}${randomUUID()}.png` : r.storage_key
  if (moves) await f.write(key, (await f.read(r.storage_key)) ?? clash('The file of this print is missing. Delete the print.'), 'image/png')
  let now: PrintRow
  try {
    now = await c.db.tx(async (q) => {
      const row = await q.one<PrintRow>('UPDATE visitor_prints SET status = $1, reviewed_at = $2, reviewed_by = $3, storage_key = $4, url = $5 WHERE id = $6 AND site = $7 AND storage_key = $8 RETURNING *', [status, status === 'pending' ? null : nowIso(), status === 'pending' ? null : a.email, key, moves ? (open ? f.urlOf(key) : '') : r.url, r.id, c.museum.id, r.storage_key])
      if (!row) return clash('This print changed meanwhile. Please look again.')
      const line = `${{ approved: 'Approved', rejected: 'Rejected', pending: 'Moved back to review' }[status]} ${nameOf(row)}`
      await studioLog(q, c.museum.id, a, { action: 'prints.status', kind: 'print', id: r.id, line, detail: { status } })
      await log(q, c.museum.id, a, 'visitors', line, { kind: 'print', id: r.id })
      return row
    })
  } catch (e) { if (moves) await drop(c, key); throw e }
  if (moves) await drop(c, r.storage_key)
  return toPrint(c)(now)
}
/** Into the bin; one from the wall first goes where nobody can open it, and waits for review if it is put back. */
export async function deletePrint(c: Call) {
  const r = await printOf(c), a = actorOf(c.who, c.museum.id), f = store(c), bytes = r.storage_key.startsWith(PRIVATE) ? null : await f.read(r.storage_key), key = bytes ? `${PRIVATE}${randomUUID()}.png` : r.storage_key
  if (bytes) await f.write(key, bytes, 'image/png')
  try {
    await c.db.tx(async (q) => {
      if (bytes && !(await q.run("UPDATE visitor_prints SET status = 'pending', reviewed_at = NULL, reviewed_by = NULL, storage_key = $1, url = '' WHERE id = $2 AND site = $3 AND storage_key = $4", [key, r.id, c.museum.id, r.storage_key]))) return clash('This print changed meanwhile. Please look again.')
      await toBin(q, c.museum.id, a, { kind: 'print', item: r.id, title: nameOf(r) }, [['id = $1 AND site = $2', [r.id, c.museum.id]]])
      await studioLog(q, c.museum.id, a, { action: 'prints.delete', kind: 'print', id: r.id, line: `Deleted ${nameOf(r)}` })
      await log(q, c.museum.id, a, 'visitors', `Put ${nameOf(r)} in the bin`, { kind: 'print', id: r.id })
    })
  } catch (e) { if (bytes) await drop(c, key); throw e }
  if (bytes) await drop(c, r.storage_key)
  return { ok: true }
}
export async function printImage(c: Call): Promise<Response> {
  const b = await store(c).read((await printOf(c)).storage_key)
  return b ? new Response(new Uint8Array(b), { headers: { 'content-type': 'image/png', 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' } }) : notFound('The file of this print is missing.')
}

/* ------------------------------------------------------------------ enquiries */
interface EnquiryRow { id: string; ref: string; state: Enquiry['state']; purpose: string; name: string; email: string; phone: string; message: string; items: never; wish: never; note: string; created_at: string; updated_at: string; updated_by: string | null }
const toEnquiry = (r: EnquiryRow): Enquiry => ({ id: r.id, ref: r.ref, state: r.state, purpose: r.purpose, name: r.name, email: r.email, phone: r.phone, message: r.message, items: r.items, wish: r.wish ?? null, note: r.note, at: r.created_at, updatedAt: r.updated_at, untrusted: true })
const ENQUIRY = ['new', 'answered', 'closed']
export function enquiries(c: Call): Promise<Page<Enquiry>> {
  const s = c.url.searchParams.get('state')
  if (s && !ENQUIRY.includes(s)) return Promise.resolve(bad(`“state” is one of ${ENQUIRY.join(', ')}.`, 'state'))
  return paged(c, 'market_enquiries', `t.site = $1${s ? ' AND t.state = $2' : ''}`, [c.museum.id, ...(s ? [s] : [])], { changed: 't.updated_at', name: named('t.name'), kind: named('t.purpose'), state: 't.state' }, 't.name, t.ref, t.message, t.purpose, t.note', toEnquiry)
}
export async function patchEnquiry(c: Call): Promise<Enquiry> {
  const b = await c.json(), a = actorOf(c.who, c.museum.id)
  if (b.state !== undefined && !ENQUIRY.includes(b.state as string)) return bad(`“state” is one of ${ENQUIRY.join(', ')}.`, 'state')
  if (b.note !== undefined && (typeof b.note !== 'string' || b.note.length > 4000)) return bad('A note has at most 4000 letters.', 'note')
  return c.db.tx(async (q) => {
    const r = (await q.one<EnquiryRow>('SELECT * FROM market_enquiries WHERE site = $1 AND id = $2 FOR UPDATE', [c.museum.id, c.params.id])) ?? notFound('There is no such enquiry. It may have been deleted.')
    if (typeof b.updatedAt === 'string' && Date.parse(b.updatedAt) !== Date.parse(r.updated_at)) return clash(`This enquiry was changed${r.updated_by ? ` by ${r.updated_by}` : ''} while you had it open.`)
    const now = { ...r, state: (b.state as EnquiryRow['state'] | undefined) ?? r.state, note: (b.note as string | undefined)?.trim() ?? r.note, updated_at: stampAfter(r.updated_at) }
    await q.run('UPDATE market_enquiries SET state = $3, note = $4, updated_at = $5, updated_by = $6 WHERE site = $1 AND id = $2', [c.museum.id, r.id, now.state, now.note, now.updated_at, a.email])
    const line = now.state !== r.state ? `Marked enquiry ${r.ref} as ${now.state}` : `Changed the note on enquiry ${r.ref}`
    await studioLog(q, c.museum.id, a, { action: 'market.enquiry', kind: 'enquiry', id: r.id, line })
    await log(q, c.museum.id, a, 'visitors', line, { kind: 'enquiry', id: r.id })
    return toEnquiry(now)
  })
}
export async function deleteEnquiry(c: Call) {
  const a = actorOf(c.who, c.museum.id)
  await c.db.tx(async (q) => {
    const r = (await q.one<{ ref: string }>('SELECT ref FROM market_enquiries WHERE site = $1 AND id = $2', [c.museum.id, c.params.id])) ?? notFound('There is no such enquiry. It may have been deleted already.')
    await toBin(q, c.museum.id, a, { kind: 'enquiry', item: c.params.id, title: `enquiry ${r.ref}` }, [['site = $1 AND id = $2', [c.museum.id, c.params.id]]])
    await studioLog(q, c.museum.id, a, { action: 'market.enquiryDelete', kind: 'enquiry', id: c.params.id, line: `Deleted enquiry ${r.ref}` })
    await log(q, c.museum.id, a, 'visitors', `Put enquiry ${r.ref} in the bin`, { kind: 'enquiry', id: c.params.id })
  })
  return { ok: true }
}

/* ------------------------------------------------------------------ figures */
export async function figures(c: Call): Promise<Figures> {
  const p = c.url.searchParams, days = Number(p.get('days') ?? 30), m = c.museum
  if (![7, 30, 90, 365].includes(days)) return bad('“days” is 7, 30, 90 or 365.', 'days')
  const to = Date.now(), from = to - days * 86400_000, ex = p.get('exhibition') ? (await exhibitionOf(c.db, m.id, p.get('exhibition'))).id : null
  const W = `site = $1 AND t >= $2 AND t < $3${ex ? ' AND exhibition_id = $4' : ''}`, a: Param[] = [m.id, from, to, ...(ex ? [ex] : [])]
  const [sum, perDay, rooms, works] = await Promise.all([
    c.db.one<{ n: number; stay: number | null }>(`SELECT count(*) AS n, percentile_cont(0.5) WITHIN GROUP (ORDER BY s) AS stay FROM (SELECT (max(t) - min(t)) / 1000.0 AS s FROM analytics_events WHERE ${W} GROUP BY session_id) x`, a),
    c.db.query<{ day: string; n: number }>(`SELECT to_char(to_timestamp(first / 1000.0) AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') AS day, count(*) AS n FROM (SELECT min(t) AS first FROM analytics_events WHERE ${W} GROUP BY session_id) x GROUP BY 1 ORDER BY 1`, a),
    c.db.query<{ zone: string; n: number; stay: number | null }>(`SELECT zone, count(*) AS n, percentile_cont(0.5) WITHIN GROUP (ORDER BY s) FILTER (WHERE s > 0) AS stay FROM (SELECT zone, session_id, sum(CASE WHEN type = 'zone_dwell' THEN coalesce(seconds, 0) ELSE 0 END) AS s FROM analytics_events WHERE ${W} AND zone IS NOT NULL AND type IN ('zone_enter', 'zone_dwell') GROUP BY zone, session_id) x GROUP BY zone ORDER BY n DESC, zone`, a),
    c.db.query<{ kind: string; id: string; opened: number; looked: number }>(`SELECT item_kind AS kind, item_id AS id, count(*) FILTER (WHERE type IN ('item_view', 'panel_open', 'inspect_open')) AS opened, coalesce(sum(seconds) FILTER (WHERE type = 'item_dwell'), 0) AS looked FROM analytics_events WHERE ${W} AND item_kind IS NOT NULL AND item_id IS NOT NULL GROUP BY 1, 2 ORDER BY looked DESC, opened DESC, id LIMIT 200`, a),
  ])
  // every day is there, also one without a visit
  const by = new Map(perDay.map((d) => [d.day, d.n])), day = (t: number) => new Date(t + 5.5 * 3600_000).toISOString().slice(0, 10), list = [...new Set(Array.from({ length: days + 1 }, (_, i) => day(from + i * 86400_000)).concat(day(to)))]
  const titles = new Map<string, { type: string; title: string }>(), home = ex ?? (m.from === 'file' ? await firstExhibition(c.db, m.id) : null)
  // a museum with a program of its own keeps its works in an exhibition: without one there are none to name
  if (home || m.from !== 'file') for (const t of m.manifest?.types.filter((x) => x.many && x.store.table === 'content_items') ?? []) for (const s of await readAll(c.db, m, t, home)) if (!titles.has(s.id)) titles.set(s.id, { type: t.id, title: titleOf(t, s.item, s.id) })
  return {
    from: new Date(from).toISOString(), to: new Date(to).toISOString(), visits: sum!.n, usualStay: Math.round(Number(sum!.stay ?? 0)), days: list.map((d) => ({ day: d, visits: by.get(d) ?? 0 })),
    rooms: rooms.map((r) => ({ id: r.zone, name: m.manifest?.rooms.find((x) => x.id === r.zone)?.name ?? r.zone, visits: r.n, stay: Math.round(Number(r.stay ?? 0)) })),
    works: works.map((w) => ({ type: titles.get(w.id)?.type ?? w.kind, id: w.id, title: titles.get(w.id)?.title ?? w.id, opened: w.opened, looked: Math.round(Number(w.looked)) })),
  }
}
