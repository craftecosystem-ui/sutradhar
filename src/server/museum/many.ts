/** Many values at once: from one place to others, from a preset, in several museums; and what differs between two places. All of it ends in drafts (changes.ts). */
import 'server-only'
import { AREAS, offered, type Area, type Line } from '@/shared/control'
import { isScope } from '@/shared/reach'
import type { Compared, ControlLine, FillAllAnswer, FillAnswer, Json, Preset } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { json, nowIso, type Q } from '../db'
import { bad, HttpError, notFound } from '../errors'
import { notStopped } from '../agent/stop'
import { put, readEdit, type Asker, type Edit } from './changes'
import { valuesOfMuseum } from './controls'
import { linesAt } from './everything'
import { actorOf, log } from './log'
import { same } from './paths'
import { findMuseum, museums } from './registry'

const MOST = 500, TARGETS = 100
const texts = (v: unknown, field: string, most: number): string[] | null => (v === undefined || v === null ? null : Array.isArray(v) && v.length && v.length <= most && v.every((x) => typeof x === 'string') ? [...new Set(v as string[])] : bad(`Send between 1 and ${most} names.`, field))
const object = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const areaOf = (v: unknown): Area | null => (v === undefined || v === null || v === '' ? null : (AREAS as readonly unknown[]).includes(v) ? (v as Area) : bad(`An area is one of ${AREAS.join(', ')}.`, 'area'))
/** The same person in another museum; 404 where they may not look. */
async function inMuseum(c: Asker, id: string): Promise<Asker> {
  if (id === c.museum?.id) return c
  const access = c.who.rights.in(id)
  return access.rights.includes('read') ? { db: c.db, who: c.who, museum: await findMuseum(c.db, id), access } : notFound('There is no such museum.')
}

/** What whoever sets values here sees: with the drafts. */
const seen = (x: ControlLine) => (x.draft ? x.draft.value : x.value)

interface Wanted { values: Map<string, Json>; /** Copied, so what is the same already is no edit and no word. */ copied: boolean }
async function wantedOf(c: Asker, b: Record<string, unknown>): Promise<Wanted> {
  if ([b.from, b.preset, b.values].filter((x) => x !== undefined).length !== 1) return bad('Send one of “from”, “preset” and “values”.', 'from')
  const ids = texts(b.ids, 'ids', MOST), area = areaOf(b.area), wants = (l: Line) => (!ids || ids.includes(l.id)) && (!area || l.area === area)
  if (object(b.values)) {
    const v = Object.entries(b.values)
    return v.length && v.length <= MOST ? { values: new Map(v as [string, Json][]), copied: false } : bad(`Between 1 and ${MOST} values.`, 'values')
  }
  const src = object(b.from) ? b.from : object(b.preset) ? b.preset : bad('Say from where.', 'from'), other = await inMuseum(c, typeof src.museum === 'string' ? src.museum : c.museum.id)
  if (b.preset) {
    const p = await presetOf(other.db, other.museum.id, String(src.id)), lines = valuesOfMuseum(c.museum)?.lines
    return { values: new Map(Object.entries(p.values).filter(([id]) => { const l = lines?.get(id); return l ? wants(l) : !area && (!ids || ids.includes(id)) })), copied: true }
  }
  const there = await linesAt(other, String(src.at ?? 'museum'), (l) => offered(l) && wants(l) && ('value' in l.by || !!ids))
  // here with what still waits as a draft; from another museum what its visitors get. Where it is not one value, there is nothing to copy
  const drafts = other.museum.id === c.museum.id
  return { values: new Map(there.filter((x) => x.says === null || (drafts && x.draft)).map((x) => [x.id, drafts ? seen(x) : x.value])), copied: true }
}

async function fillIn(c: Asker, b: Record<string, unknown>, everywhere = false): Promise<FillAnswer> {
  const to = texts(b.to, 'to', TARGETS) ?? bad('Say where to: “to” is a list of scopes.', 'to'), { values, copied } = await wantedOf(c, b), lines = valuesOfMuseum(c.museum)?.lines, edits: Edit[] = [], skipped: FillAnswer['skipped'] = []
  for (const at of to) if (!isScope(at) || at.startsWith('*')) return bad('A scope is “museum”, “room:<id>” and so on.', 'to')
  if (values.size * to.length > MOST) return bad(`That would be ${values.size * to.length} values; at most ${MOST} at once.`, 'to')
  for (const at of to) {
    const now = new Map<string, ControlLine>((lines ? await linesAt(c, at, (l) => values.has(l.id)) : []).map((x) => [x.id, x]))
    for (const [id, value] of values) {
      const l = now.get(id), no = (why: string) => skipped.push({ id, at, why })
      if (!l) { no(`${c.museum.name} has nothing called “${id}” to change.`); continue }
      const so = l.says === null && same(seen(l), value)
      if (copied && so) continue
      try {
        const e = await readEdit(c, { ...(l.edit ?? { type: 'value', id, path: at }), op: value === null ? 'unset' : 'set', value, base: l.base ?? 'none' }, edits.length)
        // one value for many museums: where it may be set and is so already, there is nothing to publish
        if (!(everywhere && so && value !== null)) edits.push(e)
      }
      catch (e) { if (!(e instanceof HttpError) || e.status >= 500) throw e; no(e.message) }
    }
  }
  const made = edits.length ? await put(c, edits, b) : { changes: [], bases: {}, ...(b.dryRun === true ? { dryRun: true as const } : {}) }
  return { ...made, skipped }
}
const fill = async (c: Call) => fillIn(c, await c.json())

async function fillAll(c: Call): Promise<FillAllAnswer> {
  const b = await c.json(), only = texts(b.museums, 'museums', 100), items: FillAllAnswer['items'] = []
  if (!object(b.values)) return bad('Send { values: { id: value } }.', 'values')
  const all = (await museums(c.db)).filter((m) => c.who.rights.in(m.id).rights.some((r) => r !== 'read') && (only ? only.includes(m.id) : !!valuesOfMuseum(m)))
  if (only && all.length !== only.length) return notFound('One of these museums is not yours to change.')
  const body = { values: b.values, to: b.to ?? ['museum'], why: b.why, proposal: b.proposal, dryRun: b.dryRun }
  for (const m of all) {
    // each museum by itself: what one refuses does not hold up the others, and is said
    try { if (c.who.agent) await notStopped(c.db, m.id); items.push({ museum: m.id, problem: null, ...(await fillIn({ db: c.db, who: c.who, museum: m, access: c.who.rights.in(m.id) }, body, true)) }) }
    catch (e) { if (!(e instanceof HttpError) || e.status >= 500) throw e; items.push({ museum: m.id, problem: e.message, changes: [], bases: {}, skipped: [] }) }
  }
  return { items }
}

async function compare(c: Call): Promise<Compared> {
  const p = c.url.searchParams, area = areaOf(p.get('area')), at = p.get('at') || 'museum', other = await inMuseum(c, p.get('with') || c.museum.id), withAt = p.get('withAt') || at
  const wants = (l: Line) => 'value' in l.by || 'record' in l.by ? !area || l.area === area : false
  const [here, there] = (await Promise.all([linesAt(c, at, wants), linesAt(other, withAt, wants)])).map((l) => new Map(l.map((x) => [x.id, x]))), side = (x: ControlLine | undefined) => (x ? { value: x.value, says: x.says, from: x.from } : null)
  const items = [...new Set([...here.keys(), ...there.keys()])].flatMap((id) => {
    const a = here.get(id), b = there.get(id), l = (a ?? b)!
    return a && b && same(a.value, b.value) && a.says === b.says ? [] : [{ id, area: l.area, name: l.name, here: side(a), there: side(b) }]
  })
  return { at, with: { museum: other.museum.id, at: withAt }, items }
}

/* ------------------------------------------------------------------ presets */
const PRESETS = 'presets', NAME = /^[a-z0-9][a-z0-9-]{0,59}$/
interface Row { key: string; json: { name: string; values: Record<string, Json>; agent?: { key: string; name: string } | null }; updated_at: string; updated_by: string | null }
const toPreset = (r: Row): Preset => ({ id: r.key, name: r.json.name, values: r.json.values, at: r.updated_at, by: r.updated_by, agent: r.json.agent?.name ?? null })
const presetOf = async (q: Q, m: string, id: string): Promise<Preset> => { const r = await q.one<Row>('SELECT * FROM sd_values WHERE museum = $1 AND scope = $2 AND key = $3', [m, PRESETS, id]); return r ? toPreset(r) : notFound('There is no such preset.') }
async function presets(c: Call): Promise<{ items: Preset[] }> { return { items: (await c.db.query<Row>('SELECT * FROM sd_values WHERE museum = $1 AND scope = $2 ORDER BY key', [c.museum.id, PRESETS])).map(toPreset) } }
/** The first name of its kind that nobody uses. */
async function freeName(c: Call, id: string) {
  const used = new Set((await presets(c)).items.map((p) => p.id))
  for (let n = 2; ; n++) { const x = `${id.slice(0, 50)}-${n}`; if (!used.has(x)) return x }
}
async function savePreset(c: Call): Promise<Preset> {
  const b = await c.json(), id = c.params.id, name = typeof b.name === 'string' ? b.name.trim().slice(0, 120) : '', ids = texts(b.ids, 'ids', MOST), area = areaOf(b.area), lines = valuesOfMuseum(c.museum)?.lines
  if (!NAME.test(id)) return bad('The id has small letters, digits and “-”.', 'id')
  if (!name) return bad('Give it a name.', 'name')
  let values: Record<string, Json>
  if (object(b.values)) values = b.values as Record<string, Json>
  else if (typeof b.from === 'string') values = Object.fromEntries((await linesAt(c, b.from, (l) => 'value' in l.by && offered(l) && (!ids || ids.includes(l.id)) && (!area || l.area === area))).filter((x) => x.draft || (x.says === null && (ids || area || x.from !== 'museum itself'))).map((x) => [x.id, seen(x)]))
  else return bad('Send “values”, or “from” a place.', 'values')
  const keys = Object.keys(values), stray = keys.find((k) => !lines?.has(k))
  if (stray !== undefined) return bad(`${c.museum.name} has nothing called “${stray.slice(0, 120)}”.`, 'values')
  if (!keys.length || keys.length > MOST) return bad(keys.length ? `At most ${MOST} values.` : 'There is nothing to keep: nothing is set there.', 'values')
  const text = json({ name, values, agent: c.who.agent && { key: c.who.agent.key, name: c.who.agent.name } })!
  if (text.length > 512 * 1024) return bad('That is too long.', 'values')
  // an agent replaces only what it made itself; a person may replace any
  const kept = await c.db.run("INSERT INTO sd_values (museum, scope, key, json, updated_by, updated_at) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (museum, scope, key) DO UPDATE SET json = excluded.json, updated_by = excluded.updated_by, updated_at = excluded.updated_at WHERE $7::text IS NULL OR sd_values.json->'agent'->>'key' = $7", [c.museum.id, PRESETS, id, text, c.who.person.email, nowIso(), c.who.agent?.key ?? null])
  if (!kept) throw new HttpError(409, 'name_taken', `“${id}” is kept by a person or by another agent, and stays as it is. Keep yours under another name, for example “${await freeName(c, id)}”.`, { field: 'id' })
  await log(c.db, c.museum.id, actorOf(c.who, c.museum.id), 'preset', `Kept the preset “${name}”`, { kind: 'preset', id })
  return presetOf(c.db, c.museum.id, id)
}
async function dropPreset(c: Call): Promise<{ ok: true }> {
  const p = await presetOf(c.db, c.museum.id, c.params.id)
  await c.db.run('DELETE FROM sd_values WHERE museum = $1 AND scope = $2 AND key = $3', [c.museum.id, PRESETS, p.id])
  await log(c.db, c.museum.id, actorOf(c.who, c.museum.id), 'preset', `Took away the preset “${p.name}”`, { kind: 'preset', id: p.id })
  return { ok: true }
}

const M = '/museums/:m'
export const manyRoutes: Route[] = [
  // which right a value needs depends on the value, as with /changes
  { method: 'POST', path: `${M}/controls/fill`, for: 'read', agents: 'propose', writes: 'changes', run: fill },
  { method: 'POST', path: '/controls/fill', for: 'signed-in', agents: 'propose', writes: 'changes', run: fillAll },
  { method: 'GET', path: `${M}/controls/compare`, for: 'read', agents: 'read', writes: null, run: compare },
  { method: 'GET', path: `${M}/presets`, for: 'read', agents: 'read', writes: null, run: presets },
  { method: 'PUT', path: `${M}/presets/:id`, for: 'settings', agents: 'draft', writes: 'values', run: savePreset },
  { method: 'DELETE', path: `${M}/presets/:id`, for: 'settings', agents: 'never', writes: 'values', run: dropPreset },
]
