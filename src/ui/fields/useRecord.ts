'use client'
/** One record as this person sees it, and the way to change a field of it. For screens that show a few fields of a record. */
import type { ContentType, Field, Manifest } from '../../shared/manifest'
import type { Json, RecordAnswer } from '../../shared/types'
import { path } from '../lib/api'
import { needs } from '../lib/fields'
import { may, useKeep, useMe, useOutbox } from '../lib/me'
import { editOf, laidOver, ofRecord, seen } from '../lib/record'
import { useGet } from '../lib/useGet'
import type { FieldProps } from './FieldControl'

export function useRecord(museum: string, m: Manifest, t: ContentType, id: string, exhibition: string | null = null) {
  const me = useMe()
  const keep = useKeep(museum)
  const { state } = useOutbox(museum)
  const got = useGet<RecordAnswer>(path(['museums', museum, 'records', t.id, id], { exhibition }))
  const rec = got.data
  const edits = ofRecord(state.edits, museum, t.id, id, exhibition)
  const item = laidOver(rec ? (rec.draft ?? rec.published) : null, edits)
  const where = exhibition ? { exhibition } : {}
  /** Everything FieldControl needs; undefined until the record is here. */
  const of = (f: Field): FieldProps | undefined => {
    if (!rec) return undefined
    const s = seen(f, item, rec.values.find((v) => v.path === f.path), edits)
    const mine = may(me, museum, needs(m, t, f.path))
    return {
      field: f, museum, manifest: m, record: item, exhibition, value: s.value, readOnly: !mine,
      wrong: s.edit?.state === 'refused' ? s.edit.message : s.edit?.state === 'conflict' ? 'Somebody else changed this meanwhile. Open the record to choose.' : rec.problems.find((p) => p.field?.split('[')[0] === f.path && p.level === 'block')?.message,
      source: { ...s.source, onBack: mine ? () => keep({ type: t.id, id, path: f.path, op: 'unset', base: rec.base, ...where }) : undefined },
      onValue: (v) => keep({ type: t.id, id, path: f.path, base: rec.base, ...where, ...editOf(v) }),
    }
  }
  const set = (f: Field, v: Json | undefined) => of(f)?.onValue(v)
  return { got, item, of, set }
}
