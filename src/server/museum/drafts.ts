/** Changes that wait (`sd_changes`) and what a record becomes with them. */
import 'server-only'
import type { ContentType, Item } from '@/shared/manifest'
import type { Change, ChangeOp, ChangeState, Conflict, Json, MadeBy } from '@/shared/types'
import type { Q, Tx } from '../db'
import { sayScope, VALUE } from './controls'
import { getAt, labelOf, same, setAt, unsetAt } from './paths'
import type { MuseumInfo } from './registry'
import { NEW, type Stored } from './stores'

export interface ChangeRow {
  id: number; museum: string; exhibition: string | null; type: string; item: string; title: string; path: string; before: Json; after: Json; op: ChangeOp; state: ChangeState
  base: string; why: string | null; batch: number | null; by_id: string | null; by_email: string; agent: string | null; job: string | null; at: string; decided_by: string | null; decided_at: string | null; made?: MadeBy | null
}

const EDIT_LOCK = 72_2703
/** One at a time for a museum: edits, decisions and publications. */
export const lockMuseum = (q: Tx, museum: string) => q.query('SELECT pg_advisory_xact_lock($1, hashtext($2))', [EDIT_LOCK, museum])

export const keyOf = (type: string, exhibition: string | null, id: string) => `${type}|${exhibition ?? ''}|${id}`
/** The changes that wait, oldest first, of the whole museum or one record. */
export function openChanges(q: Q, museum: string, one?: { type: string; exhibition: string | null; id: string }): Promise<ChangeRow[]> {
  return q.query<ChangeRow>(
    `SELECT * FROM sd_changes WHERE museum = $1 AND state IN ('draft', 'proposed')${one ? ' AND type = $2 AND item = $3 AND exhibition IS NOT DISTINCT FROM $4' : ''} ORDER BY id`, [museum, ...(one ? [one.type, one.id, one.exhibition] : [])])
}
export function byRecord(rows: ChangeRow[]): Map<string, ChangeRow[]> {
  const out = new Map<string, ChangeRow[]>()
  for (const r of rows) { const k = keyOf(r.type, r.exhibition, r.item); out.set(k, [...(out.get(k) ?? []), r]) }
  return out
}

/** The record with the changes in it; null: it goes away, or was never there. */
export function apply(type: ContentType, id: string, item: Item | null, changes: readonly Pick<ChangeRow, 'op' | 'path' | 'after'>[]): Item | null {
  let now = item
  for (const c of changes) {
    if (c.op === 'delete') now = null
    else if (c.path === '') now = { ...(c.after as object), id }
    else if (now === null && type.many) continue // set on a record that was deleted since: its conflict says so
    else if (c.op === 'unset') now = unsetAt(now ?? { id }, c.path)
    else now = setAt(now ?? { id }, c.path, c.after) ?? now
  }
  return now
}

/** `base` for the browser: the record's stamp, and the last change it has seen. */
export const baseOf = (s: Stored, open: readonly ChangeRow[]) => `${s.stamp}~${open.filter((c) => c.state === 'draft').at(-1)?.id ?? 0}`
export const readBase = (base: string): { stamp: string; seen: number } => { const [stamp, seen] = base.split('~'); return { stamp, seen: Number(seen) || 0 } }

export const conflictOf = (type: ContentType, s: Stored, c: { id?: number; path: string; before: Json; after: Json; exhibition: string | null; title: string }, open: readonly ChangeRow[], over?: ChangeRow): Conflict => ({
  type: type.id, id: s.id, title: c.title, exhibition: c.exhibition, path: c.path, yours: c.after, before: c.before, base: baseOf(s, open), ...(c.id ? { change: c.id } : {}),
  theirs: over ? over.after : ((s.item ? getAt(s.item, c.path) : null) ?? null), by: over ? over.by_email : s.by, at: over ? over.at : s.at,
})
/** Somebody saved the record in the museum's own studio after the edit was made. */
export const isStale = (s: Stored | undefined, c: Pick<ChangeRow, 'base'>) => (s?.stamp ?? NEW) !== c.base

export const toChange = (m: MuseumInfo, c: ChangeRow, stale = false): Change => {
  const t = m.manifest?.types.find((x) => x.id === c.type)
  return {
    id: c.id, museum: c.museum, exhibition: c.exhibition, type: c.type, item: c.item, title: c.title, path: c.path, label: t ? labelOf(t, c.path) : c.type === VALUE ? sayScope(m, c.path) : c.path, before: c.before, after: c.after, op: c.op,
    state: c.state, why: c.why, batch: c.batch, stale, by: c.by_email, agent: c.agent, job: c.job, at: c.at, decidedBy: c.decided_by, decidedAt: c.decided_at, ...(c.made ? { made: c.made } : {}),
  }
}
export { same }
