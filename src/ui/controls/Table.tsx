'use client'
/**
 * The one table. Only the lines in sight (and a few more) are drawn, so 10,000 records scroll as easily as ten; more are asked
 * for when the end comes near. The page scrolls, not the table: its head stays under the bar above (--head). Order and search
 * are the server's. With `onOpen` the whole line is the way in. The arrow keys go from line to line, Space chooses, Shift with
 * a click or Space chooses all between.
 * With `onCells` it is a sheet: one stop for the Tab key, the arrows go from cell to cell, Shift chooses several, typing or Enter
 * writes, Delete empties, and copy and paste speak with every spreadsheet.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { part, tick } from '../lib/rows'
import { area, fromSheet, spread, toSheet, within, type Spot } from './cells'
import { CellEdit, type Leave } from './CellEdit'

export interface Column<R> {
  key: string
  head: string
  cell: (r: R) => ReactNode
  number?: boolean
  width?: number | string
  /** The server can put rows in this order. */
  sorts?: boolean
  /** With `onCells`: what stands in the cell as words, and null where nothing can be written. */
  text?: (r: R) => string | null
  /** The only words the cell takes. */
  choices?: readonly string[]
  /** With `onCells`: what is wrong with these words here, or null. They then stay in the cell with the reason; pasted ones are left out. */
  wrong?: (r: R, text: string) => string | null
}
export interface CellChange<R> { row: R; column: string; text: string }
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
  /** Written, pasted or emptied cells, all of one deed together. Reading the words and saying what is wrong is the screen's. */
  onCells?: (changes: CellChange<R>[]) => void
  /** Pasted or emptied cells that could not be taken, each with its reason. */
  onLeftOut?: (cells: (CellChange<R> & { why: string })[]) => void
  /** Widths drawn by hand, by column. */
  widths?: Readonly<Record<string, number>>
  onWidths?: (w: Record<string, number>) => void
}
/** What scrolls around it: a box, or the window. */
function scrollerOf(e: HTMLElement): HTMLElement {
  for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight) return p
  return document.documentElement
}
const WINDOW_FROM = 80

export function Table<R>({ label, rows, columns, id, title, tight, oneLine, chosen, onChosen, order, onOrder, onEnd, minWidth = 640, empty, height, onOpen: opens, href, open, acts, onCells, onLeftOut, widths, onWidths }: TableProps<R>) {
  const box = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLTableElement>(null)
  const gid = useId()
  // in a sheet a press chooses the cell; the way into the record is at the end of the line
  const onOpen = onCells ? undefined : opens
  const [cell, setCell] = useState<Spot | null>(null)
  const [from, setFrom] = useState<Spot | null>(null)
  const [write, setWrite] = useState<string | null>(null)
  const [drawing, setDrawing] = useState<{ key: string; w: number } | null>(null)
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
      // also when a long word makes it wider than it was thought: then it is moved sideways in its own box
      setFits(b.clientWidth >= minWidth && (sheet.current?.offsetWidth ?? 0) <= b.clientWidth + 1)
      const all = b.querySelectorAll<HTMLElement>('tr[data-row]')
      if (all.length > 1) setRowH((all[all.length - 1].getBoundingClientRect().bottom - all[0].getBoundingClientRect().top) / all.length)
    })
    o.observe(b)
    if (sheet.current) o.observe(sheet.current)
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
  const now = cell && cell.r < rows.length && cell.c < columns.length ? cell : null
  const picked = now ? area(from ?? now, now) : null
  const words = (at: Spot) => columns[at.c].text?.(rows[at.r]) ?? null
  const seek = (r: number) => {
    const b = box.current, t = b?.querySelector<HTMLElement>(`tr[data-row="${r}"]`)
    if (t) return t.scrollIntoView({ block: 'nearest' })
    if (!b) return
    const e = own ? b : scrollerOf(b)
    e.scrollBy({ top: (b.querySelector('tbody')?.getBoundingClientRect().top ?? 0) + r * rowH - (e === document.documentElement ? 0 : e.getBoundingClientRect().top) - e.clientHeight / 2, behavior: 'instant' })
  }
  const walk = (r: number, c: number, more = false) => {
    const to = { r: Math.max(0, Math.min(rows.length - 1, r)), c: Math.max(0, Math.min(columns.length - 1, c)) }
    if (!more) setFrom(null)
    else if (!from) setFrom(now)
    setCell(to)
    seek(to.r)
    requestAnimationFrame(() => document.getElementById(`${gid}${to.r}-${to.c}`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }))
  }
  const give = (all: (Spot & { text: string })[]) => {
    const out = all.flatMap((x) => { const was = words(x); return was === null || was === x.text ? [] : [{ row: rows[x.r], column: columns[x.c].key, text: x.text }] })
    const why = (x: CellChange<R>) => columns.find((c) => c.key === x.column)?.wrong?.(x.row, x.text) ?? null
    const bad = out.flatMap((x) => { const w = why(x); return w === null ? [] : [{ ...x, why: w }] }), good = out.filter((x) => why(x) === null)
    if (good.length) onCells?.(good)
    if (bad.length) onLeftOut?.(bad)
  }
  const wrote = (text: string, go: Leave): string | null => {
    if (!now) return null
    const why = text === words(now) ? null : (columns[now.c].wrong?.(rows[now.r], text) ?? null)
    if (why !== null) return why
    setWrite(null)
    give([{ ...now, text }])
    if (go !== 'stay') { sheet.current?.focus({ preventScroll: true }); walk(now.r + (go === 'down' ? 1 : go === 'up' ? -1 : 0), now.c + (go === 'next' ? 1 : go === 'back' ? -1 : 0)) }
    return null
  }
  const eachPicked = () => { const out: Spot[] = []; if (picked) for (let r = picked.top; r <= picked.bottom; r++) for (let c = picked.left; c <= picked.right; c++) out.push({ r, c }); return out }
  const sheetKey = (e: KeyboardEvent<HTMLTableElement>) => {
    if (e.target !== e.currentTarget || !rows.length) return
    const at = now ?? { r: 0, c: 0 }, side = getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1, far = e.ctrlKey || e.metaKey
    const many = Math.max(1, Math.floor((own ? (box.current?.clientHeight ?? 0) : window.innerHeight) / rowH) - 3)
    const to: Record<string, [number, number]> = {
      ArrowDown: [far ? rows.length - 1 : at.r + 1, at.c], ArrowUp: [far ? 0 : at.r - 1, at.c],
      ArrowRight: [at.r, far ? (side > 0 ? columns.length - 1 : 0) : at.c + side], ArrowLeft: [at.r, far ? (side > 0 ? 0 : columns.length - 1) : at.c - side],
      Home: [far ? 0 : at.r, 0], End: [far ? rows.length - 1 : at.r, columns.length - 1], PageDown: [at.r + many, at.c], PageUp: [at.r - many, at.c],
    }
    if (to[e.key]) { e.preventDefault(); return walk(to[e.key][0], to[e.key][1], e.shiftKey) }
    if (e.key === 'Escape' && from) { e.preventDefault(); e.stopPropagation(); return setFrom(null) }
    if (far && e.key.toLowerCase() === 'a') { e.preventDefault(); setFrom({ r: 0, c: 0 }); return setCell({ r: rows.length - 1, c: columns.length - 1 }) }
    if (e.key === ' ' && onChosen) { e.preventDefault(); return flip(ids[at.r], !chosen?.has(ids[at.r]), e.shiftKey) }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); return give(eachPicked().map((x) => ({ ...x, text: '' }))) }
    if (far || e.altKey || words(at) === null) return
    if (e.key === 'Enter' || e.key === 'F2') { e.preventDefault(); setFrom(null); setCell(at); setWrite(words(at)) }
    else if (e.key.length === 1 && !e.nativeEvent.isComposing) { e.preventDefault(); setFrom(null); setCell(at); setWrite(e.key) }
  }
  const copy = (e: ClipboardEvent<HTMLTableElement>, cut: boolean) => {
    if (e.target !== e.currentTarget && !(e.target as HTMLElement).contains(sheet.current) || write !== null || !picked) return
    e.preventDefault()
    const lines: string[][] = []
    for (let r = picked.top; r <= picked.bottom; r++) lines.push(columns.slice(picked.left, picked.right + 1).map((c) => c.text?.(rows[r]) ?? ''))
    e.clipboardData.setData('text/plain', toSheet(lines))
    if (cut) give(eachPicked().map((x) => ({ ...x, text: '' })))
  }
  const paste = (e: ClipboardEvent<HTMLTableElement>) => {
    const text = e.clipboardData.getData('text/plain')
    if (write !== null || !picked || !text) return
    e.preventDefault()
    const all = spread(fromSheet(text), picked, rows.length, columns.length)
    give(all)
    const last = all.at(-1)
    if (last && all.length > 1) { setFrom({ r: picked.top, c: picked.left }); setCell({ r: last.r, c: last.c }) }
  }
  const press = (e: MouseEvent, r: number, c: number) => {
    if (e.button || (e.target as HTMLElement).closest('a, button, input, label')) return
    e.preventDefault()
    if (write !== null) {
      const field = sheet.current?.querySelector<HTMLElement>('.celledit')
      flushSync(() => { if (document.activeElement === field) field?.blur(); else field?.focus() })
      // refused: nothing else is chosen until it is put right or left with Escape
      if (sheet.current?.querySelector('.celledit[aria-invalid]')) return field?.focus()
    }
    const again = now?.r === r && now.c === c && !e.shiftKey && !from
    sheet.current?.focus({ preventScroll: true })
    if (e.shiftKey) setFrom(from ?? now)
    else setFrom(null)
    setCell({ r, c })
    if (again && words({ r, c }) !== null) setWrite(words({ r, c }))
  }
  const wide = (k: string) => (drawing?.key === k ? drawing.w : widths?.[k])
  const setWide = (k: string, w: number) => onWidths?.({ ...widths, [k]: Math.max(64, Math.min(900, Math.round(w))) })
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
      <table ref={sheet} {...(onCells ? { id: gid, role: 'grid', 'aria-label': label, 'aria-multiselectable': true, tabIndex: write === null ? 0 : -1, 'aria-activedescendant': now && now.r >= p.from && now.r < p.to ? `${gid}${now.r}-${now.c}` : undefined, onKeyDown: sheetKey, onCopy: (e: ClipboardEvent<HTMLTableElement>) => copy(e, false), onCut: (e: ClipboardEvent<HTMLTableElement>) => copy(e, true), onPaste: paste, onFocus: () => { if (!cell && rows.length) setCell({ r: p.from, c: 0 }) } } : {})} data-sheet={onCells ? true : undefined} className={'table' + (tight ? ' tight' : '') + (oneLine ? ' oneline' : '')} style={{ minWidth: fits ? undefined : minWidth }} aria-rowcount={rows.length + 1}>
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
                <th key={c.key} scope="col" className={c.number ? 'n' : undefined} style={{ width: wide(c.key) ?? c.width }} aria-sort={c.sorts && onOrder ? (on ? (order.down ? 'descending' : 'ascending') : 'none') : undefined}>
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
                  {onWidths ? (
                    <span className="widen" role="separator" aria-orientation="vertical" tabIndex={0} aria-label={`Width of ${c.head}`} aria-valuemin={64} aria-valuemax={900} aria-valuenow={wide(c.key) ?? (typeof c.width === 'number' ? c.width : 160)}
                      onKeyDown={(e) => {
                        const side = getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1, by = { ArrowRight: 16 * side, ArrowLeft: -16 * side }[e.key]
                        if (!by) return
                        e.preventDefault()
                        setWide(c.key, (e.currentTarget.parentElement?.offsetWidth ?? 160) + by)
                      }}
                      onDoubleClick={() => { const next = { ...widths }; delete next[c.key]; onWidths(next) }}
                      onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); setDrawing({ key: c.key, w: e.currentTarget.parentElement?.offsetWidth ?? 160 }) }}
                      onPointerMove={(e) => { if (drawing?.key !== c.key) return; const r = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect(); setDrawing({ key: c.key, w: Math.max(64, getComputedStyle(e.currentTarget).direction === 'rtl' ? r.right - e.clientX : e.clientX - r.left) }) }}
                      onPointerUp={() => { if (drawing) setWide(drawing.key, drawing.w); setDrawing(null) }}
                      onPointerCancel={() => setDrawing(null)}
                    />
                  ) : null}
                </th>
              )
            })}
            {acts ? <th scope="col" className="actscol"><span className="hide">What can be done</span></th> : null}
          </tr>
        </thead>
        <tbody onKeyDown={onCells ? undefined : key}>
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
                  <td key={c.key} className={c.number ? 'n' : undefined} {...(onCells ? { id: `${gid}${i}-${k}`, role: 'gridcell', 'aria-readonly': c.text?.(r) == null || undefined, 'aria-selected': !!picked && within(picked, i, k), 'data-at': (now?.r === i && now.c === k) || undefined, onMouseDown: (e: MouseEvent) => press(e, i, k), onMouseEnter: (e: MouseEvent) => { if (e.buttons !== 1 || write !== null || !now || drawing || document.activeElement !== sheet.current) return; if (!from) setFrom(now); setCell({ r: i, c: k }) } } : {})}>
                    {k ? null : way(r, open === ids[i])}
                    {write !== null && now?.r === i && now.c === k ? <CellEdit label={`${c.head}, ${title(r)}`} start={write} was={words({ r: i, c: k }) ?? ''} choices={c.choices} number={c.number} onDone={wrote} onDrop={() => { setWrite(null); sheet.current?.focus({ preventScroll: true }) }} /> : null}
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
