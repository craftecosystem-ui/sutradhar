/**
 * The ledger of a museum (`museums/<id>/control.json`) as something one can change. A line whose value lies in a record is changed
 * there. Any other is one record of the kind "value": its fields are the scopes it is set for ("museum", "room:hall;hour:night"),
 * so drafts, proposals, conflicts, checks, publishing and putting back are the same as for a sculpture. Its rows are in `sd_values`.
 */
import 'server-only'
import fs from 'node:fs'
import { Control, offered, type Line } from '@/shared/control'
import type { ContentType, Item, Problem } from '@/shared/manifest'
import { isScope, nearest, readScope, type At, type Row } from '@/shared/reach'
import type { Right } from '@/shared/types'
import type { Q } from '../db'
import { bad, HttpError } from '../errors'
import { same } from './paths'
import { fileOf, type MuseumInfo } from './registry'

export const VALUE = 'value'
/** The kind "value" of one museum. */
export interface ValueType extends ContentType { ledger: Control; lines: ReadonlyMap<string, Line> }
export const isValue = (t: ContentType): t is ValueType => t.id === VALUE && 'ledger' in t

const kept = new Map<string, { at: number; type: ValueType | null }>()
/** null: this museum has no ledger, or it cannot be read. */
export function valuesOfMuseum(m: Pick<MuseumInfo, 'id'>): ValueType | null {
  const file = fileOf(m.id, 'control.json'), at = fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs
  if (at === undefined) return null
  const have = kept.get(file)
  if (have?.at === at) return have.type
  let type: ValueType | null = null
  try {
    const c = Control.parse(JSON.parse(fs.readFileSync(file, 'utf8')))
    if (c.museum !== m.id) throw new Error(`it is of “${c.museum}”`)
    type = { id: VALUE, name: 'Value', plural: 'Values', store: { table: 'sd_values', key: VALUE }, many: true, of: 'museum', shows: 'at-once', fields: [], ledger: c, lines: new Map(c.items.map((l) => [l.id, l])) }
  } catch (e) { console.error(`[sutradhar] museums/${m.id}/control.json cannot be read:`, (e as Error).message.slice(0, 300)) }
  kept.set(file, { at, type })
  return type
}

/** The line, if it can be changed today; says why not. */
export function lineFor(t: ValueType, id: unknown, museum: string): Line {
  const l = t.lines.get(String(id)) ?? bad(`${museum} has nothing called “${String(id).slice(0, 120)}” to change.`, 'id')
  if ('none' in l.by) return bad(`“${l.name}” cannot be changed from here: ${l.by.none}`, 'id')
  if ('open' in l.by) return bad(`“${l.name}” cannot be changed from here yet.`, 'id')
  return offered(l) ? l : bad(`“${l.name}” is not read by this museum yet, so changing it would do nothing.`, 'id')
}
/** Whoever has one of these may change it. */
export function rightsFor(l: Line, scope: string): Right[] {
  if (l.area === 'bazaar') return ['shop']
  if (l.area === 'visitors') return ['settings']
  if (l.form?.control === 'spot') return ['works']
  if (l.form?.translations || (l.reach.includes('lang') && ['text', 'longtext', 'lines', 'pairs'].includes(l.form?.control ?? ''))) return readScope(scope)?.lang ? ['words', 'works', 'settings'] : ['works', 'settings']
  return l.area === 'works' ? ['works'] : ['settings']
}
export const personOnly = (): never => { throw new HttpError(403, 'person_only', 'Only a person may do this: publishing, deleting for good, money, and who has access.') }

/** "Hall, at night, on slow computers": a scope for people. */
export function sayScope(m: MuseumInfo, scope: string): string {
  const at = readScope(scope), man = m.manifest
  if (scope === '') return 'Everywhere it is set'
  if (!at) return scope
  const place = at.work ? `“${at.work.id}”` : at.room ? (man?.rooms.find((r) => r.id === at.room)?.name ?? at.room) : at.exhibition ? (man?.exhibitions.find((x) => x.id === at.exhibition)?.title ?? at.exhibition) : scope.startsWith('*') ? 'All museums' : 'The whole museum'
  return [place, at.lang && (man?.languages.find((l) => l.id === at.lang)?.name ?? at.lang), at.hour && `hour: ${at.hour}`, at.quality && `quality: ${at.quality}`].filter(Boolean).join(', ')
}

const files = { image: 'image/%', video: 'video/%', audio: 'audio/%', model: 'model/%' } as const
/** A file of the library, by the last part of its address: "work:files/<stored_name>". No type of a museum has this name. */
export const FILES = 'files'
const isRecord = async (q: Q, m: MuseumInfo, type: string, id: string) => {
  if (type === FILES) return !!(await q.one('SELECT 1 FROM media WHERE site = $1 AND stored_name = $2', [m.id, id]))
  const { readOne, typeIn, exhibitionOf } = await import('./stores'), t = m.manifest?.types.find((x) => x.id === type)
  return !!t && !!(await readOne(q, m, typeIn(m, type), t.of === 'exhibition' ? (await exhibitionOf(q, m.id)).id : null, id)).item
}
/** What is wrong with a scope for this line; null: nothing. */
export async function wrongScope(q: Q, m: MuseumInfo, t: ValueType, l: Line, scope: string): Promise<string | null> {
  const at = readScope(scope), man = m.manifest!
  if (!at || scope.startsWith('*')) return 'Say where it is to hold: “museum”, “room:<id>”, “exhibition:<id>” or “work:<type>/<id>”, then “;lang:”, “;hour:” and “;quality:” in this order.'
  const place = at.work ? 'work' : at.room ? 'room' : at.exhibition ? 'exhibition' : 'museum'
  for (const r of [place, at.lang && 'lang', at.hour && 'hour', at.quality && 'quality'] as Line['reach']) if (r && !l.reach.includes(r)) return `${m.name} reads “${l.name}” only by ${l.reach.join(', ')}, not by ${r}.`
  if (at.room && !man.rooms.some((r) => r.id === at.room)) return `There is no room “${at.room}”.`
  if (at.lang && !man.languages.some((x) => x.id === at.lang)) return `This museum has no language “${at.lang}”.`
  if (at.hour && !t.ledger.hours.includes(at.hour)) return `The hours here are ${t.ledger.hours.join(', ') || 'none'}.`
  if (at.quality && !t.ledger.qualities.includes(at.quality)) return `The levels of quality here are ${t.ledger.qualities.join(', ') || 'none'}.`
  if (at.exhibition && !(await q.one('SELECT 1 FROM exhibitions WHERE site = $1 AND id = $2', [m.id, at.exhibition]))) return `There is no exhibition “${at.exhibition}”.`
  if (at.work && !(await isRecord(q, m, at.work.type, at.work.id))) return at.work.type === FILES ? `There is no such file: ${at.work.id}.` : `There is no such work: ${at.work.type}/${at.work.id}.`
  return null
}

const kindOf = (v: unknown) => (Array.isArray(v) ? 'a list' : v === null ? 'nothing' : typeof v)
const isText = (v: unknown): v is string => typeof v === 'string'
/** A museum passes over the whole value when one of its texts is too long, so it is said here. */
const tooLong = (f: { maxLength?: number }, name: string, all: readonly string[]) => { const x = all.find((t) => f.maxLength && t.length > f.maxLength); return x ? `Each text of ${name} may have ${f.maxLength} letters; “${x.slice(0, 40)}…” has ${x.length}.` : null }
/** What is wrong with a value for this line; null: nothing. The limits are the ledger's. */
export async function wrongValue(q: Q, m: MuseumInfo, l: Line, v: unknown): Promise<string | null> {
  const f = l.form!, man = m.manifest!, name = `“${l.name}”`, unit = f.unit ? ` ${f.unit}` : ''
  if (JSON.stringify(v ?? null).length > 64 * 1024) return `${name} is too long.`
  // what the museum itself says is always allowed again, between two steps or not
  if (v !== undefined && [l.now, ...(l.nowAt ?? []).map((x) => x.value)].some((x) => x !== undefined && same(x, v))) return null
  switch (f.control) {
    case 'text': case 'longtext':
      if (!isText(v)) return `${name} is a text.`
      if (f.control === 'text' && /[\r\n]/.test(v)) return `${name} is one line.`
      return f.maxLength && v.length > f.maxLength ? `${name} may have ${f.maxLength} letters; this has ${v.length}.` : null
    case 'number': case 'slider': {
      if (typeof v !== 'number' || !Number.isFinite(v)) return `${name} is a number.`
      if (f.min !== undefined && v < f.min) return `${name} is at least ${f.min}${unit}.`
      if (f.max !== undefined && v > f.max) return `${name} is at most ${f.max}${unit}.`
      if (f.least !== undefined && v !== 0 && v < f.least) return `${name} is 0, or at least ${f.least}${unit}.`
      const n = f.step && (v - (f.min ?? 0)) / f.step
      return n !== undefined && Math.abs(n - Math.round(n)) > 1e-6 ? `${name} goes in steps of ${f.step}${unit}${f.min ? ` from ${f.min}` : ''}.` : null
    }
    case 'switch': return typeof v === 'boolean' ? null : `${name} is on or off.`
    case 'choice': return f.options?.some((o) => o.value === v) ? null : `${name} is one of ${(f.options ?? []).map((o) => o.label).join(', ')}.`
    case 'date': return isText(v) && /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v) ? null : `${name} is a day, like 2027-01-31.`
    case 'colour': return isText(v) && /^#[0-9a-f]{6}$/i.test(v) ? null : `${name} is a colour, like #c08040.`
    case 'room': return man.rooms.some((r) => r.id === v) ? null : `${name} is one of the rooms.`
    case 'stand': return man.stands.some((s) => s.id === v) ? null : `${name} is one of the stands.`
    case 'item': return isText(v) && f.to && (await isRecord(q, m, f.to, v)) ? null : `${name} names a record that does not exist.`
    case 'point': return Array.isArray(v) && v.length === 3 && v.every((x) => typeof x === 'number' && Number.isFinite(x)) ? null : `${name} is three numbers.`
    case 'spot': return Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === 'number' && x >= 0 && x <= 1 && Math.abs(x * 1000 - Math.round(x * 1000)) < 1e-6) ? null : `${name} is two numbers from 0 to 1, with three decimals at most: from the left and from the top.`
    case 'list': if (f.options) {
      const known = f.options.map((o) => o.value)
      if (f.whole && Array.isArray(v) && !v.length) return `${name} needs at least one. Without a value of its own all of them hold.`
      if (f.least && Array.isArray(v) && v.length && v.length < f.least) return `${name} is none, or at least ${f.least}.`
      return Array.isArray(v) && new Set(v).size === v.length && v.every((x) => known.includes(x as string)) ? null : `${name} is any of ${f.options.map((o) => o.label).join(', ')}, each once.`
    }
    return Array.isArray(v) ? null : `${name} is a list.`
    case 'lines': return !Array.isArray(v) || !v.every(isText) ? `${name} is a list of texts.` : tooLong(f, name, v)
    case 'pairs': return typeof v === 'object' && v !== null && !Array.isArray(v) && Object.values(v).every(isText) ? tooLong(f, name, Object.values(v)) : `${name} is names with a text each.`
    case 'file': {
      const have = isText(v) ? await q.query<{ folder: string; stored_name: string }>(`SELECT folder, stored_name FROM media WHERE site = $1${f.accept ? ' AND mime LIKE $2' : ''}`, [m.id, ...(f.accept ? [files[f.accept]] : [])]) : []
      return have.some((h) => (v as string).endsWith(`/${h.folder}/${h.stored_name}`)) ? null : `Choose ${name} from this museum’s own files.`
    }
    default: return l.now === undefined || kindOf(v) === kindOf(l.now) ? null : `${name} is ${kindOf(l.now)}.`
  }
}

/** Would the museum take it? Its reader passes over a value outside the limits, or at a scope its line does not reach; it asks nothing of steps and looks nothing up. */
export async function holds(q: Q, m: MuseumInfo, l: Line, r: Row): Promise<boolean> {
  const at = readScope(r.scope)
  if (!at || !l.form) return false
  const reach = [at.work ? 'work' : at.room ? 'room' : at.exhibition ? 'exhibition' : 'museum', at.lang && 'lang', at.hour && 'hour', at.quality && 'quality'].filter(Boolean) as Line['reach']
  if (!r.scope.startsWith('*') && reach.some((x) => !l.reach.includes(x))) return false
  return ['file', 'item'].includes(l.form.control) ? typeof r.json === 'string' : !(await wrongValue(q, m, { ...l, form: { ...l.form, step: undefined } }, r.json))
}
/** The rows of one line in a record of the kind "value". */
export const rowsOf = (id: string, item: Item | null): Row[] => Object.entries(item ?? {}).filter(([k]) => isScope(k)).map(([scope, v]) => ({ scope, key: id, json: v }))
/** The museum's own value where one stands: `says` where it is not one value. */
export function ownValue(l: Line, at: At): unknown {
  return (nearest((l.nowAt ?? []).map((x) => ({ scope: x.at, key: l.id, json: x.value })), l.id, at) ?? { json: l.now }).json
}

/** What stands in the way of values going out: scope and value once more, since limits may have changed after the draft, and pairs that contradict each other. */
export async function askValues(q: Q, m: MuseumInfo, writes: { type: ContentType; id: string; stored: { item: Item | null }; next: Item | null }[]): Promise<Problem[]> {
  const out: Problem[] = [], mine = writes.filter((w) => isValue(w.type))
  if (!mine.length) return out
  const t = mine[0].type as ValueType, over = new Map(mine.map((w) => [w.id, w.next]))
  const block = (on: string, field: string | undefined, message: string) => out.push({ level: 'block', on, type: VALUE, ...(field ? { field } : {}), message })
  for (const w of mine) {
    const l = t.lines.get(w.id)
    if (!l || !offered(l) || !('value' in l.by)) { block(w.id, undefined, `“${l?.name ?? w.id}” is not read by this museum any more.`); continue }
    for (const r of rowsOf(w.id, w.next)) if (!same(r.json, w.stored.item?.[r.scope])) {
      const no = (await wrongScope(q, m, t, l, r.scope)) ?? (await wrongValue(q, m, l, r.json))
      if (no) block(w.id, r.scope, no)
    }
  }
  const { readOne } = await import('./stores'), rows = async (id: string) => [...rowsOf(id, over.has(id) ? over.get(id)! : (await readOne(q, m, t, null, id)).item), ...(await everywhere(q, id))]
  for (const l of t.lines.values()) {
    const low = l.form && 'notBelow' in l.form ? t.lines.get(String(l.form.notBelow)) : undefined
    if (!low || (!over.has(l.id) && !over.has(low.id))) continue
    const a = await rows(l.id), b = await rows(low.id), told = new Set<string>()
    for (const x of [{ scope: 'museum' }, ...a]) for (const y of [{ scope: 'museum' }, ...b]) {
      const at = together(readScope(x.scope)!, readScope(y.scope)!)
      if (!at) continue
      const v = nearest(a, l.id, at)?.json ?? ownValue(l, at), w = nearest(b, low.id, at)?.json ?? ownValue(low, at), where = [x.scope, y.scope].filter((s) => s !== 'museum').map((s) => sayScope(m, s)).join('; ') || 'the whole museum'
      if (typeof v !== 'number' || typeof w !== 'number' || v >= w || told.has(where)) continue
      told.add(where); block(over.has(l.id) ? l.id : low.id, undefined, `“${l.name}” (${v}) would be below “${low.name}” (${w}): ${where}.`)
    }
  }
  return out
}
/** Where both hold; null: nowhere. */
function together(a: At, b: At): At | null {
  const out: Record<string, unknown> = { ...a }
  for (const [k, v] of Object.entries(b)) { if (v == null) continue; if (out[k] != null && !same(out[k], v)) return null; out[k] = v }
  return out as At
}
/** What is set for all museums. */
export const everywhere = async (q: Q, id: string): Promise<Row[]> => (await q.query<Row>("SELECT scope, key, json FROM sd_values WHERE museum = '*' AND key = $1", [id])).filter((r) => r.scope.startsWith('*') && isScope(r.scope))
