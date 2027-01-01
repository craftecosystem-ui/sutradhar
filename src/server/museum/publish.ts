/**
 * Publishing: the only way anything here reaches visitors. One publication is one transaction. It takes the museums' own
 * locks, looks again at what was looked at (409 when somebody saved meanwhile), asks the museum's own checks about the
 * whole result, writes it as the museum's server does, and only then is it a publication with a number.
 */
import 'server-only'
import { createHash } from 'node:crypto'
import type { ContentType, Gate, Item, Problem } from '@/shared/manifest'
import type { Batch, Batches, CheckAnswer, Conflict, Json, StoriesOffDone } from '@/shared/types'
import type { Call, Who } from '../api/call'
import { rightsOf } from '../auth/access'
import { toSignedIn, type UserRow } from '../auth/session'
import { json, nowIso, type Db, type Q, type Tx } from '../db'
import { config } from '../config'
import { bad, clash, HttpError, notAllowed, notFound, notReady } from '../errors'
import { changesBy, readIds } from './changes'
import { askValues, isValue } from './controls'
import { copyBefore } from './copies'
import { apply, byRecord, conflictOf, isStale, lockMuseum, openChanges, type ChangeRow } from './drafts'
import { actorOf, log, type Actor } from './log'
import type { Param } from '../db'
import { isDown, orderOf, wordsIn } from './order'
import { labelOf, same, stable, titleOf } from './paths'
import { gateFor, tryClean, type Held } from './records'
import { findMuseum, lookOnly, type MuseumInfo } from './registry'
import { asContent, compose, hasReleases, lockReleases, onShow, partOf, shownOf, lost, storeRelease, toBuild, unpublishedInStudio } from './release'
import { builtOf, differing, hasBuild, putUpItself, staysUp } from './built'
import { afterAnswer, keyOf, known, make, soon } from './whole'
import { askPlace } from './place'
import { erase } from './erase'
import { asBefore, goneOf, mustConfirm, settle, type Gone } from './consent'
import { askRules } from './rules'
import { filesOf } from './storage'
import { bumpVersion, exhibitionOf, lockRecord, readAll, readOne, typeIn, write, type Op, type Stored, type Write } from './stores'

interface Target { type: ContentType; exhibition: string | null; id: string; changes: ChangeRow[]; /** Put back: the record as it is to be. */ to?: Item | null }
interface Plan { writes: (Write & { title: string; changes: number[]; raw: Item | null; /** Goes out with it: words that a maker took back leave this record. */ off?: true })[]; problems: Problem[]; conflicts: Conflict[]; exhibition: string; digest: string; adminOnly: boolean; /** The museum's own check has seen all of it. */ whole: boolean }
type Look = 'quick' | 'soon' | 'all' | 'known'

/** One publication is of one exhibition (and of what belongs to the whole museum): a release is an exhibition's. */
async function exhibitionFor(q: Q, m: MuseumInfo, targets: Target[], asked?: string | null) {
  const all = [...new Set(targets.flatMap((t) => (t.exhibition ? [t.exhibition] : [])))]
  if (all.length > 1) return bad('Publish one exhibition at a time.', 'ids')
  if (m.from === 'here') return '' // it has none
  return (await exhibitionOf(q, m.id, all[0] ?? asked)).id
}
const targetsOf = (m: MuseumInfo, rows: ChangeRow[]): Target[] => [...byRecord(rows).values()].map((l) => ({ type: typeIn(m, l[0].type), exhibition: l[0].exhibition, id: l[0].item, changes: l }))

/** What would be written and what stands in the way. Writes nothing. `tx`: takes the locks first. `look` says
 * how far the museum's own check of the whole goes, for it can take many seconds: `quick` leaves out what is slow, `soon` waits
 * a moment for all of it, `all` waits as long as it takes, `known` asks only what has been said of this content before. What
 * goes out always had all of it: `whole` is false otherwise. */
async function plan(q: Q, tx: Tx | null, m: MuseumInfo, targets: Target[], admin: boolean, asked: string | null, look: Look, by: string, filled: ReadonlySet<string> = new Set()): Promise<Plan> {
  const ex = await exhibitionFor(q, m, targets, asked), gone = await goneOf(q, m.id), off = gone ? takenBack(m, gone, targets, ex) : []
  const gate = targets.length && !off.length && targets.every((t) => isValue(t.type)) ? null : await gateFor(m), sorted = [...targets].sort((a, b) => (`${a.type.id}/${a.id}` < `${b.type.id}/${b.id}` ? -1 : 1))
  if (tx) { if (hasReleases(m)) await lockReleases(tx, ex); for (const t of [...sorted, ...off]) await lockRecord(tx, t.type, t.exhibition, t.id) }
  const p: Plan = { writes: [], problems: [], conflicts: [], exhibition: ex, digest: '', adminOnly: false, whole: true }
  const live = hasReleases(m) ? (await onShow(q, m, ex)).content : null
  for (const t of sorted) {
    const s = await readOne(q, m, t.type, t.exhibition, t.id, !!tx), back = t.to !== undefined, raw = back ? t.to! : apply(t.type, t.id, s.item, t.changes), clean = gone && !isValue(t.type) ? gone.strip(raw, { type: t.type.id, exhibition: t.exhibition, id: t.id }, back, back ? s.item : null) : raw
    for (const c of t.changes) if (isStale(s, c)) p.conflicts.push(conflictOf(t.type, s, c, t.changes))
    const restoring = back || t.changes.some((c) => c.op === 'restore'), title = titleOf(t.type, raw ?? s.item, t.id)
    let next = clean
    if (clean) {
      const r = tryClean(gate, t.type, clean, s.item, { restoring, admin })
      if (r.problem) { p.problems.push({ ...r.problem, on: t.id }); p.adminOnly ||= r.adminOnly }
      next = r.item ?? clean
      if (!restoring) p.problems.push(...askPlace(m.manifest!, t.type.id, t.id, title, s.item, next))
      if (partOf(m, t.type) === 'pieces' && unpublishedInStudio(live, s, tryClean(gate, t.type, s.item ?? clean, s.item).item)) p.problems.push({ level: 'warn', on: t.id, type: t.type.id, message: `“${title}” also has changes from the museum’s own studio that were never published. They go out with this.` })
    }
    const op: Op = !next ? 'delete' : restoring ? 'restore' : s.item ? 'update' : 'create'
    if (!next && !s.item) continue
    // a draft from before this was refused
    if (!next && putUpItself(m, t.type, t.id)) p.problems.push({ level: 'block', on: t.id, type: t.type.id, message: staysUp(title) })
    p.writes.push({ type: t.type, exhibition: t.exhibition, id: t.id, stored: s, next, raw, op, title, changes: t.changes.map((c) => c.id) })
  }
  for (const t of off) {
    if (filled.has(`not ${t.type.id}/${t.id}`)) continue
    const s = await readOne(q, m, t.type, t.exhibition, t.id, !!tx), at = { type: t.type.id, exhibition: t.exhibition, id: t.id }, seen = await shownOf(q, m, t.type, t.exhibition, s), title = titleOf(t.type, s.item ?? seen ?? null, t.id)
    let clean = gone!.strip(s.item, at, false), shown = seen && gone!.strip(seen, at, false)
    if (same(clean, s.item) && (!seen || same(shown ?? null, seen))) continue
    const ask = () => tryClean(gate, t.type, (shown ?? clean)!, s.item, { admin })
    let r = ask()
    // the museum cannot do without a text there: then the one from before the story
    if (r.problem || filled.has(`${t.type.id}/${t.id}`)) { clean = await asBefore(q, m.id, gone!, s.item, at); shown = seen && (await asBefore(q, m.id, gone!, seen, at)); r = ask() }
    // other work is not held up by it; asked for by itself, it says why
    if (r.problem) { if (!targets.length) p.problems.push({ ...r.problem, on: t.id }); continue }
    p.writes.push({ type: t.type, exhibition: t.exhibition, id: t.id, stored: s, next: clean, shown, raw: clean, op: 'update', title, changes: [], off: true }) // to the letter what stood there, without these words
    if (targets.length) p.problems.push({ level: 'warn', on: t.id, type: t.type.id, message: `“${title}”: words that a maker took back leave the site with this.` })
  }
  await files(q, m, p)
  p.problems.push(...(await askValues(q, m, p.writes)))
  p.problems.push(...(await askRules(q, m, by, sorted.flatMap((t) => { const w = t.to === undefined && p.writes.find((x) => x.type === t.type && x.id === t.id && x.exhibition === t.exhibition); return w ? [{ ...w, makers: t.changes.map((c) => c.by_email) }] : [] }))))
  if (gate && !p.problems.some((x) => x.level === 'block')) p.problems.push(...(await whole(q, m, gate, p, look)))
  // the same, said only by the check of the whole; when even that does not help, other work goes out without it
  const lacks = p.writes.filter((w) => w.off && (targets.length || !filled.has(`${w.type.id}/${w.id}`)) && p.problems.some((x) => x.level === 'block' && x.on === w.id && (!x.type || x.type === w.type.id))).map((w) => `${filled.has(`${w.type.id}/${w.id}`) ? 'not ' : ''}${w.type.id}/${w.id}`)
  if (lacks.length) return plan(q, tx, m, targets, admin, asked, look, by, new Set([...filled, ...lacks]))
  p.digest = createHash('sha256').update(stable([m.id, p.writes.filter((w) => !w.off).map((w) => [w.type.id, w.exhibition, w.id, w.stored.stamp, w.raw, w.changes])])).digest('hex').slice(0, 32)
  return p
}

/** Records that still have such words, and are not in this publication anyway. */
const takenBack = (m: MuseumInfo, gone: Gone, targets: Target[], ex: string): Target[] => [...new Map(gone.open.filter((x) => (x.exhibition === null || x.exhibition === ex) && !targets.some((t) => t.type.id === x.type && t.id === x.item && t.exhibition === x.exhibition)).map((x) => [`${x.type}|${x.exhibition}|${x.item}`, x])).values()]
  .flatMap((x) => (m.manifest?.types.some((t) => t.id === x.type) ? [{ type: typeIn(m, x.type), exhibition: x.exhibition, id: x.item, changes: [] }] : []))

/** What visitors get of it. */
const visible = (w: Write) => (w.shown === undefined ? w.next : w.shown)
/** The museum with the changes in it, and what its own checks say of that. */
async function whole(q: Q, m: MuseumInfo, gate: Gate, p: Plan, look: Look): Promise<Problem[]> {
  const out: Problem[] = [], content: Record<string, Item[]> = {}, over = p.writes.map((w) => ({ type: w.type, id: w.id, next: visible(w) }))
  if (hasReleases(m)) {
    const then = await compose(q, m, p.exhibition, over, (t, i) => tryClean(gate, t, i, i).item), t = m.manifest!.types.find((x) => partOf(m, x) === 'pieces')
    Object.assign(content, asContent(m, then))
    if (t) out.push(...(await lost(q, m, p.exhibition, over, then)).map((x): Problem => ({ level: 'block', on: x.id, type: t.id, message: `“${titleOf(t, x, x.id)}” is on show and would be gone, though nobody took it away.` })))
  }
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
    for (const w of mine.values()) { const x = visible(w); if (x) list.push(x) }
    if (list.length || t.many) content[t.id] = list
  }
  const said = look === 'quick' || look === 'known' ? await known(q, keyOf(gate, content)) : look === 'soon' ? await soon(q, m, gate, content) : await make(q, m, gate, content)
  p.whole = said !== null
  return [...out, ...(said ?? gate.check(content, { quick: true }))]
}

/** Addresses of files must be this museum's own: a gate has no database to look them up in. */
async function files(q: Q, m: MuseumInfo, p: Plan) {
  const urls = p.writes.flatMap((w) => (w.next && w.type.store.table === 'market_listings' && Array.isArray(w.next.photos) ? (w.next.photos as { src?: unknown }[]).map((x, i) => ({ w, i, src: String(x?.src ?? '') })) : []))
  if (!urls.length) return
  const f = filesOf(m.id), keys = (await q.query<{ folder: string; stored_name: string }>("SELECT folder, stored_name FROM media WHERE site = $1 AND mime LIKE 'image/%'", [m.id])).map((h) => `${h.folder}/${h.stored_name}`), have = new Set(keys.map((k) => f?.urlOf(k)))
  // which address was expected is said, so that a wrong setting shows at once
  const why = (src: string) => {
    if (!f) return 'The place of this museum’s files is not set up in Sutradhar, so no new photograph can go out.'
    const same = keys.find((k) => src.endsWith(`/${k.split('/').map(encodeURIComponent).join('/')}`))
    return same ? `This photograph is named like one of this museum’s files, but at another address. Expected: ${f.urlOf(same)} Here: ${src.slice(0, 300)} If the second is right, the address of the files is set wrongly in Sutradhar.` : `Choose photographs from this museum’s own files. Their addresses begin with ${f.urlOf('')}`
  }
  // the whole address, as the museum's own server asks: one that only ends like ours is somebody else's. What visitors see already may stay
  for (const u of urls) if (!have.has(u.src) && !JSON.stringify(u.w.stored.live ?? null).includes(JSON.stringify(u.src))) p.problems.push({ level: 'block', on: u.w.id, type: u.w.type.id, field: `photos[${u.i}]`, message: why(u.src) })
}

const isAdmin = (c: Pick<Call, 'access'>) => c.access.rights.includes('publish')
const blocks = (p: Plan) => p.problems.filter((x) => x.level === 'block')

/** POST /check: everything publishing would look at, without publishing. */
export async function check(c: Call): Promise<CheckAnswer> {
  const b = await c.json(), rows = b.ids === undefined ? (await openChanges(c.db, c.museum.id)).filter((x) => x.state === 'draft') : await c.db.tx((q) => changesBy(q, c, readIds(b.ids)))
  const p = await plan(c.db, null, c.museum, targetsOf(c.museum, rows), isAdmin(c) && !c.who.agent, typeof b.exhibition === 'string' ? b.exhibition : null, b.quick === true ? 'quick' : 'soon', c.who.person.email)
  return {
    whole: p.whole, ok: !!rows.length && !blocks(p).length && !p.conflicts.length && rows.every((x) => x.state === 'draft'), problems: p.problems, conflicts: p.conflicts, digest: p.digest,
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
  // first, so that the last of them keeps its number and a screen that waits for it finds it
  if (o.planned !== undefined) await q.run('DELETE FROM sd_batches WHERE museum = $1 AND number = $2', [m.id, o.planned])
  const number = await nextNumber(q, m.id), held: Held[] = [], began = nowIso()
  await copyBefore(q, m, actor.email)
  // put back to a time when visitors had what the build brings: then no release is made, and every later build is seen again
  const follows = o.restored !== undefined && hasReleases(m) && hasBuild(m) && p.writes.some((w) => partOf(m, w.type)) && (await followedBuild(q, m.id, p.exhibition, o.restored))
  // made before the rows change: it reads what is on show
  const release = !follows && hasReleases(m) && p.writes.some((w) => partOf(m, w.type)) ? await compose(q, m, p.exhibition, p.writes.map((w) => ({ type: w.type, id: w.id, next: visible(w) })), cleaner(await gateFor(m))) : null
  for (const w of p.writes) {
    // on show still, and gone from the studio: only the release changes
    const stamp = w.off && !w.stored.item ? w.stored.stamp : await write(q, m, w, actor, { batch: number })
    held.push({ type: w.type.id, id: w.id, exhibition: w.exhibition, title: w.title, op: w.op, before: w.stored.item, after: w.next, since: { at: w.stored.at, by: w.stored.by, began } })
    // what still waits on this record was made on the version we have just replaced, by us: it goes on from the new one
    await q.run(`UPDATE sd_changes SET base = $5 WHERE museum = $1 AND type = $2 AND item = $3 AND exhibition IS NOT DISTINCT FROM $4 AND state IN ('draft', 'proposed') AND base = $6`, [m.id, w.type.id, w.id, w.exhibition, stamp, w.stored.stamp])
  }
  if (follows) for (const x of await goHome(q, m, p.exhibition, actor)) {
    const h = held.find((y) => y.type === x.type && y.id === x.id && y.exhibition === x.exhibition)
    if (h) h.after = x.after
    else held.push({ ...x, since: { at: null, by: null, began } })
  }
  const releaseNumber = release ? await storeRelease(q, m, p.exhibition, release, actor, note, o.restoredRelease) : null
  await bumpVersion(q)
  const ids = p.writes.flatMap((w) => w.changes), at = nowIso()
  if (ids.length) await q.run(`UPDATE sd_changes SET state = 'published', batch = $2, decided_by = $3, decided_at = $4 WHERE museum = $1 AND id IN (${ids.map((_, i) => `$${i + 5}`).join(', ')})`, [m.id, number, actor.email, at, ...ids])
  const row = (await q.one<BatchRow>(
    `INSERT INTO sd_batches (museum, number, exhibition, state, note, by_email, by_id, at, release, restored, change_ids, held, digest)
     VALUES ($1, $2, $3, 'published', $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`, [m.id, number, p.exhibition || null, note, actor.email, actor.id, at, releaseNumber, o.restored ?? null, json(ids), json(held), follows ? BUILD : p.digest]))!
  const gone = await goneOf(q, m.id)
  if (gone?.open.length) for (const x of gone.open) {
    const w = p.writes.find((y) => y.type.id === x.type && y.id === x.item && y.exhibition === x.exhibition)
    if (w && !gone.found(w.next, { type: x.type, exhibition: x.exhibition, id: x.item }, false).some((f) => f.e.story === x.story)) await q.run('UPDATE sd_story_places SET cleared_at = $2, batch = $3 WHERE id = $1', [x.id, at, number])
  }
  // this publication has just written down what stood there before
  if (gone) await erase(q, m, { of: held.map((h) => ({ type: h.type, exhibition: h.exhibition, id: h.id })) })
  await log(q, m.id, actor, o.restored === undefined ? 'publish' : 'put-back', o.restored === undefined ? `Published ${held.length} ${held.length === 1 ? 'record' : 'records'} (number ${number})${note ? `: ${note}` : ''}` : undone(await undoes(q, m.id, p.exhibition, o.restored, number), o.restored, held, number))
  return toBatch(row, number, m)
}
/** Did visitors have what the build brings after publication `n`? The last one up to it that made a release, or went back to the build, says so. */
const followedBuild = async (q: Q, m: string, ex: string, n: number) =>
  (await q.one<{ digest: string | null }>("SELECT digest FROM sd_batches WHERE museum = $1 AND state = 'published' AND number <= $2 AND exhibition = $3 AND (release IS NOT NULL OR digest = $4) ORDER BY number DESC LIMIT 1", [m, n, ex, BUILD]))?.digest === BUILD
/** Visitors get what the build brings, and what waits on these records goes on from what they are now. */
async function goHome(q: Tx, m: MuseumInfo, ex: string, actor: Actor) {
  const done = await toBuild(q, m, ex, actor)
  for (const x of done) {
    const s = await readOne(q, m, typeIn(m, x.type), ex, x.id)
    await q.run("UPDATE sd_changes SET base = $5 WHERE museum = $1 AND type = $2 AND item = $3 AND exhibition IS NOT DISTINCT FROM $4 AND state IN ('draft', 'proposed')", [m.id, x.type, x.id, ex, s.stamp])
  }
  return done
}
/** The one publication that putting back `n` undoes; null: several. */
async function undoes(q: Q, m: string, ex: string, n: number, number: number): Promise<number | null> {
  const r = await q.query<{ number: number }>("SELECT number FROM sd_batches WHERE museum = $1 AND state = 'published' AND number > $2 AND number < $3 AND (exhibition IS NULL OR exhibition = $4) ORDER BY number LIMIT 2", [m, n, number, ex])
  return r.length === 1 ? r[0].number : null
}
const undone = (of: number | null, n: number, held: Held[], number: number) => `${of !== null ? `Undid publication ${of}` : n ? `Undid everything published after publication ${n}` : 'Undid everything published from here'}: ${held.length === 1 ? `“${held[0].title}” is` : `${held.length} records are`} again as before (publication ${number})`
const nextNumber = async (q: Q, m: string) => ((await q.one<{ n: number | null }>('SELECT max(number) AS n FROM sd_batches WHERE museum = $1', [m]))?.n ?? 0) + 1
const cleaner = (gate: Gate | null) => (t: ContentType, i: Item) => tryClean(gate, t, i, i).item

/** Writes down a publication that is to go out at `at`; its records are filled in when it does. */
async function writeDown(q: Tx, m: MuseumInfo, p: Plan, actor: Actor, note: string, at: string, ids: number[], restored: number | null): Promise<Batch> {
  const held: Held[] = p.writes.map((w) => ({ type: w.type.id, id: w.id, exhibition: w.exhibition, title: w.title, op: w.op, before: null, after: null }))
  return toBatch((await q.one<BatchRow>(
    `INSERT INTO sd_batches (museum, number, exhibition, state, note, by_email, by_id, planned_for, restored, change_ids, held, digest) VALUES ($1, $2, $3, 'planned', $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
    [m.id, await nextNumber(q, m.id), p.exhibition || null, note, actor.email, actor.id, at, restored, json(ids), json(held), p.digest]))!, null)
}

/**
 * Publishes at once when the museum's whole check is there soon. When it takes longer, the answer is 202 and a publication that
 * is `checking`: it goes out when the check is through, or is `failed` and says why. The changes stay drafts until then.
 */
export async function publish(c: Call): Promise<Batch> {
  const b = await c.json(), ids = readIds(b.ids), note = typeof b.note === 'string' ? b.note.trim().slice(0, 200) : '', actor = actorOf(c.who, c.museum.id), m = c.museum
  if (typeof b.digest !== 'string') return bad('Check first: “digest” names what you looked at.', 'digest')
  const later = b.at === undefined || b.at === null ? null : typeof b.at === 'string' && !Number.isNaN(Date.parse(b.at)) ? new Date(b.at) : bad('That is not a time.', 'at')
  if (later && later.getTime() < Date.now() - 60_000) return bad('That time has passed.', 'at')
  // before the museum is locked: this may take seconds
  await plan(c.db, null, m, targetsOf(m, await c.db.tx((q) => waiting(q, c, ids))), true, null, 'soon', actor.email)
  const out = await c.db.tx(async (q) => {
    await lockMuseum(q, m.id)
    await still(q, c)
    const rows = await waiting(q, c, ids), p = await plan(q, q, m, targetsOf(m, rows), true, null, 'known', actor.email)
    if (p.conflicts.length) return refuse(p)
    if (p.digest !== b.digest) return clash('Something changed after you looked at it. Please look again before publishing.')
    if (blocks(p).length) return refuse(p)
    if (!later && p.whole) return carryOut(q, m, p, actor, note)
    if (!p.writes.length) return bad('There is nothing to publish.', 'ids')
    await onlyOnce(q, m.id, ids)
    const at = (later ?? new Date()).toISOString()
    if (later) await log(q, m.id, actor, 'plan', `Planned a publication for ${at}`)
    return writeDown(q, m, p, actor, note, at, ids, null)
  })
  if (!later && out.state === 'planned') { c.status = 202; await afterAnswer(goOn(c.db, m.id, out.number)) }
  return out
}
/**
 * POST /stories/off: takes off the site what makers took back, and nothing else: one publication for each exhibition that has such words.
 * It passes the same checks as every publication, and may go on after the answer: then its batch is `checking`. It passes the lock of
 * a museum that can only be looked at, since a maker does not wait for a release; so it takes nothing from the request, and
 * writes only records of which nothing but these words has gone.
 */
export async function takeOff(c: Call): Promise<StoriesOffDone> {
  const b = c.req.body ? await c.json(65536, true) : {}, shut = lookOnly(c.museum)
  if (Object.keys(b).length) return bad('This takes off what makers took back, and nothing else can be sent with it.')
  if (!c.museum.manifest || !(await gateFor(c.museum))) return notReady(`Sutradhar has no way to the site of ${c.museum.name} yet, so nothing was taken off. Ask an owner of the museum to have it done there.`)
  const m = c.museum, actor = actorOf(c.who, m.id), all = await goneOf(c.db, m.id), exs = [...new Set(all?.open.map((x) => x.exhibition) ?? [])], out: Batch[] = []
  for (const ex of exs.length > 1 ? exs.filter((x) => x !== null) : exs) {
    await plan(c.db, null, m, [], true, ex, 'soon', actor.email)
    const b = await c.db.tx(async (q) => {
      await lockMuseum(q, m.id)
      await still(q, c)
      const p = await plan(q, q, m, [], true, ex, 'known', actor.email)
      if (p.conflicts.length || blocks(p).length) return refuse(p)
      if (p.writes.some((w) => !w.off)) throw new Error('more than what was taken back')
      if (shut) await mustConfirm(q, m.id, all!.open.filter((x) => x.exhibition === null || x.exhibition === ex).map((x) => x.story))
      // somebody has written something else there meanwhile: then nothing of it is left
      if (!p.writes.length) { await settle(q, m); return null }
      if (await q.one("SELECT 1 FROM sd_batches WHERE museum = $1 AND state = 'planned' AND change_ids = '[]' AND restored IS NULL", [m.id])) return clash('It is on its way already.')
      if (shut) await log(q, m.id, actor, 'lock-passed', `Passed the lock of a museum that can only be looked at, because a maker took back a story: the words go, or what stood there before them comes back, in ${p.writes.map((w) => `“${w.title}” (${[...new Set((all?.found(w.stored.item, { type: w.type.id, exhibition: w.exhibition, id: w.id }, false) ?? []).map((f) => labelOf(w.type, f.path)))].join(', ') || 'on show'})`).join(', ')}, and nothing else is written`)
      return p.whole ? carryOut(q, m, p, actor, '') : writeDown(q, m, p, actor, '', nowIso(), [], null)
    })
    if (!b) continue
    out.push(b)
    if (b.state === 'planned') await afterAnswer(goOn(c.db, m.id, b.number))
  }
  return { batches: out, look: shut === null ? null : `It is taken out of what Sutradhar and ${m.name} keep. The site of this museum is not tied to Sutradhar yet: please look there whether the words are gone, and confirm it here; until then the task stays open. If they still stand there, ask an owner of the museum to have it released.` }
}
/** The look before may have taken long: whoever has lost the role meanwhile publishes nothing. */
const still = async (q: Q, c: Call) => { if (!(await rightsOf(q, c.who.person)).in(c.museum.id).rights.includes('publish')) notAllowed('Your role here was changed meanwhile.') }
/** The same button twice: the second finds the first one still checking. */
async function onlyOnce(q: Tx, m: string, ids: number[]) {
  const open = await q.query<{ number: number; change_ids: number[]; planned_for: string }>("SELECT number, change_ids, planned_for FROM sd_batches WHERE museum = $1 AND state = 'planned'", [m])
  const same = open.find((x) => x.change_ids.some((i) => ids.includes(i)))
  if (same) clash(Date.parse(same.planned_for) <= Date.now() ? 'These changes are being checked and published already.' : `Some of these changes are already planned for ${same.planned_for}. Call that off first.`)
}
async function waiting(q: Tx, c: Pick<Call, 'museum'>, ids: number[]) {
  // one that only takes off what makers took back
  if (!ids.length) return []
  const rows = await changesBy(q, c, ids), wrong = rows.find((x) => x.state !== 'draft')
  return wrong ? clash(wrong.state === 'proposed' ? `“${wrong.title}” holds a proposal nobody has taken yet.` : `A change to “${wrong.title}” does not wait any more.`) : rows
}

type Outcome = { museum: string; number: number; state: 'published' | 'failed'; why?: string }
/** Publishes what is due, each in its own transaction, as the person who planned it: if they may no longer publish, it fails. */
export async function publishDue(db: Db, now = nowIso()): Promise<Outcome[]> {
  const due = await db.query<{ museum: string; number: number; off: boolean }>("SELECT museum, number, change_ids = '[]' AND restored IS NULL AS off FROM sd_batches WHERE state = 'planned' AND planned_for <= $1 ORDER BY planned_for, museum, number", [now]), out: Outcome[] = []
  // one that was planned before its museum was closed to us waits; only what makers took back goes out all the same
  for (const d of due) if (!config.lookOnly(d.museum) || d.off) { const done = await goOn(db, d.museum, d.number); if (done) out.push(done) }
  return out
}
/** Carries one through that is written down: the whole check first, without a lock, then all in one go. null: somebody else did, or it was called off. */
async function goOn(db: Db, museum: string, number: number): Promise<Outcome | null> {
  const find = (q: Q, lock = '') => q.one<BatchRow>(`SELECT * FROM sd_batches WHERE museum = $1 AND number = $2 AND state = 'planned'${lock}`, [museum, number])
  const first = await find(db)
  if (!first) return null
  try {
    // when somebody else publishes between the check and the lock, what was checked is no longer what would be shown: once more
    for (let turn = 0; turn < 5; turn++) {
      const m = await findMuseum(db, museum), look = (q: Q, tx: Tx | null, d: BatchRow, l: Look) => (d.restored !== null ? backPlan(q, tx, m, d.restored, d.exhibition, l) : db === q ? db.tx((t) => waiting(t, { museum: m }, d.change_ids)).then((rows) => plan(q, null, m, targetsOf(m, rows), true, d.exhibition || null, l, first.by_email)) : waiting(q as Tx, { museum: m }, d.change_ids).then((rows) => plan(q, tx, m, targetsOf(m, rows), true, d.exhibition || null, l, first.by_email)))
      await look(db, null, first, 'all')
      const done = await db.tx(async (q) => {
        await lockMuseum(q, museum)
        // two schedulers at once: the second finds it gone
        const d = await find(q, ' FOR UPDATE')
        if (!d) return 'gone' as const
        const u = await q.one<UserRow>('SELECT * FROM users WHERE id = $1', [d.by_id]), person = u && toSignedIn(u), rights = person && (await rightsOf(q, person))
        if (!person || !rights?.in(museum).rights.includes('publish')) return clash(`${d.by_email} may no longer publish here.`)
        const p = await look(q, q, d, 'known')
        if (!p.conflicts.length && p.digest !== d.digest) return clash('The changes are no longer the ones that were planned.')
        if (!p.whole && !p.conflicts.length && !blocks(p).length) return 'again' as const
        return carryOut(q, m, p, actorOf({ person, rights, agent: null } satisfies Who, m.id), d.note, { planned: d.number, ...(d.restored === null ? {} : { restored: d.restored, restoredRelease: await releaseOf(q, museum, d.restored) }) })
      })
      if (done === 'gone') return null
      if (done !== 'again') return { museum, number: done.number, state: 'published' }
    }
    return clash('Others published meanwhile, again and again. Please publish once more.')
  } catch (e) {
    const why = e instanceof HttpError ? e.message : 'Something went wrong.'
    if (!(e instanceof HttpError)) console.error('[sutradhar] a planned publication failed:', (e as { code?: string }).code ?? (e as Error).stack)
    const n = await db.tx(async (q) => {
      const k = await q.run("UPDATE sd_batches SET state = 'failed', failure = $3 WHERE museum = $1 AND number = $2 AND state = 'planned'", [museum, number, why])
      if (k) await log(q, museum, { id: first.by_id, email: first.by_email, agent: null }, 'plan-failed', `A publication did not go out: ${why}`)
      return k
    })
    return n ? { museum, number, state: 'failed', why } : null
  }
}

const releaseOf = async (q: Q, m: string, n: number) => (await q.one<{ release: number | null }>("SELECT release FROM sd_batches WHERE museum = $1 AND number = $2 AND state = 'published'", [m, n]))?.release ?? undefined
/** What putting back the state after publication `n` would write. */
async function backPlan(q: Q, tx: Tx | null, m: MuseumInfo, n: number, asked: string | null, look: Look): Promise<Plan> {
  const all = await q.query<BatchRow>("SELECT * FROM sd_batches WHERE museum = $1 AND state = 'published' ORDER BY number", [m.id]), then = all.find((x) => x.number === n)
  if (n > 0 && !then) return notFound('There is no such publication.')
  // an exhibition that is named: the publication before may have been of another one
  const wanted = asked || then?.exhibition || (await exhibitionFor(q, m, []))
  const targets = new Map<string, Target & { last: Item | null }>()
  for (const x of all.filter((y) => y.number > n)) for (const h of x.held) {
    if (h.exhibition !== null && h.exhibition !== wanted) continue
    const k = `${h.type}|${h.exhibition}|${h.id}`, t = targets.get(k)
    if (t) t.last = h.after
    else targets.set(k, { type: typeIn(m, h.type), exhibition: h.exhibition, id: h.id, changes: [], to: h.before, last: h.after })
  }
  if (!targets.size) return clash('That is what visitors see now.')
  // it was in the bin then, and the museum showed its own all the same
  for (const t of targets.values()) t.to ??= putUpItself(m, t.type, t.id) ?? null
  // a work the build brings may say other things since, by a later build: only what the publications changed goes back
  for (const t of targets.values()) if (t.to && t.last && builtOf(m, t.type).some((b) => b.id === t.id)) {
    const now = (await readOne(q, m, t.type, t.exhibition, t.id)).item, fields = Object.entries(differing(t.last, t.to))
    if (!now || !fields.every(([k]) => same(now[k] ?? null, t.last![k] ?? null))) continue
    const to: Item = { ...now }
    for (const [k, v] of fields) if (v === null) delete to[k]; else to[k] = v
    t.to = to; t.last = now
  }
  // where a maker's words were, what is written down has the note; the record itself is compared as it would be written down
  const gone = await goneOf(q, m.id), asKept = (t: Target, i: Item | null) => (gone ? gone.clean(i, { type: t.type.id, exhibition: t.exhibition, id: t.id }, 'note') : i)
  const p = await plan(q, tx, m, [...targets.values()], true, wanted, look, ''), stored = new Map<string, Stored>(p.writes.map((w) => [`${w.type.id}|${w.exhibition}|${w.id}`, w.stored]))
  for (const [k, t] of targets) {
    const s = stored.get(k) ?? (await readOne(q, m, t.type, t.exhibition, t.id))
    if (!same(asKept(t, s.item), t.last && { ...t.last, id: s.id })) p.conflicts.push(conflictOf(t.type, s, { path: '', before: t.last as never, after: t.to as never, exhibition: t.exhibition, title: titleOf(t.type, s.item ?? t.last, t.id) }, []))
  }
  p.writes = p.writes.filter((w) => !same(w.stored.item, w.next))
  return p
}
/**
 * Brings back what was on show after publication `n` (0: before the first one), as a new publication. Records nobody has
 * published from here since stay as they are. When the museum's own studio has saved one of them meanwhile, that is a conflict.
 * Like publishing it may answer 202 and go on.
 */
export async function putBack(c: Call): Promise<Batch> {
  const n = Number(c.params.n), actor = actorOf(c.who, c.museum.id), m = c.museum, asked = c.url.searchParams.get('exhibition')
  if (!Number.isInteger(n) || n < 0) return notFound('There is no such publication.')
  await backPlan(c.db, null, m, n, asked, 'soon')
  const out = await c.db.tx(async (q) => {
    await lockMuseum(q, m.id)
    await still(q, c)
    const p = await backPlan(q, q, m, n, asked, 'known')
    if (p.whole || p.conflicts.length || blocks(p).length) return carryOut(q, m, p, actor, '', { restored: n, restoredRelease: await releaseOf(q, m.id, n) })
    if (!p.writes.length) return clash('That is what visitors see now.')
    if (await q.one("SELECT 1 FROM sd_batches WHERE museum = $1 AND state = 'planned' AND restored IS NOT NULL", [m.id])) return clash('Something is being put back already.')
    return writeDown(q, m, p, actor, '', nowIso(), [], n)
  })
  if (out.state === 'planned') { c.status = 202; await afterAnswer(goOn(c.db, m.id, out.number)) }
  return out
}

/** POST /build/back: visitors get what the museum's build brings, and so does every later build. A publication like any other, which can be undone. */
export async function backToBuild(c: Call): Promise<Batch> {
  const m = c.museum, actor = actorOf(c.who, m.id), b = c.req.body ? await c.json(65536, true) : {}
  if (!hasReleases(m) || !hasBuild(m)) return clash('This museum has no build to go back to.')
  return c.db.tx(async (q) => {
    await lockMuseum(q, m.id)
    await still(q, c)
    const ex = await exhibitionFor(q, m, [], typeof b.exhibition === 'string' ? b.exhibition : null)
    await lockReleases(q, ex)
    if (!(await onShow(q, m, ex)).number) return clash('Visitors see what the build brings already.')
    if (await q.one("SELECT 1 FROM sd_batches WHERE museum = $1 AND state = 'planned' AND planned_for <= $2", [m.id, nowIso()])) return clash('A publication is being checked. Wait until it is through.')
    await copyBefore(q, m, actor.email)
    const number = await nextNumber(q, m.id), began = nowIso(), done = await goHome(q, m, ex, actor)
    await bumpVersion(q)
    const held: Held[] = done.map((x) => ({ type: x.type, id: x.id, exhibition: x.exhibition, title: x.title, op: x.op, before: x.before, after: x.after, since: { at: null, by: null, began } }))
    const row = (await q.one<BatchRow>(`INSERT INTO sd_batches (museum, number, exhibition, state, note, by_email, by_id, at, release, restored, change_ids, held, digest) VALUES ($1, $2, $3, 'published', '', $4, $5, $6, NULL, NULL, '[]', $7, $8) RETURNING *`, [m.id, number, ex, actor.email, actor.id, nowIso(), json(held), BUILD]))!
    await settle(q, m)
    if (await goneOf(q, m.id)) await erase(q, m, { of: held.map((h) => ({ type: h.type, exhibition: h.exhibition, id: h.id })) })
    await log(q, m.id, actor, 'put-back', `Went back to what the museum’s build brings (publication ${number})`)
    return toBatch(row, number, m)
  })
}
/** In place of a digest: this publication went back to the build. */
const BUILD = 'build'

interface BatchRow { museum: string; number: number; exhibition: string; state: Batch['state']; note: string; by_email: string; by_id: string | null; planned_for: string | null; at: string | null; release: number | null; restored: number | null; failure: string | null; change_ids: number[]; held: Held[]; digest: string | null }
/** The first few things it changed, for people to read. */
function wordsOf(m: MuseumInfo, held: Held[]): NonNullable<Batch['words']> {
  const out: NonNullable<Batch['words']> = []
  for (const h of held) {
    const t = m.manifest?.types.find((x) => x.id === h.type)
    if (!t || !h.before || !h.after) continue
    for (const k of Object.keys(differing(h.before, h.after))) { if (out.length === 3) return out; out.push({ title: h.title, label: labelOf(t, k), before: (h.before[k] ?? null) as Json, after: (h.after[k] ?? null) as Json }) }
  }
  return out
}
const toBatch = (b: BatchRow, live: number | null, m?: MuseumInfo): Batch => ({
  ...(b.digest === BUILD ? { build: true as const } : {}), ...(m && b.state === 'published' ? { words: wordsOf(m, b.held) } : {}),
  number: b.number, state: b.state, note: b.note, by: b.by_email, plannedFor: b.planned_for, checking: b.state === 'planned' && Date.parse(b.planned_for!) <= Date.now(), at: b.at, release: b.release, restored: b.restored, live: b.number === live, failure: b.failure, exhibition: b.exhibition || null,
  records: b.held.map((h) => ({ type: h.type, id: h.id, title: h.title, op: h.op })),
})
export async function batches(c: Call): Promise<Batches> {
  const p = c.url.searchParams, up = !!orderOf(p, { made: 'number' }, 'number') && !isDown(p), params: Param[] = [c.museum.id, Number(p.get('cursor')) || (up ? 0 : 1e9)], put = (v: string) => { params.push(v); return `$${params.length}` }
  const more = [...(p.get('state') ? [`state = ${put(p.get('state')!)}`] : []), ...(p.get('by') ? [`by_email = ${put(p.get('by')!)}`] : []), ...wordsIn(p, 'number, note, held::text', put)].map((x) => ' AND ' + x).join('')
  const [rows, last] = await Promise.all([
    c.db.query<BatchRow>(`SELECT * FROM sd_batches WHERE museum = $1 AND number ${up ? '>' : '<'} $2${more} ORDER BY number ${up ? 'ASC' : 'DESC'} LIMIT 51`, params),
    c.db.one<{ n: number | null }>("SELECT max(number) AS n FROM sd_batches WHERE museum = $1 AND state = 'published'", [c.museum.id]),
  ])
  const shown = rows.slice(0, 50), of = new Map(await Promise.all(shown.filter((b) => b.restored !== null && b.state === 'published').map(async (b) => [b.number, await undoes(c.db, c.museum.id, b.exhibition, b.restored!, b.number)] as const)))
  const canBuild = hasReleases(c.museum) && hasBuild(c.museum) && (await onShow(c.db, c.museum, await exhibitionFor(c.db, c.museum, [], c.url.searchParams.get('exhibition')).catch(() => ''))).number > 0
  // something in it was changed or taken back since: it would only fail when its hour comes
  const ids = rows.flatMap((b) => (b.state === 'planned' ? b.change_ids : [])), waits = new Set(ids.length ? (await c.db.query<{ id: number }>("SELECT id FROM sd_changes WHERE museum = $1 AND state = 'draft'", [c.museum.id])).map((x) => Number(x.id)) : [])
  return { canBuild, items: shown.map((b) => ({ ...toBatch(b, last?.n ?? null, c.museum), ...(of.has(b.number) ? { of: of.get(b.number)! } : {}), ...(b.state === 'planned' && b.change_ids.some((i) => !waits.has(Number(i))) ? { overtaken: true as const } : {}) })), next: rows.length > 50 ? String(rows[49].number) : null }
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
