/**
 * Safety copies: every record of a museum as published, packed into one row. Going back to a copy writes nothing to the museum:
 * it makes drafts of what differs, which somebody looks at and publishes like any other change. Files are named, not copied.
 */
import 'server-only'
import { goneOf } from './consent'
import { copyWithout } from './erase'
import { createHash, randomUUID } from 'node:crypto'
import { gunzipSync, gzipSync } from 'node:zlib'
import type { Item } from '@/shared/manifest'
import type { ChangesAnswer, Copies, Copy, CopyPlan } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { json, nowIso, type Db, type Q } from '../db'
import { bad, clash, notFound } from '../errors'
import { putUpItself } from './built'
import { keep, mayEdit, type Edit } from './changes'
import { isValue, rowsOf, VALUE, valuesOfMuseum } from './controls'
import { baseOf, lockMuseum, openChanges } from './drafts'
import { toBin } from './bin'
import { actorOf, log } from './log'
import { same, stable } from './paths'
import { museums, type MuseumInfo } from './registry'
import { readAll } from './stores'

const DAY = 86400_000, HOURS: Record<string, number> = { off: Infinity, hour: 1, night: 24, week: 168 }, ALWAYS_KEPT = 3
interface Kept { type: string; exhibition: string | null; items: Item[] }
interface Row { id: string; museum: string; why: Copy['why']; by_email: string | null; at: string; size: number; records: number }
const FIELDS = 'id, museum, why, by_email, at, octet_length(content) AS size, records'
const toCopy = (r: Row): Copy => ({ id: r.id, why: r.why, by: r.by_email, at: r.at, size: Number(r.size), records: r.records })
const PLAN: CopyPlan = { every: 'night', keep: 30, before: false }
const planOf = async (q: Q, m: string): Promise<CopyPlan> => ({ ...PLAN, ...(await q.one<{ json: Partial<CopyPlan> }>("SELECT json FROM sd_values WHERE museum = $1 AND scope = 'copies' AND key = 'plan'", [m]))?.json })

async function everything(q: Q, m: MuseumInfo): Promise<Kept[]> {
  const all = m.from === 'here' ? [] : (await q.query<{ id: string }>('SELECT id FROM exhibitions WHERE site = $1 ORDER BY id', [m.id])).map((x) => x.id), out: Kept[] = []
  // before a museum's first request it has no exhibition row, and shows its build all the same
  if (!all.length && m.from === 'file') all.push(...m.manifest!.exhibitions.filter((e) => e.isDefault).map((e) => e.id))
  for (const t of m.manifest?.types ?? []) for (const ex of t.of === 'exhibition' ? all : [null]) out.push({ type: t.id, exhibition: ex, items: (await readAll(q, m, t, ex)).flatMap((s) => (s.item ? [{ ...s.item, id: s.id }] : [])) })
  // of the ledger only what is set: a line without a value holds what the museum itself says
  const v = valuesOfMuseum(m)
  if (v) out.push({ type: v.id, exhibition: null, items: (await readAll(q, m, v, null)).flatMap((s) => (rowsOf(s.id, s.item).length ? [s.item!] : [])) })
  return out
}
/** null: nothing changed since the last one. */
export async function makeCopy(q: Q, m: MuseumInfo, why: Copy['why'], by: string | null): Promise<Copy | null> {
  // words a maker took back may stand on the site until somebody takes them off: into a copy they do not go
  const all = copyWithout(await goneOf(q, m.id), await everything(q, m)), text = stable(all as never), hash = createHash('sha256').update(text).digest('hex')
  if (why !== 'hand' && (await q.one<{ hash: string }>('SELECT hash FROM sd_copies WHERE museum = $1 ORDER BY at DESC, id LIMIT 1', [m.id]))?.hash === hash) return null
  return toCopy((await q.one<Row>(`INSERT INTO sd_copies (id, museum, why, by_email, at, hash, records, content) VALUES ($1, $2, $3, $4, $5, $6, $7, decode($8, 'base64')) RETURNING ${FIELDS}`, [randomUUID(), m.id, why, by, nowIso(), hash, all.reduce((n, k) => n + k.items.length, 0), gzipSync(text).toString('base64')]))!)
}
/** Before a publication, where the museum asks for it. */
export async function copyBefore(q: Q, m: MuseumInfo, by: string) { if ((await planOf(q, m.id)).before) await makeCopy(q, m, 'publishing', by) }
/** For the scheduler: those that are due, and the old ones away. The newest three stay, however old. */
export async function copiesDue(db: Db): Promise<number> {
  let n = 0
  for (const m of await museums(db)) if (m.manifest) try { n += await copyDue(db, m) } catch (e) {
    // one museum that fails holds up no other, and its own System page says so
    const why = String((e as { code?: string }).code ?? (e as Error).message).slice(0, 200)
    console.error(`[sutradhar] no safety copy of ${m.id}:`, why)
    await db.run("INSERT INTO sd_values (museum, scope, key, json, updated_at) VALUES ($1, 'copies', 'failed', $2, $3) ON CONFLICT (museum, scope, key) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at", [m.id, json({ at: nowIso(), why }), nowIso()]).catch(() => null)
  }
  return n
}
async function copyDue(db: Db, m: MuseumInfo): Promise<number> {
  let n = 0
  {
    const p = await planOf(db, m.id), last = await db.one<{ at: string }>("SELECT at FROM sd_values, LATERAL (SELECT (json->>'at')::timestamptz AS at) x WHERE museum = $1 AND scope = 'copies' AND key = 'last'", [m.id])
    if (last && Date.now() - Date.parse(last.at) < HOURS[p.every] * 3600_000 - 300_000) return 0
    if (p.every === 'off') return 0
    if (await makeCopy(db, m, 'clock', null)) n++
    await db.run("INSERT INTO sd_values (museum, scope, key, json, updated_at) VALUES ($1, 'copies', 'last', $2, $3) ON CONFLICT (museum, scope, key) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at", [m.id, json({ at: nowIso() }), nowIso()])
    await db.run("DELETE FROM sd_copies WHERE museum = $1 AND why <> 'hand' AND at < $2 AND id NOT IN (SELECT id FROM sd_copies WHERE museum = $1 ORDER BY at DESC, id LIMIT " + ALWAYS_KEPT + ')', [m.id, new Date(Date.now() - p.keep * DAY).toISOString()])
  }
  return n
}

/** Nights (or hours, or weeks) that went by without the clock having looked. An unchanged museum has been looked at, and needs no second copy. */
async function missing(q: Q, m: string, plan: CopyPlan): Promise<Copies['missing']> {
  const at = async (key: string) => (await q.one<{ json: { at: string; why?: string } }>("SELECT json FROM sd_values WHERE museum = $1 AND scope = 'copies' AND key = $2", [m, key]))?.json, last = await at('last'), failed = await at('failed')
  const since = last?.at ?? (await q.one<{ at: string | null }>('SELECT max(at) AS at FROM sd_copies WHERE museum = $1', [m]))?.at ?? failed?.at, turn = HOURS[plan.every] * 3600_000
  if (plan.every === 'off' || !since) return null
  const late = Math.floor((Date.now() - Date.parse(since) - 2 * 3600_000) / turn), why = failed && failed.at > since ? (failed.why ?? null) : null
  return late >= 1 || why ? { since, nights: Math.max(1, late), why } : null
}
async function list(c: Call): Promise<Copies> {
  const plan = await planOf(c.db, c.museum.id)
  return { plan, missing: await missing(c.db, c.museum.id, plan), checkedAt: (await c.db.one<{ json: { at: string } }>("SELECT json FROM sd_values WHERE museum = $1 AND scope = 'copies' AND key = 'last'", [c.museum.id]))?.json.at ?? null, items: (await c.db.query<Row>(`SELECT ${FIELDS} FROM sd_copies WHERE museum = $1 ORDER BY at DESC, id LIMIT 200`, [c.museum.id])).map(toCopy) }
}
async function putPlan(c: Call): Promise<Copies> {
  const b = await c.json(), was = await planOf(c.db, c.museum.id)
  const every = b.every === undefined ? was.every : Object.hasOwn(HOURS, String(b.every)) ? (b.every as CopyPlan['every']) : bad('How often: off, hour, night or week.', 'every'), kept = b.keep === undefined ? was.keep : Number.isInteger(b.keep) && (b.keep as number) >= 1 && (b.keep as number) <= 3650 ? (b.keep as number) : bad('From 1 to 3650 days.', 'keep'), before = b.before === undefined ? was.before : typeof b.before === 'boolean' ? b.before : bad('On or off.', 'before')
  await c.db.run("INSERT INTO sd_values (museum, scope, key, json, updated_by, updated_at) VALUES ($1, 'copies', 'plan', $2, $3, $4) ON CONFLICT (museum, scope, key) DO UPDATE SET json = excluded.json, updated_by = excluded.updated_by, updated_at = excluded.updated_at", [c.museum.id, json({ every, keep: kept, before }), c.who.person.email, nowIso()])
  await log(c.db, c.museum.id, actorOf(c.who, c.museum.id), 'copy', every === 'off' ? 'Turned off the safety copies made by the clock' : `Safety copies: every ${every}, kept for ${kept} days`)
  return list(c)
}
async function make(c: Call): Promise<Copy> {
  if (!c.museum.manifest) return bad('There is nothing to copy here yet.')
  const a = actorOf(c.who, c.museum.id), r = (await makeCopy(c.db, c.museum, 'hand', a.email))!
  await log(c.db, c.museum.id, a, 'copy', `Made a safety copy of ${r.records} records`, { kind: 'copy', id: r.id })
  c.status = 201
  return r
}
async function contentOf(q: Q, m: string, id: string): Promise<{ at: string; kept: Kept[] }> {
  const r = (await q.one<{ at: string; b: string }>("SELECT at, encode(content, 'base64') AS b FROM sd_copies WHERE museum = $1 AND id = $2", [m, id])) ?? notFound('There is no such copy.')
  return { at: r.at, kept: JSON.parse(gunzipSync(Buffer.from(r.b, 'base64')).toString('utf8')) as Kept[] }
}
async function file(c: Call): Promise<Response> {
  const { at, kept } = await contentOf(c.db, c.museum.id, c.params.id)
  return new Response(JSON.stringify({ museum: c.museum.id, at, content: copyWithout(await goneOf(c.db, c.museum.id), kept) }), { headers: { 'content-type': 'application/json', 'content-disposition': `attachment; filename="${c.museum.id}-${at.slice(0, 10)}.json"`, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } })
}
/** Drafts that bring every record back to what it was in the copy. */
async function back(c: Call): Promise<ChangesAnswer> {
  const m = c.museum, { at, kept } = await contentOf(c.db, m.id, c.params.id), edits: Edit[] = []
  const waits = await openChanges(c.db, m.id)
  if (waits.some((x) => x.state === 'draft')) return clash('There are changes that wait. Publish them or take them back first, so that the two are not mixed.')
  const gone = await goneOf(c.db, m.id)
  for (const k of kept) {
    const t = m.manifest?.types.find((x) => x.id === k.type) ?? (k.type === VALUE ? valuesOfMuseum(m) : null)
    if (!t) continue // the museum no longer has this kind of record
    const now = new Map((await readAll(c.db, m, t, k.exhibition)).map((s) => [s.id, s])), then = new Map(k.items.map((i) => [i.id, gone && !isValue(t) ? gone.strip(i, { type: t.id, exhibition: k.exhibition, id: i.id }, true, now.get(i.id)?.item) : i]))
    const add = (id: string, op: Edit['op'], value: Edit['value']) => { const s = now.get(id) ?? { id, item: null, stamp: 'new', at: null, by: null, sort: 0 }; edits.push({ t, id, ex: k.exhibition, path: '', op, value, base: baseOf(s, waits.filter((x) => x.type === t.id && x.item === id && x.exhibition === k.exhibition)), at: edits.length }) }
    if (isValue(t)) for (const [id, s] of now) if (rowsOf(id, s.item).length && !then.has(id)) then.set(id, { id })
    for (const [id, i] of then) { if (isValue(t) && !t.lines.has(id)) continue; const s = now.get(id); if (!s?.item || !same({ ...s.item, id }, i)) add(id, 'restore', i as Edit['value']) }
    if (t.many && !isValue(t)) for (const [id, s] of now) if (s.item && !s.built && !then.has(id)) { // a copy from before did not know what only the build brings
      const own = putUpItself(m, t, id)
      if (!own) add(id, 'delete', null); else if (!same({ ...s.item, id }, own)) add(id, 'restore', own as Edit['value'])
    }
  }
  if (!edits.length) return clash('Everything is as it was then.')
  for (const e of edits) mayEdit(c, e.t, '', e.op, e.id)
  return c.db.tx(async (q) => { await lockMuseum(q, m.id); return keep(q, c, edits, { proposed: false, why: `Back to ${at.slice(0, 16).replace('T', ' ')}`, job: null }) })
}
async function remove(c: Call) {
  const m = c.museum.id, a = actorOf(c.who, m)
  await c.db.tx(async (q) => {
    const r = (await q.one<Row>(`SELECT ${FIELDS} FROM sd_copies WHERE museum = $1 AND id = $2`, [m, c.params.id])) ?? notFound('There is no such copy.')
    await toBin(q, m, a, { kind: 'copy', item: r.id, title: r.at.slice(0, 16).replace('T', ' '), says: `${r.records} records.` }, [['museum = $1 AND id = $2', [m, r.id]]])
    await log(q, m, a, 'copy', 'Put a safety copy in the bin')
  })
  return { ok: true }
}
const M = '/museums/:m/copies'
export const copyRoutes: Route[] = [
  { method: 'GET', path: M, for: 'settings', agents: 'never', writes: null, run: list },
  { method: 'POST', path: M, for: 'settings', agents: 'never', writes: 'copies', run: make },
  { method: 'PUT', path: M, for: 'people', agents: 'never', fresh: true, writes: 'values', run: putPlan },
  { method: 'GET', path: `${M}/:id`, for: 'settings', agents: 'never', writes: null, run: file },
  { method: 'POST', path: `${M}/:id/back`, for: 'publish', agents: 'never', writes: 'changes', run: back },
  { method: 'DELETE', path: `${M}/:id`, for: 'people', agents: 'never', writes: 'copies', run: remove },
]
