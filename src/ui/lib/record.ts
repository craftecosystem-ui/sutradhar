/** A record as this person sees it: what the server holds, with what they typed since laid over it. */
import type { Field, Item } from '../../shared/manifest'
import type { FieldValue, Json } from '../../shared/types'
import type { Source } from '../controls/From'
import type { Kept } from './outbox'
import { at, isEmpty, say, withAt } from './value'

export const ofRecord = (all: readonly Kept[], museum: string, type: string, id: string, exhibition?: string | null) => all.filter((e) => e.museum === museum && e.type === type && e.id === id && (e.exhibition ?? null) === (exhibition ?? null))

export function laidOver(item: Item | null, edits: readonly Kept[]): Item {
  let r = item ?? ({ id: '' } as Item)
  for (const e of edits) if (e.path) r = withAt(r, e.path, e.op === 'unset' ? undefined : e.value)
  return r
}
export interface Seen {
  /** What the control shows. */
  value: Json | undefined
  /** The record has it itself (not only inherited). */
  own: boolean
  source: Omit<Source, 'onBack'>
  edit: Kept | undefined
}
const WHO: Partial<Record<FieldValue['from'], string>> = { room: 'the room', museum: 'the museum', everywhere: 'all museums', record: 'the record' }

export function seen(f: Field, item: Item, v: FieldValue | undefined, edits: readonly Kept[]): Seen {
  const edit = edits.find((e) => e.path === f.path)
  const under = v ? (v.from === 'draft' || v.from === 'record' ? v.otherwise : { value: v.value, from: v.from, says: v.says }) : null
  const held = at(item, f.path) as Json | undefined
  const own = edit ? edit.op !== 'unset' : v ? v.from === 'draft' || v.from === 'record' : !isEmpty(held)
  const known = under && under.from !== 'none' && !isEmpty(under.value)
  // Where the museum's rule is only words ("the way the stand faces"), the words stand there alone.
  const from = under && under.from !== 'none' ? (under.says ?? WHO[under.from] ?? '') : (f.inherited?.says ?? '')
  return { value: own ? held : known ? under.value : undefined, own: own && !isEmpty(held), source: { from, own: own && !isEmpty(held), usual: known ? say(under.value, f) : undefined }, edit }
}
/** An own value that is taken away goes back to the inherited one; an empty text is no value. */
export const editOf = (value: Json | undefined) => (value === undefined || value === '' || value === null ? ({ op: 'unset' } as const) : ({ op: 'set', value } as const))
