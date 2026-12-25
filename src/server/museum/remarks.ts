/** Remarks people write to one another on a record, a task or a point, and what names somebody. Among people: no agent reads or writes them, and the log says that there was one, not what it said. */
import 'server-only'
import { randomUUID } from 'node:crypto'
import { boxOf, isAddress } from '@/shared/address'
import type { Named, NamedItem, Remark, RemarkOn } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { namesOf, rightsOf } from '../auth/access'
import { nowIso, type Param, type Q } from '../db'
import { bad, notAllowed, notFound } from '../errors'
import { apply, openChanges } from './drafts'
import { actorOf, log } from './log'
import { titleOf } from './paths'
import { placeIn } from './records'
import { readOne, typeIn } from './stores'
import { working } from './work'

const KINDS: RemarkOn[] = ['record', 'task', 'point'], PEOPLE = 20, LETTERS = 4000, SHOWN = 500, NAMED = 100
interface On { kind: RemarkOn; type: string; id: string; exhibition: string | null }
interface Row { id: string; kind: RemarkOn; type: string; item: string; exhibition: string | null; title: string; text: string; by_id: string; by_email: string; at: string }
const marks = (n: number, from: number) => Array.from({ length: n }, (_, i) => `$${i + from}`).join(', ')

/** What the address of the request points at. */
async function onWhat(c: Call): Promise<On> {
  const p = c.url.searchParams, kind = KINDS.find((k) => k === p.get('kind')) ?? bad('On a record, a task or a point?', 'kind'), id = p.get('id') || bad('Which one?', 'id')
  if (kind !== 'record') return { kind, type: '', id, exhibition: null }
  const t = typeIn(c.museum, p.get('type') || bad('Which kind of record?', 'type'))
  return { kind, type: t.id, id, exhibition: await placeIn(c.db, c.museum, t, p.get('exhibition')) }
}
/** Its name now; a new record that is only a draft has one too. */
async function titleNow(q: Q, c: Call, on: On): Promise<string> {
  if (on.kind === 'task') return ((await q.one<{ title: string }>('SELECT title FROM sd_tasks WHERE museum = $1 AND id = $2', [c.museum.id, on.id])) ?? notFound('There is no such task.')).title
  if (on.kind === 'point') return ((await q.one<{ words: string }>('SELECT words FROM sd_points WHERE museum = $1 AND id = $2', [c.museum.id, on.id])) ?? notFound('There is no such point.')).words || 'A point'
  const t = typeIn(c.museum, on.type), s = await readOne(q, c.museum, t, on.exhibition, on.id), open = await openChanges(q, c.museum.id, { type: t.id, exhibition: on.exhibition, id: on.id })
  const now = apply(t, on.id, s.item, open.filter((x) => x.state === 'draft'))
  return now ? titleOf(t, now, on.id) : notFound('There is no such record.')
}
async function answer(q: Q, me: string, rows: Row[]): Promise<Remark[]> {
  const people = rows.length ? await q.query<{ remark: string; address: string }>(`SELECT n.remark, n.address FROM sd_named n WHERE n.remark IN (${marks(rows.length, 1)}) ORDER BY n.address`, rows.map((r) => r.id)) : [], name = await namesOf(q, [...rows.map((r) => r.by_email), ...people.map((p) => p.address)])
  return rows.map((r) => ({ id: r.id, by: r.by_email, byName: name(r.by_email), at: r.at, text: r.text, people: people.filter((p) => p.remark === r.id).map(({ address }) => ({ address, name: name(address) })), mine: r.by_id === me }))
}

async function list(c: Call): Promise<{ items: Remark[] }> {
  const on = await onWhat(c)
  const rows = await c.db.query<Row>(`SELECT * FROM sd_remarks WHERE museum = $1 AND kind = $2 AND type = $3 AND item = $4 AND exhibition IS NOT DISTINCT FROM $5 ORDER BY at DESC, id DESC LIMIT ${SHOWN}`, [c.museum.id, on.kind, on.type, on.id, on.exhibition])
  return { items: await answer(c.db, c.who.person.id, rows.reverse()) }
}
async function add(c: Call): Promise<Remark> {
  working(c)
  const on = await onWhat(c), b = await c.json(), a = actorOf(c.who, c.museum.id)
  const text = typeof b.text === 'string' && b.text.trim() && b.text.trim().length <= LETTERS ? b.text.trim() : bad(`Between 1 and ${LETTERS} letters.`, 'text')
  const given = b.people ?? [], people = new Map<string, string>()
  if (!Array.isArray(given) || given.length > PEOPLE) return bad(`At most ${PEOPLE} people.`, 'people')
  for (const x of given) {
    const address = typeof x === 'string' ? x.trim().toLowerCase() : ''
    if (!isAddress(address)) return bad('Write whole addresses.', 'people')
    // the same words for one who is known elsewhere and one nobody knows
    if (!(await rightsOf(c.db, { email: address, verified: true })).in(c.museum.id).rights.includes('read')) return bad(`${address} cannot see this museum, and so cannot be named here.`, 'people')
    if (!people.has(boxOf(address))) people.set(boxOf(address), address)
  }
  const row = await c.db.tx(async (q) => {
    const title = (await titleNow(q, c, on)).slice(0, 300)
    const r = (await q.one<Row>('INSERT INTO sd_remarks (id, museum, kind, type, item, exhibition, title, text, by_id, by_email, at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *', [randomUUID(), c.museum.id, on.kind, on.type, on.id, on.exhibition, title, text, a.id, a.email, nowIso()]))!
    for (const [box, address] of people) await q.run('INSERT INTO sd_named (remark, museum, box, address) VALUES ($1, $2, $3, $4)', [r.id, c.museum.id, box, address])
    await log(q, c.museum.id, a, 'remark', `Wrote a remark on “${title}”`, { kind: on.kind === 'record' ? on.type : on.kind, id: on.id })
    return r
  })
  c.status = 201
  return (await answer(c.db, c.who.person.id, [row]))[0]
}
async function drop(c: Call): Promise<{ ok: true }> {
  await c.db.tx(async (q) => {
    const r = (await q.one<Row>('SELECT * FROM sd_remarks WHERE museum = $1 AND id = $2 FOR UPDATE', [c.museum.id, c.params.id])) ?? notFound('There is no such remark.'), mine = r.by_id === c.who.person.id
    if (!mine && !c.access.rights.includes('people')) return notAllowed('This remark is somebody else’s.')
    await q.run('DELETE FROM sd_remarks WHERE id = $1', [r.id])
    await log(q, c.museum.id, actorOf(c.who, c.museum.id), 'remark', `Deleted ${mine ? 'their own remark' : `a remark of ${r.by_email}`} on “${r.title}”`, { kind: r.kind === 'record' ? r.type : r.kind, id: r.item })
  })
  return { ok: true }
}

/** Only in museums they may see now, and not on a task that lies in the bin. */
async function readable(c: Call): Promise<string[]> {
  const all = await c.db.query<{ museum: string }>('SELECT DISTINCT museum FROM sd_named WHERE box = $1', [boxOf(c.who.person.email)])
  return all.map((x) => x.museum).filter((m) => c.who.rights.in(m).rights.includes('read'))
}
async function named(c: Call): Promise<Named> {
  const ms = await readable(c)
  if (!ms.length) return { items: [], unread: 0 }
  const FROM = `FROM sd_named n JOIN sd_remarks r ON r.id = n.remark WHERE n.box = $1 AND r.by_id <> $2 AND n.museum IN (${marks(ms.length, 3)}) AND (r.kind <> 'task' OR EXISTS (SELECT 1 FROM sd_tasks t WHERE t.museum = r.museum AND t.id = r.item))`, p: Param[] = [boxOf(c.who.person.email), c.who.person.id, ...ms]
  const rows = await c.db.query<Row & { museum: string; read: boolean }>(`SELECT r.*, n.read_at IS NOT NULL AS read ${FROM} ORDER BY r.at DESC, r.id LIMIT ${NAMED}`, p), n = await c.db.one<{ n: number }>(`SELECT count(*) AS n ${FROM} AND n.read_at IS NULL`, p)
  const name = await namesOf(c.db, rows.map((r) => r.by_email))
  return { items: rows.map((r): NamedItem => ({ id: r.id, museum: r.museum, kind: r.kind, type: r.type || null, id_of: r.item, exhibition: r.exhibition, title: r.title, text: [...r.text].length > 200 ? [...r.text].slice(0, 199).join('').trimEnd() + '…' : r.text, by: r.by_email, byName: name(r.by_email), at: r.at, read: r.read })), unread: Number(n!.n) }
}
async function markRead(c: Call): Promise<Named> {
  const { read } = await c.json(), ids = read === 'all' ? null : Array.isArray(read) && read.length <= 500 && read.every((x) => typeof x === 'string') ? (read as string[]) : bad('Send { read: ids } or { read: "all" }.', 'read'), ms = await readable(c)
  if (ms.length && (!ids || ids.length)) await c.db.run(`UPDATE sd_named SET read_at = $2 WHERE box = $1 AND read_at IS NULL AND museum IN (${marks(ms.length, 3)})${ids ? ` AND remark IN (${marks(ids.length, 3 + ms.length)})` : ''}`, [boxOf(c.who.person.email), nowIso(), ...ms, ...(ids ?? [])])
  return named(c)
}

export const remarkRoutes: Route[] = [
  { method: 'GET', path: '/museums/:m/remarks', for: 'read', agents: 'never', writes: null, run: list },
  { method: 'POST', path: '/museums/:m/remarks', for: 'read', agents: 'never', writes: 'remarks', run: add },
  { method: 'DELETE', path: '/museums/:m/remarks/:id', for: 'read', agents: 'never', writes: 'remarks', run: drop },
  { method: 'GET', path: '/me/named', for: 'signed-in', agents: 'never', writes: null, run: named },
  { method: 'PATCH', path: '/me/named', for: 'signed-in', agents: 'never', writes: 'prefs', run: markRead },
]
