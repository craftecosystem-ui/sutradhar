'use client'
/** Typing in the table: what a cell takes, and many cells kept as one deed that can be undone. The drawing and the keys are the table's. */
import { useRef, useState, type KeyboardEvent } from 'react'
import type { ContentType, Field } from '../../../shared/manifest'
import type { Change, Edit, Json, RecordAnswer, RecordRow } from '../../../shared/types'
import { useToast } from '../../controls/Toast'
import type { CellChange, Column } from '../../controls/Table'
import { api, path, words } from '../../lib/api'
import { change, takeBack, type Outcome } from '../../lib/edits'
import { fieldAt } from '../../lib/fields'
import { editOf } from '../../lib/record'
import { cellOf, readCell } from '../../lib/sheet'
import { applies, at, withAt } from '../../lib/value'
import { count } from '../../lib/when'
import { told } from './Bulk'

/** What can be typed or chosen in one line; the rest has its own form in the panel. */
export const typed = (f: Field) => ['text', 'number', 'slider', 'switch', 'choice'].includes(f.control)
const alike = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)
/** The part of a column that makes its cells writable. */
export function writable(type: ContentType, f: Field): Pick<Column<RecordRow>, 'text' | 'choices' | 'wrong'> {
  const own = (r: RecordRow) => fieldAt(type, f.path, r.item) ?? f
  const sayIn = (v: unknown, g: Field) => (g.control === 'switch' ? (v === true ? 'Yes' : v === false ? 'No' : '') : g.control === 'choice' ? (g.options?.find((o) => alike(o.value, v))?.label ?? cellOf(v, g)) : cellOf(v, g))
  return {
    text: (r) => { const g = own(r); return r.state !== 'leaving' && typed(g) && applies(g, r.item) ? sayIn(at(r.item, f.path), g) : null },
    choices: f.control === 'switch' ? [...(f.required ? [] : ['']), 'Yes', 'No'] : f.control === 'choice' ? [...(f.required ? [] : ['']), ...(f.options ?? []).map((o) => o.label)] : undefined,
    wrong: (r, text) => { const g = own(r), v = readCell(text, g); return 'wrong' in v ? v.wrong : v.value === undefined && g.required ? `${g.label} cannot be empty.` : null },
  }
}

interface Kept { row: string; path: string; value: Json | undefined }
type Deed = Pick<Change, 'id'>[]
export function useCells({ museum, type, rows, again, name }: { museum: string; type: ContentType; rows: RecordRow[] | undefined; again: () => void; name: (r: RecordRow) => string }) {
  const toast = useToast()
  // what was typed is shown until the list, read anew, has it as well
  const [kept, setKept] = useState<readonly Kept[]>([])
  const [going, setGoing] = useState(0)
  const [had, setHad] = useState(rows)
  if (rows !== had) {
    setHad(rows)
    if (!going && kept.length) setKept([])
  }
  const line = useRef<Promise<void>>(Promise.resolve())
  const deeds = useRef<Deed[]>([])
  const undo = (deed: Deed) => {
    if (!deeds.current.includes(deed)) return
    deeds.current = deeds.current.filter((d) => d !== deed)
    void takeBack(museum, deed).then(() => { setKept([]); again() }, (e: unknown) => toast({ text: words(e), bad: true }))
  }
  const send = async (all: { edit: Edit; seen: Json | undefined }[]): Promise<Outcome> => {
    const o = await change(museum, all.map((x) => x.edit))
    const late = all.filter(({ edit: e }) => o.conflicts.some((c) => c.id === e.id && c.path === e.path && (!e.exhibition || c.exhibition === e.exhibition)))
    if (!late.length) return o
    // most often it was oneself, in the cell beside it, a moment before the list was read anew: where the record still holds what stood in the cell, it goes on
    const next: Edit[] = []
    for (const { edit: e, seen } of late) {
      const now = await api<RecordAnswer>(path(['museums', museum, 'records', e.type, e.id], e.exhibition ? { exhibition: e.exhibition } : {}))
      if (alike(at(now.draft ?? now.published, e.path ?? ''), seen)) next.push({ ...e, base: now.base })
    }
    if (!next.length) return o
    const two = await change(museum, next)
    return { kept: [...o.kept, ...two.kept], refused: [...o.refused, ...two.refused], conflicts: [...o.conflicts.filter((c) => !next.some((e) => e.id === c.id && e.path === c.path)), ...two.conflicts] }
  }
  const give = (cells: CellChange<RecordRow>[]) => {
    const all = cells.flatMap(({ row, column, text }) => {
      const p = pathOf(type, column), f = p === null ? undefined : fieldAt(type, p, row.item), v = f && readCell(text, f)
      return p === null || !v || 'wrong' in v ? [] : [{ row, path: p, value: v.value, seen: at(row.item, p) as Json | undefined }]
    })
    if (!all.length) return
    const mine = (k: Kept) => all.some((x) => name(x.row) === k.row && x.path === k.path)
    setKept((l) => [...l.filter((k) => !mine(k)), ...all.map((x) => ({ row: name(x.row), path: x.path, value: x.value }))])
    setGoing((n) => n + 1)
    // one after the other, as they were typed
    line.current = line.current.then(async () => {
      try {
        const o = await send(all.map((x) => ({ seen: x.seen, edit: { type: x.row.type, id: x.row.id, path: x.path, base: x.row.base, ...(x.row.exhibition ? { exhibition: x.row.exhibition } : {}), ...editOf(x.value) } })))
        const deed: Deed = o.kept
        if (deed.length) deeds.current = [...deeds.current.slice(-49), deed]
        const bad = o.conflicts.length + o.refused.length > 0
        if (bad) setKept((l) => l.filter((k) => !mine(k)))
        if (bad) toast({ text: told(o), bad: true })
        else if (deed.length > 1) toast({ text: `${count(deed.length, 'cell')} changed, kept as a draft.`, undo: () => undo(deed) })
      } catch (e) {
        setKept((l) => l.filter((k) => !mine(k)))
        toast({ text: words(e), bad: true })
      } finally {
        setGoing((n) => n - 1)
        again()
      }
    })
  }
  return {
    rows: kept.length ? rows?.map((r) => kept.filter((k) => k.row === name(r)).reduce((a, k) => ({ ...a, item: withAt(a.item, k.path, k.value), ...(k.path === type.titlePath ? { title: String(k.value ?? '') } : {}) }), r)) : rows,
    give,
    leftOut: (l: (CellChange<RecordRow> & { why: string })[]) => toast({ text: `${count(l.length, 'cell')} not taken. ${l[0].row.title || l[0].row.id}: ${l[0].why}`, bad: true }),
    /** Ctrl Z in the table takes the last deed back, then the one before. */
    onKeyDown: (e: KeyboardEvent) => {
      const last = deeds.current.at(-1)
      if (!last || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== 'z' || !(e.target as HTMLElement).matches('[role=grid]')) return
      e.preventDefault()
      undo(last)
    },
  }
}
/** "f:label.region" is the field at label.region; the title is the field that holds it. */
export const pathOf = (type: Pick<ContentType, 'titlePath'>, column: string): string | null => (column === 'title' ? (type.titlePath ?? null) : column.startsWith('f:') ? column.slice(2) : null)
