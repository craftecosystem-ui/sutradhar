/**
 * Publishing: the only way anything here reaches visitors. One publication is one transaction. It takes the museums' own
 * locks, looks again at what was looked at (409 when somebody saved meanwhile), asks the museum's own checks about the
 * whole result, writes it as the museum's server does, and only then is it a publication with a number.
 */
import 'server-only'
import { createHash } from 'node:crypto'
import type { ContentType, Gate, Item, Problem } from '@/shared/manifest'
import type { Batch, Batches, CheckAnswer, Conflict } from '@/shared/types'
import type { Call, Who } from '../api/call'
import { rightsOf } from '../auth/access'
import { toSignedIn, type UserRow } from '../auth/session'
import { json, nowIso, type Db, type Q, type Tx } from '../db'
import { bad, clash, HttpError, notFound } from '../errors'
import { changesBy, readIds } from './changes'
import { apply, byRecord, conflictOf, isStale, lockMuseum, openChanges, type ChangeRow } from './drafts'
import { actorOf, log, type Actor } from './log'
import { same, stable, titleOf } from './paths'
import { gateFor, tryClean, type Held } from './records'
import { findMuseum, type MuseumInfo } from './registry'
import { asContent, compose, hasReleases, lockReleases, onShow, partOf, storeRelease, unpublishedInStudio } from './release'
import { bumpVersion, exhibitionOf, lockRecord, readAll, readOne, typeIn, write, type Op, type Stored, type Write } from './stores'

interface Target { type: ContentType; exhibition: string | null; id: string; changes: ChangeRow[]; /** Put back: the record as it is to be. */ to?: Item | null }
interface Plan { writes: (Write & { title: string; changes: number[]; raw: Item | null })[]; problems: Problem[]; conflicts: Conflict[]; exhibition: string; digest: string; adminOnly: boolean }

/** One publication is of one exhibition (and of what belongs to the whole museum): a release is an exhibition's. */
async function exhibitionFor(q: Q, m: MuseumInfo, targets: Target[], asked?: string | null) {
  const all = [...new Set(targets.flatMap((t) => (t.exhibition ? [t.exhibition] : [])))]
  if (all.length > 1) return bad('Publish one exhibition at a time.', 'ids')
  if (m.from === 'here') return '' // it has none
  return (await exhibitionOf(q, m.id, all[0] ?? asked)).id
}
const targetsOf = (m: MuseumInfo, rows: ChangeRow[]): Target[] => [...byRecord(rows).values()].map((l) => ({ type: typeIn(m, l[0].type), exhibition: l[0].exhibition, id: l[0].item, changes: l }))

/** What would be written and what stands in the way. Writes nothing. `tx`: takes the locks first. `quick` leaves out the museum's slow checks: never when publishing. */
async function plan(q: Q, tx: Tx | null, m: MuseumInfo, targets: Target[], admin: boolean, asked?: string | null, quick = false): Promise<Plan> {
  const gate = await gateFor(m), ex = await exhibitionFor(q, m, targets, asked), sorted = [...targets].sort((a, b) => (`${a.type.id}/${a.id}` < `${b.type.id}/${b.id}` ? -1 : 1))
  if (tx) { if (hasReleases(m)) await lockReleases(tx, ex); for (const t of sorted) await lockRecord(tx, t.type, t.exhibition, t.id) }
  const p: Plan = { writes: [], problems: [], conflicts: [], exhibition: ex, digest: '', adminOnly: false }
  const live = hasReleases(m) ? (await onShow(q, m, ex)).content : null
  for (const t of sorted) {
    const s = await readOne(q, m, t.type, t.exhibition, t.id, !!tx), back = t.to !== undefined, raw = back ? t.to! : apply(t.type, t.id, s.item, t.changes)
    for (const c of t.changes) if (isStale(s, c)) p.conflicts.push(conflictOf(t.type, s, c, t.changes))
    const restoring = back || t.changes.some((c) => c.op === 'restore'), title = titleOf(t.type, raw ?? s.item, t.id)
    let next = raw
    if (raw) {
      const r = tryClean(gate, t.type, raw, s.item, { restoring, admin })
      if (r.problem) { p.problems.push({ ...r.problem, on: t.id }); p.adminOnly ||= r.adminOnly }
      next = r.item ?? raw
      if (partOf(m, t.type) === 'pieces' && unpublishedInStudio(live, s, tryClean(gate, t.type, s.item ?? raw, s.item).item)) p.problems.push({ level: 'warn', on: t.id, type: t.type.id, message: `“${title}” also has changes from the museum’s own studio that were never published. They go out with this.` })
    }
    const op: Op = !next ? 'delete' : restoring ? 'restore' : s.item ? 'update' : 'create'
    if (!next && !s.item) continue
    p.writes.push({ type: t.type, exhibition: t.exhibition, id: t.id, stored: s, next, raw, op, title, changes: t.changes.map((c) => c.id) })
  }
  await files(q, m, p)
  if (gate && !p.problems.some((x) => x.level === 'block')) p.problems.push(...(await whole(q, m, gate, p, quick)))
  p.digest = createHash('sha256').update(stable([m.id, p.writes.map((w) => [w.type.id, w.exhibition, w.id, w.stored.stamp, w.raw, w.changes])])).digest('hex').slice(0, 32)
  return p
}

/** The museum with the changes in it, and what its own checks say of that. */
async function whole(q: Q, m: MuseumInfo, gate: Gate, p: Plan, quick: boolean): Promise<Problem[]> {
  const out: Problem[] = [], content: Record<string, Item[]> = {}, over = p.writes.map((w) => ({ type: w.type, id: w.id, next: w.next }))
  if (hasReleases(m)) Object.assign(content, asContent(m, await compose(q, m, p.exhibition, over, (t, i) => tryClean(gate, t, i, i).item)))
  for (const t of m.manifest!.types) {
    if (content[t.id] || !gate.types.includes(t.id)) continue
    const mine = new Map(p.writes.filter((w) => w.type.id === t.id).map((w) => [w.id, w])), list: Item[] = []
    for (const s of await readAll(q, m, t, t.of === 'exhibition' ? p.exhibition : null)) {
      if (mine.has(s.id)) continue
      const r = tryClean(gate, t, (t.shows === 'own' ? s.live : s.item) ?? s.item!, s.item, { admin: true })
      if (t.shows === 'own' && !s.live) continue
      if (r.item) list.push(r.item)
      else out.push({ ...r.problem!, level: 'warn', message: `${titleOf(t, s.item, s.id)}: ${r.problem!.message}` }) // an old fault, not of this publication
    }
    for (const w of mine.values()) if (w.next) list.push(w.next)
    if (list.length || t.many) content[t.id] = list
  }
  const key = createHash('sha256').update(gate.about.commit).update(stable(content)).digest('hex')
  let said = checked.get(key)
  if (!said) {
    said = gate.check(content, { quick })
    if (!quick) { if (checked.size >= 20) checked.delete(checked.keys().next().value!); checked.set(key, said) }
  }
  return [...out, ...said]
}
/** What the whole check said of exactly this content. It can take many seconds, and is made before the museum is locked. */
const checked = new Map<string, Problem[]>()

/** Addresses of files must be this museum's own: a gate has no database to look them up in. */
async function files(q: Q, m: MuseumInfo, p: Plan) {
  const urls = p.writes.flatMap((w) => (w.next && w.type.store.table === 'market_listings' && Array.isArray(w.next.photos) ? (w.next.photos as { src?: unknown }[]).map((x, i) => ({ w, i, src: String(x?.src ?? '') })) : []))
  if (!urls.length) return
  const have = await q.query<{ folder: string; stored_name: string }>("SELECT folder, stored_name FROM media WHERE site = $1 AND mime LIKE 'image/%'", [m.id])
  for (const u of urls) if (!have.some((h) => u.src.endsWith(`/${h.folder}/${h.stored_name}`))) p.problems.push({ level: 'block', on: u.w.id, type: u.w.type.id, field: `photos[${u.i}]`, message: 'Choose photographs from this museum’s own files.' })
}

const isAdmin = (c: Pick<Call, 'access'>) => c.access.rights.includes('publish')
const blocks = (p: Plan) => p.problems.filter((x) => x.level === 'block')

/** POST /check: everything publishing would look at, without publishing. */
export async function check(c: Call): Promise<CheckAnswer> {
  const b = await c.json(), rows = b.ids === undefined ? (await openChanges(c.db, c.museum.id)).filter((x) => x.state === 'draft') : await c.db.tx((q) => changesBy(q, c, readIds(b.ids)))
  const p = await plan(c.db, null, c.museum, targetsOf(c.museum, rows), isAdmin(c) && !c.who.agent, typeof b.exhibition === 'string' ? b.exhibition : null, b.quick === true)
  return {
    ok: !!rows.length && !blocks(p).length && !p.conflicts.length && rows.every((x) => x.state === 'draft'), problems: p.problems, conflicts: p.conflicts, digest: p.digest,
    records: p.writes.map((w) => ({ type: w.type.id, id: w.id, title: w.title, exhibition: w.exhibition, before: w.stored.item, after: w.next, changes: w.changes })),
  }
}

function refuse(p: Plan): never {
  if (p.conflicts.length) throw new HttpError(409, 'conflict', `“${p.conflicts[0].title}” was changed${p.conflicts[0].by ? ` by ${p.conflicts[0].by}` : ''} after the change was made.`, { conflicts: p.conflicts })
  const list = blocks(p)
  throw new HttpError(p.adminOnly ? 403 : 422, p.adminOnly ? 'not_allowed' : 'refused', list.length === 1 ? list[0].message : `${list.length} things must be mended before this can be published.`, { problems: p.problems, field: list[0]?.field })
}

/** Writes a plan that has passed, and makes the publication. `number`: of one that was planned before. */
async function carryOut(q: Tx, m: MuseumInfo, p: Plan, actor: Actor, note: string, o: { planned?: number; restored?: number; restoredRelease?: number } = {}): Promise<Batch> {
  if (p.conflicts.length || blocks(p).length) return refuse(p)
  if (!p.writes.length) return bad('There is nothing to publish.', 'ids')
  const number = ((await q.one<{ n: number | null }>('SELECT max(number) AS n FROM sd_batches WHERE museum = $1', [m.id]))?.n ?? 0) + 1, held: Held[] = []
  // made before the rows change: it reads what is on show
  const release = hasReleases(m) && p.writes.some((w) => partOf(m, w.type)) ? await compose(q, m, p.exhibition, p.writes.map((w) => ({ type: w.type, id: w.id, next: w.next })), cleaner(await gateFor(m))) : null
  for (const w of p.writes) {
    const stamp = await write(q, m, w, actor, { batch: number })
    held.push({ type: w.type.id, id: w.id, exhibition: w.exhibition, title: w.title, op: w.op, before: w.stored.item, after: w.next })
    // what still waits on this record was made on the version we have just replaced, by us: it goes on from the new one
    await q.run(`UPDATE sd_changes SET base = $5 WHERE museum = $1 AND type = $2 AND item = $3 AND exhibition IS NOT DISTINCT FROM $4 AND state IN ('draft', 'proposed') AND base = $6`, [m.id, w.type.id, w.id, w.exhibition, stamp, w.stored.stamp])
  }
  const releaseNumber = release ? await storeRelease(q, m, p.exhibition, release, actor, note, o.restoredRelease) : null
  await bumpVersion(q)
  const ids = p.writes.flatMap((w) => w.changes), at = nowIso()
  if (ids.length) await q.run(`UPDATE sd_changes SET state = 'published', batch = $2, decided_by = $3, decided_at = $4 WHERE museum = $1 AND id IN (${ids.map((_, i) => `$${i + 5}`).join(', ')})`, [m.id, number, actor.email, at, ...ids])
  if (o.planned !== undefined) await q.run('DELETE FROM sd_batches WHERE museum = $1 AND number = $2', [m.id, o.planned])
  const row = (await q.one<BatchRow>(
    `INSERT INTO sd_batches (museum, number, exhibition, state, note, by_email, by_id, at, release, restored, change_ids, held, digest)
     VALUES ($1, $2, $3, 'published', $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`, [m.id, number, p.exhibition || null, note, actor.email, actor.id, at, releaseNumber, o.restored ?? null, json(ids), json(held), p.digest]))!
  await log(q, m.id, actor, o.restored === undefined ? 'publish' : 'put-back', o.restored === undefined ? `Published ${held.length} ${held.length === 1 ? 'record' : 'records'} (number ${number})${note ? `: ${note}` : ''}` : `Put back what was on show after number ${o.restored} (as number ${number})`)
  return toBatch(row, number)
}
const cleaner = (gate: Gate | null) => (t: ContentType, i: Item) => tryClean(gate, t, i, i).item

export async function publish(c: Call): Promise<Batch> {
  const b = await c.json(), ids = readIds(b.ids), note = typeof b.note === 'string' ? b.note.trim().slice(0, 200) : '', actor = actorOf(c.who, c.museum.id)
  if (typeof b.digest !== 'string') return bad('Check first: “digest” names what you looked at.', 'digest')
  const later = b.at === undefined || b.at === null ? null : typeof b.at === 'string' && !Number.isNaN(Date.parse(b.at)) ? new Date(b.at) : bad('That is not a time.', 'at')
  if (later && later.getTime() < Date.now() - 60_000) return bad('That time has passed.', 'at')
  await plan(c.db, null, c.museum, targetsOf(c.museum, await c.db.tx((q) => waiting(q, c, ids))), true)
  return c.db.tx(async (q) => {
    await lockMuseum(q, c.museum.id)
    const rows = await waiting(q, c, ids), p = await plan(q, q, c.museum, targetsOf(c.museum, rows), true)
    if (p.conflicts.length) return refuse(p)
    if (p.digest !== b.digest) return clash('Something changed after you looked at it. Please look again before publishing.')
    if (!later) return carryOut(q, c.museum, p, actor, note)
    if (blocks(p).length) return refuse(p)
    const number = ((await q.one<{ n: number | null }>('SELECT max(number) AS n FROM sd_batches WHERE museum = $1', [c.museum.id]))?.n ?? 0) + 1
    const held: Held[] = p.writes.map((w) => ({ type: w.type.id, id: w.id, exhibition: w.exhibition, title: w.title, op: w.op, before: null, after: null }))
    const row = (await q.one<BatchRow>(`INSERT INTO sd_batches (museum, number, exhibition, state, note, by_email, by_id, planned_for, change_ids, held, digest) VALUES ($1, $2, $3, 'planned', $4, $5, $6, $7, $8, $9, $10) RETURNING *`, [c.museum.id, number, p.exhibition || null, note, actor.email, actor.id, later.toISOString(), json(ids), json(held), p.digest]))!
    await log(q, c.museum.id, actor, 'plan', `Planned a publication for ${later.toISOString()}`)
    return toBatch(row, null)
  })
}
async function waiting(q: Tx, c: Pick<Call, 'museum'>, ids: number[]) {
  const rows = await changesBy(q, c, ids), wrong = rows.find((x) => x.state !== 'draft')
  return wrong ? clash(wrong.state === 'proposed' ? `“${wrong.title}” holds a proposal nobody has taken yet.` : `A change to “${wrong.title}” does not wait any more.`) : rows
}

/** Publishes what is due, each in its own transaction, as the person who planned it: if they may no longer publish, it fails. */
export async function publishDue(db: Db, now = nowIso()): Promise<{ museum: string; number: number; state: 'published' | 'failed'; why?: string }[]> {
  const due = await db.query<BatchRow>("SELECT * FROM sd_batches WHERE state = 'planned' AND planned_for <= $1 ORDER BY planned_for, museum, number", [now]), out: Awaited<ReturnType<typeof publishDue>> = []
  for (const d of due) {
    try {
      const done = await db.tx(async (q) => {
        await lockMuseum(q, d.museum)
        // two schedulers at once: the second finds it gone
        if (!(await q.one("SELECT 1 FROM sd_batches WHERE museum = $1 AND number = $2 AND state = 'planned' FOR UPDATE", [d.museum, d.number]))) return null
        const m = await findMuseum(q, d.museum), u = await q.one<UserRow>('SELECT * FROM users WHERE id = $1', [d.by_id]), person = u && toSignedIn(u), rights = person && (await rightsOf(q, person))
        if (!person || !rights?.in(d.museum).rights.includes('publish')) return clash(`${d.by_email} may no longer publish here.`)
        const rows = await waiting(q, { museum: m }, d.change_ids), p = await plan(q, q, m, targetsOf(m, rows), true)
        if (!p.conflicts.length && p.digest !== d.digest) return clash('The changes are no longer the ones that were planned.')
        return carryOut(q, m, p, actorOf({ person, rights, agent: null } satisfies Who, m.id), d.note, { planned: d.number })
      })
      if (done) out.push({ museum: d.museum, number: done.number, state: 'published' })
    } catch (e) {
      const why = e instanceof HttpError ? e.message : 'Something went wrong.'
      if (!(e instanceof HttpError)) console.error('[sutradhar] a planned publication failed:', (e as Error).stack)
      await db.tx(async (q) => {
        await q.run("UPDATE sd_batches SET state = 'failed', failure = $3 WHERE museum = $1 AND number = $2 AND state = 'planned'", [d.museum, d.number, why])
        await log(q, d.museum, { id: d.by_id, email: d.by_email, agent: null }, 'plan-failed', `A planned publication did not go out: ${why}`)
      })
      out.push({ museum: d.museum, number: d.number, state: 'failed', why })
    }
  }
  return out
}

/**
 * Brings back what was on show after publication `n` (0: before the first one), as a new publication. Records nobody has
 * published from here since stay as they are. When the museum's own studio has saved one of them meanwhile, that is a conflict.
 */
export async function putBack(c: Call): Promise<Batch> {
  const n = Number(c.params.n), actor = actorOf(c.who, c.museum.id), m = c.museum
  if (!Number.isInteger(n) || n < 0) return notFound('There is no such publication.')
  return c.db.tx(async (q) => {
    await lockMuseum(q, m.id)
    const all = await q.query<BatchRow>("SELECT * FROM sd_batches WHERE museum = $1 AND state = 'published' ORDER BY number", [m.id]), then = all.find((x) => x.number === n)
    if (n > 0 && !then) return notFound('There is no such publication.')
    const wanted = then?.exhibition ?? new URL(c.req.url).searchParams.get('exhibition') ?? (await exhibitionFor(q, m, []))
    const targets = new Map<string, Target & { last: Item | null }>()
    for (const x of all.filter((y) => y.number > n)) for (const h of x.held) {
      if (h.exhibition !== null && h.exhibition !== wanted) continue
      const k = `${h.type}|${h.exhibition}|${h.id}`, t = targets.get(k)
      if (t) t.last = h.after
      else targets.set(k, { type: typeIn(m, h.type), exhibition: h.exhibition, id: h.id, changes: [], to: h.before, last: h.after })
    }
    if (!targets.size) return clash('That is what visitors see now.')
    const p = await plan(q, q, m, [...targets.values()], true, wanted), stored = new Map<string, Stored>(p.writes.map((w) => [`${w.type.id}|${w.exhibition}|${w.id}`, w.stored]))
    for (const [k, t] of targets) {
      const s = stored.get(k) ?? (await readOne(q, m, t.type, t.exhibition, t.id))
      if (!same(s.item, t.last && { ...t.last, id: s.id })) p.conflicts.push(conflictOf(t.type, s, { path: '', before: t.last as never, after: t.to as never, exhibition: t.exhibition, title: titleOf(t.type, s.item ?? t.last, t.id) }, []))
    }
    p.writes = p.writes.filter((w) => !same(w.stored.item, w.next))
    return carryOut(q, m, p, actor, '', { restored: n, restoredRelease: then?.release ?? undefined })
  })
}

interface BatchRow { museum: string; number: number; exhibition: string; state: Batch['state']; note: string; by_email: string; by_id: string | null; planned_for: string | null; at: string | null; release: number | null; restored: number | null; failure: string | null; change_ids: number[]; held: Held[]; digest: string | null }
const toBatch = (b: BatchRow, live: number | null): Batch => ({
  number: b.number, state: b.state, note: b.note, by: b.by_email, plannedFor: b.planned_for, at: b.at, release: b.release, restored: b.restored, live: b.number === live, failure: b.failure,
  records: b.held.map((h) => ({ type: h.type, id: h.id, title: h.title, op: h.op })),
})
export async function batches(c: Call): Promise<Batches> {
  const before = Number(c.url.searchParams.get('cursor')) || 1e9
  const [rows, last] = await Promise.all([
    c.db.query<BatchRow>('SELECT * FROM sd_batches WHERE museum = $1 AND number < $2 ORDER BY number DESC LIMIT 51', [c.museum.id, before]),
    c.db.one<{ n: number | null }>("SELECT max(number) AS n FROM sd_batches WHERE museum = $1 AND state = 'published'", [c.museum.id]),
  ])
  return { items: rows.slice(0, 50).map((b) => toBatch(b, last?.n ?? null)), next: rows.length > 50 ? String(rows[49].number) : null }
}
/** Takes back one that is planned. The changes go on waiting. */
export function cancel(c: Call): Promise<Batch> {
  return c.db.tx(async (q) => {
    await lockMuseum(q, c.museum.id)
    const n = Number(c.params.n), row = Number.isInteger(n) ? await q.one<BatchRow>("UPDATE sd_batches SET state = 'cancelled' WHERE museum = $1 AND number = $2 AND state = 'planned' RETURNING *", [c.museum.id, n]) : undefined
    if (!row) return notFound('There is no planned publication with this number.')
    await log(q, c.museum.id, actorOf(c.who, c.museum.id), 'unplan', `Cancelled the publication planned for ${row.planned_for}`)
    return toBatch(row, null)
  })
}
