'use client'
/**
 * The one table. Only the lines in sight (and a few more) are drawn, so 10,000 records scroll as easily as ten; more are asked
 * for when the end comes near. The page scrolls, not the table: its head stays under the bar above (--head). Order and search
 * are the server's. With `onOpen` the whole line is the way in. The arrow keys go from line to line, Space chooses, Shift with
 * a click or Space chooses all between.
 */
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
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
  /** Only inside a dialog: the height at which it scrolls by itself. */
  height?: string
  /** A press anywhere on a line that is not on a control, Enter on it, and the arrow keys while a line is open. */
  onOpen?: (r: R, e: MouseEvent | KeyboardEvent) => void
  /** The address of the whole record: Ctrl and the middle button open it in a new tab. */
  href?: (r: R) => string
  /** The line that is open beside the table. */
  open?: string | null
  /** Icon buttons at the end of a line: there under the pointer and the focus, and always for a finger. */
  acts?: (r: R) => ReactNode
}
/** What scrolls around it: a box, or the window. */
function scrollerOf(e: HTMLElement): HTMLElement {
  for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight) return p
  return document.documentElement
}
const WINDOW_FROM = 80

export function Table<R>({ label, rows, columns, id, title, tight, oneLine, chosen, onChosen, order, onOrder, onEnd, minWidth = 640, empty, height, onOpen, href, open, acts }: TableProps<R>) {
  const box = useRef<HTMLDivElement>(null)
  const last = useRef<string | null>(null)
  const shift = useRef(false)
  const [seen, setSeen] = useState({ from: 0, to: 40 })
  const [rowH, setRowH] = useState(48)
  const [fits, setFits] = useState(true)
  const long = rows.length > WINDOW_FROM
  const own = !!height && long
  const p = long ? { from: Math.min(seen.from, rows.length), to: Math.min(seen.to, rows.length) } : { from: 0, to: rows.length }
  const above = p.from * rowH, below = (rows.length - p.to) * rowH
  const span = columns.length + (onChosen ? 1 : 0) + (acts ? 1 : 0)

  useLayoutEffect(() => {
    const b = box.current
    if (!b) return
    const o = new ResizeObserver(() => {
      setFits(b.clientWidth >= minWidth)
      const all = b.querySelectorAll<HTMLElement>('tr[data-row]')
      if (all.length > 1) setRowH((all[all.length - 1].getBoundingClientRect().bottom - all[0].getBoundingClientRect().top) / all.length)
    })
    o.observe(b)
    return () => o.disconnect()
  }, [tight, minWidth, long])
  useLayoutEffect(() => {
    if (!long) return
    let frame = 0
    const look = () => {
      frame = 0
      const b = box.current, body = b?.querySelector('tbody')
      if (!b || !body) return
      const top = own ? b.getBoundingClientRect().top : 0, high = own ? b.clientHeight : window.innerHeight
      const n = part(rows.length, rowH, top - body.getBoundingClientRect().top, high)
      // in steps, so that most of the scrolling draws nothing at all
      const from = n.from - (n.from % 6), to = Math.min(rows.length, n.to + 6 - (n.to % 6))
      setSeen((s) => (s.from === from && s.to === to ? s : { from, to }))
    }
    const later = () => {
      frame ||= requestAnimationFrame(look)
    }
    look()
    window.addEventListener('scroll', later, { capture: true, passive: true })
    window.addEventListener('resize', later)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', later, true)
      window.removeEventListener('resize', later)
    }
  }, [long, own, rows.length, rowH])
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
      const t = next?.children[cell]?.querySelector<HTMLElement>('a, button, input') ?? next?.querySelector<HTMLElement>('.go, a, button, input')
      t?.focus()
      return !!t
    }
    if (open && onOpen) onOpen(rows[to], e)
    const b = box.current
    if (!go() && b) {
      const s = own ? b : scrollerOf(b)
      const top = (b.querySelector('tbody')?.getBoundingClientRect().top ?? 0) + to * rowH - (s === document.documentElement ? 0 : s.getBoundingClientRect().top)
      s.scrollBy({ top: top - s.clientHeight / 2, behavior: 'instant' })
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(go)))
    }
  }
  const way = (r: R, on: boolean) => {
    if (!onOpen) return null
    const same = { className: 'go', 'aria-label': title(r), 'aria-current': on || undefined }
    const to = href?.(r)
    return to ? (
      <a {...same} href={to} onClick={(e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        onOpen(r, e)
      }} />
    ) : (
      <button {...same} type="button" onClick={(e) => onOpen(r, e)} />
    )
  }
  return (
    <div ref={box} className={'tablebox' + (fits && !own ? ' flat' : '')} role="region" aria-label={label} tabIndex={fits && !own ? undefined : 0} style={own ? { maxHeight: height, overflow: 'auto' } : undefined}>
      <table className={'table' + (tight ? ' tight' : '') + (oneLine ? ' oneline' : '')} style={{ minWidth: fits ? undefined : minWidth }} aria-rowcount={rows.length + 1}>
        <thead>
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
            {acts ? <th scope="col" className="actscol"><span className="hide">What can be done</span></th> : null}
          </tr>
        </thead>
        <tbody onKeyDown={key}>
          {above ? (
            <tr aria-hidden="true">
              <td className="gap" colSpan={span} style={{ height: above }} />
            </tr>
          ) : null}
          {rows.slice(p.from, p.to).map((r, k) => {
            const i = p.from + k
            const on = !!chosen?.has(ids[i])
            return (
              <tr key={ids[i]} data-row={i} aria-rowindex={i + 2} aria-selected={onChosen ? on : undefined} data-open={(open === ids[i]) || undefined}>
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
                {columns.map((c, k) => (
                  <td key={c.key} className={c.number ? 'n' : undefined}>
                    {k ? null : way(r, open === ids[i])}
                    {c.cell(r)}
                  </td>
                ))}
                {acts ? <td className="actscol"><span className="acts">{acts(r)}</span></td> : null}
              </tr>
            )
          })}
          {below ? (
            <tr aria-hidden="true">
              <td className="gap" colSpan={span} style={{ height: below }} />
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
