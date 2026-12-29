'use client'
/** One record as this person sees it, and the ways to change it. The panel beside a list and every screen that shows a few fields of a record use this. */
import type { ContentType, Field, Manifest } from '../../shared/manifest'
import type { Change, ChangesAnswer, Json, RecordAnswer } from '../../shared/types'
import { useCallback } from 'react'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { sayClash } from '../lib/clash'
import type { Way } from '../lib/steps'
import { useSteps } from './StepButtons'
import { change, takeBack } from '../lib/edits'
import { mayWrite, useKeep, useMe, useOutbox } from '../lib/me'
import { editOf, laidOver, ofRecord, seen } from '../lib/record'
import { refresh, useGet } from '../lib/useGet'
import { at } from '../lib/value'
import type { FieldProps } from './FieldControl'

export function useRecord(museum: string, m: Manifest, t: ContentType, id: string, exhibition: string | null = null) {
  const me = useMe()
  const keep = useKeep(museum)
  const toast = useToast()
  const { state } = useOutbox(museum)
  const got = useGet<RecordAnswer>(path(['museums', museum, 'records', t.id, id], { exhibition }))
  const rec = got.data
  const edits = ofRecord(state.edits, museum, t.id, id, exhibition)
  const item = laidOver(rec ? (rec.draft ?? rec.published) : null, edits)
  const where = exhibition ? { exhibition } : {}
  const base = rec?.base ?? ''
  const put = useCallback((p: string, way: Way) => keep({ type: t.id, id, path: p, base, ...(exhibition ? { exhibition } : {}), ...way }), [keep, t.id, id, base, exhibition])
  const steps = useSteps([museum, exhibition ?? '', t.id, id].join('/'), put)
  /** Everything FieldControl needs; undefined until the record is here. */
  const of = (f: Field): FieldProps | undefined => {
    if (!rec) return undefined
    const s = seen(f, item, rec.values.find((v) => v.path === f.path), edits)
    const was: Way = s.own ? { op: 'set', value: s.value as Json } : { op: 'unset' }
    const does = (way: Way) => { steps.took(f.path, was, way); put(f.path, way) }
    const mine = mayWrite(me, museum, m, t, f.path)
    return {
      field: f, museum, manifest: m, record: item, exhibition, id: { type: t.id, id }, value: s.value, readOnly: !mine, built: rec.built,
      wrong: s.edit?.state === 'refused' ? s.edit.message : s.edit?.state === 'conflict' ? sayClash(s.edit.theirs) + '. Open the record to choose.' : rec.problems.find((p) => p.field?.split('[')[0] === f.path && p.level === 'block')?.message,
      source: { ...s.source, onBack: mine ? () => does({ op: 'unset' }) : undefined },
      onValue: (v) => does(editOf(v)),
    }
  }
  const set = (f: Field, v: Json | undefined) => of(f)?.onValue(v)
  const tell = (p: Promise<unknown>) => p.catch((e: unknown) => toast({ text: words(e), bad: true }))
  const fresh = () => {
    refresh(path(['museums', museum]))
    refresh('/museums')
  }
  return {
    got, rec, item, edits, of, set, steps,
    title: String(at(item, t.titlePath ?? 'title') ?? '') || rec?.title || id,
    offers: (rec?.changes ?? []).filter((c) => c.state === 'proposed'),
    /** Proposals of an agent: into the draft, or refused. */
    decide: (list: Change[], take: boolean) => tell(api<ChangesAnswer>(path(['museums', museum, 'changes', 'decide']), { method: 'POST', body: { ids: list.map((c) => c.id), take } }).then(fresh)),
    /** Taken away as a draft, at once; "Undo" brings it back. */
    away: (after?: () => void) =>
      rec && tell(change(museum, [{ type: t.id, id, op: 'delete', path: '', base: rec.base, ...where }]).then((o) => {
        if (!o.kept.length) throw new Error(o.refused[0]?.message ?? sayClash(o.conflicts) + '.')
        after?.()
        toast({ text: 'Taken away. Visitors see it until you publish.', undo: () => void tell(takeBack(museum, o.kept).then(() => after?.())) })
      })),
  }
}
export type OneRecord = ReturnType<typeof useRecord>
