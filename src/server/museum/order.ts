/** How a list is asked for in another order, and by the words in it: the same for every list that is kept in tables. */
import 'server-only'
import { arrange, type By } from '@/shared/order'
import { bad } from '../errors'

export const isDown = (p: URLSearchParams) => p.get('down') === '1' || p.get('down') === 'true'
/** What stands after ORDER BY, or null when nothing was asked for. `ways`: the words that may be asked for, and the column of each; what is not known stands at the end, whichever way round. */
export function orderOf(p: URLSearchParams, ways: Record<string, string>, tie: string): string | null {
  const sort = p.get('sort')
  if (!sort) return null
  return Object.hasOwn(ways, sort) ? `${ways[sort]} ${isDown(p) ? 'DESC' : 'ASC'} NULLS LAST, ${tie}` : bad(`“sort” is one of ${Object.keys(ways).join(', ')}.`, 'sort')
}
/** A name as people sort it: without regard to capitals, and nameless ones at the end. */
export const named = (column: string) => `NULLIF(lower(${column}), '')`
/** For each word in `q` a condition on these columns; `put` keeps a value and answers its place, "$3". */
export const wordsIn = (p: URLSearchParams, columns: string, put: (v: string) => string): string[] =>
  (p.get('q') ?? '').trim().toLowerCase().slice(0, 100).split(/\s+/).filter(Boolean).map((w) => `lower(concat_ws(' ', ${columns})) LIKE ${put(`%${w.replace(/[\\%_]/g, '\\$&')}%`)} ESCAPE '\\'`)
/** A list in another order than its usual one is read by how many were read before. */
export const fromOf = (p: URLSearchParams) => Math.max(0, Math.trunc(Number(p.get('cursor')) || 0))
/** The same for a list that is read whole. */
export const arranged = <T>(p: URLSearchParams, all: readonly T[], by: By<T>): T[] => (p.get('sort') && !Object.hasOwn(by, p.get('sort')!) ? bad(`“sort” is one of ${Object.keys(by).join(', ')}.`, 'sort') : arrange(all, by, p.get('sort'), isDown(p)))
