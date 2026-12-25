'use client'
/** A value typed where it stands in the table. Enter keeps it and goes to the line below, Shift with Enter to the one above, Escape leaves it as it was. */
import { useId, useState, type KeyboardEvent } from 'react'
import type { Field } from '../../../shared/manifest'
import type { Json, RecordAnswer, RecordRow } from '../../../shared/types'
import { Tick } from '../../controls/Field'
import { Select } from '../../controls/Select'
import { api, path, words } from '../../lib/api'
import { change } from '../../lib/edits'
import { editOf } from '../../lib/record'
import { cellOf, readCell } from '../../lib/sheet'
import { at } from '../../lib/value'

/** What can be typed or chosen in one line; the rest has its own form in the panel. */
export const typed = (f: Field) => ['text', 'number', 'slider', 'switch', 'choice'].includes(f.control)
export function Cell({ museum, r, f, onDone }: { museum: string; r: RecordRow; f: Field; onDone: () => void }) {
  const now = at(r.item, f.path) as Json | undefined
  const [text, setText] = useState<string | null>(null)
  // what was kept is shown until the list has it as well
  const [kept, setKept] = useState<{ value: Json | undefined; was: Json | undefined } | null>(null)
  const [wrong, setWrong] = useState('')
  const id = useId()
  const value = kept && JSON.stringify(kept.was) === JSON.stringify(now) ? kept.value : now
  const name = `${f.label}: ${r.title || r.id}`
  const keep = async (v: Json | undefined) => {
    if (JSON.stringify(v ?? null) === JSON.stringify(value ?? null)) return
    setKept({ value: v, was: now })
    setWrong('')
    try {
      const where = r.exhibition ? { exhibition: r.exhibition } : {}, send = (base: string) => change(museum, [{ type: r.type, id: r.id, path: f.path, base, ...where, ...editOf(v) }])
      let o = await send(r.base)
      if (o.conflicts.length) {
        // most often it was oneself, in the cell beside it, a moment before the list was read anew
        const fresh = await api<RecordAnswer>(path(['museums', museum, 'records', r.type, r.id], where))
        if (JSON.stringify(at(fresh.draft ?? fresh.published, f.path) ?? null) === JSON.stringify(value ?? null)) o = await send(fresh.base)
      }
      if (!o.kept.length) throw new Error(o.refused[0]?.message ?? 'Somebody else changed this meanwhile. Look again.')
    } catch (e) {
      setKept(null)
      setWrong(words(e))
    }
    onDone()
  }
  const leave = () => {
    if (text === null) return
    const got = readCell(text, f)
    if ('wrong' in got) return setWrong(got.wrong)
    setText(null)
    void keep(got.value)
  }
  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape' && text !== null) { e.stopPropagation(); setText(null); setWrong(''); return }
    const by = e.key === 'Enter' ? (e.shiftKey ? -1 : 1) : e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    if (!by || e.nativeEvent.isComposing) return
    e.preventDefault()
    const row = e.currentTarget.closest<HTMLElement>('tr[data-row]'), td = e.currentTarget.closest('td')
    const next = row?.parentElement?.querySelector(`tr[data-row="${Number(row.dataset.row) + by}"]`)?.children[[...row.children].indexOf(td!)]?.querySelector('input')
    if (next) { next.focus(); next.select() } else leave()
  }
  return (
    <span className="cellin">
      {f.control === 'switch' ? <Tick swing label={<span className="hide">{name}</span>} checked={value === true} onFlip={(v) => void keep(v)} />
        : f.control === 'choice' ? <Select aria-label={name} value={value === undefined || value === null ? '' : JSON.stringify(value)} empty={f.required ? undefined : 'Not chosen'} options={(f.options ?? []).map((o) => ({ value: JSON.stringify(o.value), label: o.label }))} onPick={(v) => void keep(v ? (JSON.parse(v) as Json) : undefined)} />
        : <input className={'in' + (f.control === 'text' ? '' : ' num')} aria-label={name} aria-invalid={!!wrong || undefined} aria-describedby={wrong ? id : undefined} inputMode={f.control === 'text' ? undefined : 'decimal'} value={text ?? cellOf(value, f)} onChange={(e) => { setText(e.target.value); setWrong('') }} onBlur={leave} onKeyDown={key} />}
      {wrong ? <span id={id} role="alert" className="bad small">{wrong}</span> : null}
    </span>
  )
}
