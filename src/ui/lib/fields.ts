/** Which field of the manifest is meant, and who may change it. A path can stand there more than once, for different kinds of object. */
import type { ContentType, Field, Manifest } from '../../shared/manifest'
import type { Right } from '../../shared/types'
import { applies } from './value'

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
