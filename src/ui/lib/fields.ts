/** Which field of the manifest is meant, and who may change it. A path can stand there more than once, for different kinds of object. */
import type { ContentType, Field, Manifest } from '../../shared/manifest'
import type { Right } from '../../shared/types'
import { applies, at, same } from './value'

/** The field at a path that this record has; without one that fits, the first. */
export const fieldAt = (t: ContentType, path: string, item: unknown): Field | undefined => t.fields.find((f) => f.path === path && applies(f, item)) ?? t.fields.find((f) => f.path === path)
/** Each path once, for a column or a line at the top of a file. */
export const once = (fields: readonly Field[]): Field[] => fields.filter((f, i) => fields.findIndex((x) => x.path === f.path) === i)

/** The right that a change of this field needs: the same rule as the server's (changes.ts, rightFor). */
export function needs(m: Manifest, t: ContentType, path = ''): Right {
  if (t.store.table === 'market_listings') return 'shop'
  if (t.settingsOnly || (t.store.table === 'exhibitions' && 'column' in t.store && t.store.column === '*')) return 'settings'
  if (path && m.settings.some((s) => s.type === t.id && s.path === path)) return 'settings'
  return 'works'
}

/** The path of a text in another language that the museum keeps. */
export const inWords = (t: ContentType, path: string) => t.fields.some((f) => f.translations?.languages.some((l) => f.translations!.path.replace('{lang}', l) === path))

export interface Difference { path: string; label: string; field: Field }
/** Every field in which two records differ, also inside their lists: line by line, with the number of the line in its name. */
export function differences(fields: readonly Field[], a: unknown, b: unknown): Difference[] {
  const spread = (p: string): { path: string; no: number[] }[] => {
    const i = p.indexOf('[]')
    if (i < 0) return [{ path: p, no: [] }]
    const list = p.slice(0, i), rest = p.slice(i + 2), x = at(a, list), y = at(b, list)
    const keys = [...new Set([x, y].flatMap((v) => (v && typeof v === 'object' ? Object.keys(v) : [])))]
    return keys.flatMap((k, n) => spread(`${list}.${k}${rest}`).map((r) => ({ path: r.path, no: [n + 1, ...r.no] })))
  }
  return once(fields).flatMap((field) => spread(field.path).filter((r) => !same(at(a, r.path), at(b, r.path))).map((r) => ({ path: r.path, label: [field.label, ...r.no].join(', '), field })))
}
