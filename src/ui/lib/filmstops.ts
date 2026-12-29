/** The stops of a walk that the museum's build brings, as entries of its list: to begin changing from them, never from an empty film. */
import type { Field, WalkStop } from '../../shared/manifest'
import type { Json } from '../../shared/types'
import { withAt } from './value'

/** Null: this list has no place for what such a stop holds, so nothing may be begun from it. */
export function entriesOf(stops: readonly WalkStop[], deep: readonly Field[]): Json[] | null {
  const has = (p: string) => deep.some((f) => f.path === p), points = deep.filter((f) => f.control === 'point')
  const text = deep.find((f) => f.control === 'longtext') ?? deep.find((f) => f.path === 'say')
  if (!stops.length || !points.length || stops.some((s) => !s.eye || (points[1] && !s.looksAt))) return null
  return stops.map((s) => {
    let e: Json = has('t') ? { t: s.t ?? 0 } : {}
    e = withAt(e, points[0].path, s.eye as Json)
    if (points[1]) e = withAt(e, points[1].path, s.looksAt as Json)
    if (text && s.text) e = withAt(e, text.path, s.text)
    for (const k of ['hour', 'sky', 'cut'] as const) if (has(k) && s[k]) e = withAt(e, k, s[k] as Json)
    return e
  })
}
