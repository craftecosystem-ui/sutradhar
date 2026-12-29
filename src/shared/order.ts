/** How the museums are put in order and narrowed: one way for the server, the screen and the connector. */
import type { MuseumCard, MuseumState } from './types'

export const MUSEUM_STATE: Record<MuseumState, string> = { draft: 'draft', building: 'being built', live: 'live', closed: 'closed' }
export const MUSEUM_SORTS = ['opened', 'name', 'changed', 'made', 'works', 'own'] as const
export type MuseumSort = (typeof MUSEUM_SORTS)[number]
export interface MuseumLook { sort?: string; down?: boolean; state?: string; craft?: string; q?: string }
/** What is needed of a museum to give it its place; the server has less than a card when it only names them. */
export type Sortable = Pick<MuseumCard, 'id' | 'name' | 'opened' | 'made' | 'place'> & { changedAt?: string | null; counts?: { records: number } }

const names = new Intl.Collator('en', { numeric: true, sensitivity: 'base' })
export const byName = (a: string, b: string) => names.compare(a, b)
/** What is not known stands at the end, whichever way round. */
export function known<T>(a: T | null | undefined, b: T | null | undefined, by: (a: T, b: T) => number, down = false): number {
  const no = (x: T | null | undefined) => x === null || x === undefined
  return no(a) || no(b) ? Number(no(a)) - Number(no(b)) : by(a as T, b as T) * (down ? -1 : 1)
}
const time = (a: string, b: string) => Date.parse(a) - Date.parse(b), number = (a: number, b: number) => a - b
/** The usual order: the museum that opened last stands first; those that have not opened follow, the newest first. */
export const usual = (a: Sortable, b: Sortable) => known(a.opened, b.opened, time, true) || known(a.made, b.made, time, true) || byName(a.name, b.name) || (a.id < b.id ? -1 : 1)

export function inOrder<T extends Sortable>(all: readonly T[], sort?: string, down = false): T[] {
  const by: Record<MuseumSort, (a: T, b: T) => number> = {
    opened: (a, b) => known(a.opened, b.opened, time, down),
    name: (a, b) => known(a.name, b.name, byName, down),
    changed: (a, b) => known(a.changedAt, b.changedAt, time, down),
    made: (a, b) => known(a.made, b.made, time, down),
    works: (a, b) => known(a.counts?.records, b.counts?.records, number, down),
    own: (a, b) => known(a.place, b.place, number, down),
  }
  const first = Object.hasOwn(by, sort ?? '') ? by[sort as MuseumSort] : null
  return [...all].sort((a, b) => first?.(a, b) || usual(a, b))
}
/** Every word that was typed is in it, in any order. */
export const hasWords = (text: string, q: string) => { const t = text.toLowerCase(); return q.toLowerCase().split(/\s+/).every((w) => t.includes(w)) }
export const narrowed = <T extends Pick<MuseumCard, 'name' | 'craft' | 'state'>>(all: readonly T[], { state, craft, q }: MuseumLook): T[] =>
  all.filter((m) => (!state || m.state === state) && (!craft || m.craft.toLowerCase() === craft.toLowerCase()) && (!q || hasWords(`${m.name} ${m.craft} ${MUSEUM_STATE[m.state]}`, q)))
export const look = <T extends Sortable & Pick<MuseumCard, 'craft' | 'state'>>(all: readonly T[], l: MuseumLook): T[] => inOrder(narrowed(all, l), l.sort, l.down)

/** A list that is there whole, by one of its ways: a text by its letters, a number by its size (a time is one). Without `sort`: as it came. */
export type By<T> = Record<string, (x: T) => string | number | null | undefined>
export function arrange<T>(all: readonly T[], by: By<T>, sort?: string | null, down = false): T[] {
  const of = sort && Object.hasOwn(by, sort) ? by[sort] : null, compare = (a: string | number, b: string | number) => (typeof a === 'number' && typeof b === 'number' ? a - b : byName(String(a), String(b)))
  return of ? [...all].sort((a, b) => known(of(a) === '' ? null : of(a), of(b) === '' ? null : of(b), compare, down)) : [...all]
}
/** A moment as a number, to be sorted by. */
export const moment = (x: string | null | undefined) => (x ? Date.parse(x) : null)
