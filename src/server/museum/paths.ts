/** Places in a record: "title", "placement.at", "stops[2].view.x". And the manifest's pattern of one: "stops[].view.x", "i18n.{lang}.title", "metadata.*". */
import 'server-only'
import type { ContentType, Field, Item, Manifest } from '@/shared/manifest'
import { isScope } from '@/shared/reach'
import type { Json } from '@/shared/types'

type Step = string | number
export const RECORD_ID = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/
const FORBIDDEN = new Set(['__proto__', 'prototype', 'constructor'])

/** null: not a path. */
export function stepsOf(path: string): Step[] | null {
  if (!path || path.length > 300) return null
  // a value's fields are the scopes it is set for; the ids in them may have a point
  if (isScope(path)) return [path]
  const out: Step[] = []
  for (const part of path.split('.')) {
    const m = /^([^[\]]+)((?:\[\d{1,4}\])*)$/.exec(part)
    if (!m || FORBIDDEN.has(m[1])) return null
    out.push(m[1], ...[...m[2].matchAll(/\d+/g)].map((x) => Number(x[0])))
  }
  return out
}
const steps = (path: string): Step[] => { const s = stepsOf(path); if (!s) throw new Error(`not a path: ${path}`); return s }

export function getAt(v: unknown, path: string): Json | undefined {
  if (path === '') return v as Json
  let x: unknown = v
  for (const s of steps(path)) {
    if (typeof x !== 'object' || x === null || !Object.hasOwn(x, s)) return undefined
    x = (x as Record<Step, unknown>)[s]
  }
  return x as Json
}
/** A copy with the value put in. A list may grow by one entry, never leave a hole. null: there is no such place. */
export function setAt<T>(v: T, path: string, value: unknown): T | null {
  const s = steps(path), root = structuredClone(v)
  let x = root as Record<Step, unknown>
  for (const [i, k] of s.entries()) {
    if (Array.isArray(x) ? typeof k !== 'number' || k > x.length : typeof k === 'number') return null
    if (i === s.length - 1) { x[k] = value; break }
    if (x[k] === undefined || x[k] === null) x[k] = typeof s[i + 1] === 'number' ? [] : {}
    if (typeof x[k] !== 'object') return null
    x = x[k] as Record<Step, unknown>
  }
  return root
}
/** A copy without it; what is left empty by that goes too. An entry of a list is taken out. */
export function unsetAt<T>(v: T, path: string): T {
  const s = steps(path), root = structuredClone(v), way: Record<Step, unknown>[] = []
  let x = root as Record<Step, unknown>
  for (const k of s.slice(0, -1)) { way.push(x); if (typeof x[k] !== 'object' || x[k] === null) return root; x = x[k] as Record<Step, unknown> }
  const last = s.at(-1)!
  if (Array.isArray(x)) { if (typeof last === 'number') x.splice(last, 1) } else delete x[last]
  for (let i = way.length - 1; i >= 0; i--) { const child = way[i][s[i]] as object; if (!Array.isArray(child) && !Object.keys(child).length) delete way[i][s[i]]; else break }
  return root
}

/** The same text for the same content, whatever the order of its keys: Postgres keeps its own. */
export const stable = (v: unknown): string => JSON.stringify(v, (_k, x: unknown) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x)) ?? 'undefined'
export const same = (a: unknown, b: unknown) => stable(a) === stable(b)

/** One is the other, or holds it. */
export const overlap = (a: string, b: string) => { const s = (x: string) => (x === '' ? [] : isScope(x) ? [x] : x.split(/\.|(?=\[)/)), p = s(a), q = s(b); return p.every((x, i) => i >= q.length || x === q[i]) }

const patterns = new Map<string, RegExp>()
function pattern(path: string): RegExp {
  let r = patterns.get(path)
  if (!r) {
    r = new RegExp(`^${path.split(/(\[\]|\{lang\}|\*)/).map((x) => (x === '[]' ? '\\[\\d+\\]' : x === '{lang}' ? '[a-z]{2,3}(?:-[A-Za-z]{2,4})?' : x === '*' ? '[^.\\[\\]]+' : x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).join('')}$`)
    patterns.set(path, r)
  }
  return r
}
export interface Place { field: Field; /** It is the text in another language. */ translation: boolean; /** Which, where that is known. */ lang?: string }
/** The field a path belongs to. A list or point is one field, and so are its entries; a group is found by its own fields. */
export function placeOf(type: ContentType, path: string): Place | null {
  for (const f of type.fields) if (pattern(f.path).test(path)) return { field: f, translation: false }
  for (const f of type.fields) if (f.translations && pattern(f.translations.path).test(path)) {
    const lang = f.translations.path.includes('{lang}') ? new RegExp(pattern(f.translations.path).source.replace('[a-z]{2,3}(?:-[A-Za-z]{2,4})?', '([a-z]{2,3}(?:-[A-Za-z]{2,4})?)')).exec(path)?.[1] : undefined
    return !lang || f.translations.languages.includes(lang) ? { field: f, translation: true, lang: lang ?? (f.translations.languages.length === 1 ? f.translations.languages[0] : undefined) } : null
  }
  // an entry of a list ("stops[2]"), a part of a point or of something kept as JSON
  const up = path.replace(/(\[\d+\]|\.[^.[\]]+)$/, '')
  if (up !== path) { const p = placeOf(type, up); if (p && ['list', 'lines', 'pairs', 'point', 'json'].includes(p.field.control)) return p }
  return null
}
export const labelOf = (type: ContentType, path: string): string => {
  if (path === '') return type.name
  const p = placeOf(type, path), n = /\[(\d+)\]/.exec(path)
  return p ? `${p.field.label}${n ? ` (${Number(n[1]) + 1})` : ''}` : path
}

const text = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null)
export const titleOf = (type: ContentType, item: Item | null | undefined, id: string): string => ('lines' in type ? (type.lines as ReadonlyMap<string, { name: string }>).get(id)?.name : text(item && getAt(item, type.titlePath ?? 'title'))) ?? (type.many ? id : type.name)
export function roomOf(m: Manifest, type: ContentType, item: Item | null): { room: string | null; stand: string | null } {
  const stand = type.standPath && item ? text(getAt(item, type.standPath)) : null
  return { stand, room: m.stands.find((s) => s.id === stand)?.room ?? (type.roomPath && item ? text(getAt(item, type.roomPath)) : null) }
}
/** The fields in which two records differ, for people. */
export function differences(type: ContentType, a: Item | null, b: Item | null): { path: string; label: string; before: Json; after: Json }[] {
  if (same(a, b)) return []
  if (!a || !b) return [{ path: '', label: type.name, before: a as Json, after: b as Json }]
  const out: { path: string; label: string; before: Json; after: Json }[] = [], told = new Set<string>()
  for (const f of type.fields) {
    if (/\[\]|\*|\{lang\}/.test(f.path)) continue
    const x = getAt(a, f.path), y = getAt(b, f.path)
    if (!same(x, y)) { out.push({ path: f.path, label: f.label, before: x ?? null, after: y ?? null }); told.add(f.path.split('.')[0]) }
  }
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!told.has(k) && !same(a[k], b[k])) out.push({ path: k, label: labelOf(type, k), before: (a[k] ?? null) as Json, after: (b[k] ?? null) as Json })
  return out
}
