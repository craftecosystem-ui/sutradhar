'use client'
/**
 * The one table. Only the rows in sight (and a few more) are drawn, so 5,000 records scroll as easily as ten; more are
 * asked for when the end comes near. Order and search are the server's. The arrow keys go from row to row, Space chooses,
 * Shift with a click or Space chooses all between.
 */
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { part, tick } from '../lib/rows'

export interface Column<R> {
  key: string
  head: string
  cell: (r: R) => ReactNode
  number?: boolean
  width?: number | string
  /** The server can put rows in this order. */
  sorts?: boolean
}
export type Order = { key: string; down: boolean } | null
export interface TableProps<R> {
  label: string
  rows: readonly R[]
  columns: readonly Column<R>[]
  id: (r: R) => string
  /** What a row is called, for its box and as the heading of the row. */
  title: (r: R) => string
  tight?: boolean
  /** On a wide screen every row in one line; what is longer ends in dots. */
  oneLine?: boolean
  chosen?: ReadonlySet<string>
  onChosen?: (s: Set<string>) => void
  order?: Order
  onOrder?: (o: Order) => void
  /** Nearly at the end, and there is more. */
  onEnd?: () => void
  minWidth?: number
  empty?: ReactNode
  /** Height at which the table scrolls by itself. */
  height?: string
}
const WINDOW_FROM = 80

export function Table<R>({ label, rows, columns, id, title, tight, oneLine, chosen, onChosen, order, onOrder, onEnd, minWidth = 640, empty, height = 'min(70dvh, 760px)' }: TableProps<R>) {
  const box = useRef<HTMLDivElement>(null)
  const last = useRef<string | null>(null)
  const shift = useRef(false)
  const [at, setAt] = useState({ top: 0, seen: 800 })
  const [rowH, setRowH] = useState(54)
  const long = rows.length > WINDOW_FROM
  const p = long ? part(rows.length, rowH, at.top, at.seen) : { from: 0, to: rows.length, above: 0, below: 0 }
  const span = columns.length + (onChosen ? 1 : 0)

  useEffect(() => {
    const b = box.current
    if (!b) return
    const look = () => {
      setAt({ top: b.scrollTop, seen: b.clientHeight })
      const all = b.querySelectorAll<HTMLElement>('tr[data-row]')
      if (all.length > 1) setRowH((all[all.length - 1].getBoundingClientRect().bottom - all[0].getBoundingClientRect().top) / all.length)
    }
    const o = new ResizeObserver(look)
    o.observe(b)
    look()
    return () => o.disconnect()
  }, [tight, long])
  useEffect(() => {
    if (onEnd && p.to >= rows.length - 5) onEnd()
  }, [onEnd, p.to, rows.length])

  const ids = rows.map(id)
  const some = chosen ? ids.filter((x) => chosen.has(x)).length : 0
  const flip = (r: string, on: boolean, all: boolean) => {
    if (!chosen || !onChosen) return
    onChosen(tick(chosen, ids, r, on, last.current, all))
    last.current = r
  }
  const key = (e: KeyboardEvent<HTMLTableSectionElement>) => {
    const row = (e.target as HTMLElement).closest<HTMLElement>('tr[data-row]')
    if (!row || (e.target as HTMLElement).matches('input:not([type=checkbox]), select, textarea')) return
    const i = Number(row.dataset.row)
    const to = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : null
    if (to === null || to < 0 || to >= rows.length) return
    e.preventDefault()
    const cell = [...row.children].findIndex((c) => c.contains(e.target as Node))
    const go = () => {
      const next = box.current?.querySelector<HTMLElement>(`tr[data-row="${to}"]`)
      const t = next?.children[cell]?.querySelector<HTMLElement>('a, button, input') ?? next?.querySelector<HTMLElement>('a, button, input')
      t?.focus()
      return !!t
    }
    if (!go() && box.current) {
      box.current.scrollTop = to * rowH - box.current.clientHeight / 2
      requestAnimationFrame(() => requestAnimationFrame(go))
    }
  }
  return (
    <div ref={box} className="tablebox" role="region" aria-label={label} tabIndex={0} style={long ? { maxHeight: height, overflow: 'auto' } : undefined} onScroll={long ? (e) => setAt({ top: e.currentTarget.scrollTop, seen: e.currentTarget.clientHeight }) : undefined}>
      <table className={'table' + (tight ? ' tight' : '') + (oneLine ? ' oneline' : '')} style={{ minWidth }} aria-rowcount={rows.length + 1}>
        <thead style={long ? { position: 'sticky', top: 0, zIndex: 2 } : undefined}>
          <tr>
            {onChosen ? (
              <th scope="col" className="tickbox">
                <label>
                  <input
                    type="checkbox"
                    aria-label="Choose all"
                    disabled={!rows.length}
                    checked={rows.length > 0 && some === rows.length}
                    ref={(el) => {
                      if (el) el.indeterminate = some > 0 && some < rows.length
                    }}
                    onChange={(e) => onChosen(e.target.checked ? new Set([...(chosen ?? []), ...ids]) : new Set([...(chosen ?? [])].filter((x) => !ids.includes(x))))}
                  />
                </label>
              </th>
            ) : null}
            {columns.map((c) => {
              const on = order?.key === c.key
              return (
                <th key={c.key} scope="col" className={c.number ? 'n' : undefined} style={{ width: c.width }} aria-sort={c.sorts && onOrder ? (on ? (order.down ? 'descending' : 'ascending') : 'none') : undefined}>
                  {c.sorts && onOrder ? (
                    <button type="button" className="sort" onClick={() => onOrder(!on ? { key: c.key, down: false } : order.down ? null : { key: c.key, down: true })}>
                      {c.head}
                      <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true">
                        <path d="M5 0l4 5H1z" fill={on && !order.down ? 'currentColor' : 'var(--hair)'} />
                        <path d="M5 12l4-5H1z" fill={on && order.down ? 'currentColor' : 'var(--hair)'} />
                      </svg>
                    </button>
                  ) : (
                    c.head
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody onKeyDown={key}>
          {p.above ? (
            <tr aria-hidden="true">
              <td className="gap" colSpan={span} style={{ height: p.above }} />
            </tr>
          ) : null}
          {rows.slice(p.from, p.to).map((r, k) => {
            const i = p.from + k
            const on = !!chosen?.has(ids[i])
            return (
              <tr key={ids[i]} data-row={i} aria-rowindex={i + 2} aria-selected={onChosen ? on : undefined}>
                {onChosen ? (
                  <td className="tickbox">
                    <label
                      onClick={(e) => {
                        shift.current = e.shiftKey
                      }}
                    >
                      <input
                        type="checkbox"
                        aria-label={'Choose ' + title(r)}
                        checked={on}
                        onKeyDown={(e) => {
                          shift.current = e.shiftKey
                        }}
                        onChange={(e) => flip(ids[i], e.target.checked, shift.current)}
                      />
                    </label>
                  </td>
                ) : null}
                {columns.map((c) => (
                  <td key={c.key} className={c.number ? 'n' : undefined}>
                    {c.cell(r)}
                  </td>
                ))}
              </tr>
            )
          })}
          {p.below ? (
            <tr aria-hidden="true">
              <td className="gap" colSpan={span} style={{ height: p.below }} />
            </tr>
          ) : null}
          {!rows.length ? (
            <tr>
              <td colSpan={span}>{empty ?? 'Nothing here yet.'}</td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  )
}
