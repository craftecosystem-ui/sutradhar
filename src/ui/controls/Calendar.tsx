'use client'
/**
 * The leaf of a month. One stop for the Tab key; the arrows go by day and week, Home and End to the ends of the week, Page keys by
 * month, with Shift by year. Its name opens the twelve months. ARIA pattern "grid".
 */
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { IconButton } from './Button'
import { apart, MONTHS, months, page, plus, sayFull, sayMonth, today, WEEK, weekday, type Day } from './days'

export interface CalendarProps {
  value?: Day | null
  /** Two ends; the second may still be missing. */
  range?: { from: Day | null; to: Day | null }
  onPick: (d: Day) => void
  min?: Day
  max?: Day
  /** Days with something on them, and what. */
  marks?: ReadonlyMap<Day, string>
  /** The day under the pointer or the focus, for the other end of a range. */
  onNear?: (d: Day | null) => void
  near?: Day | null
  /** The focus goes to the chosen day at once. */
  begin?: boolean
}
export function Calendar({ value, range, onPick, min, max, marks, onNear, near, begin }: CalendarProps) {
  const now = today()
  const [at, setAt] = useState<Day>(value || range?.from || (min && now < min ? min : max && now > max ? max : now))
  const [year, setYear] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const go = useRef(!!begin)
  const off = (d: Day) => (!!min && d < min) || (!!max && d > max)
  useEffect(() => {
    if (!go.current) return
    go.current = false
    box.current?.querySelector<HTMLElement>('[data-at="true"]')?.focus()
  }, [at, year])
  const walk = (d: Day) => {
    go.current = true
    setAt(min && d < min ? min : max && d > max ? max : d)
    if (d === at) box.current?.querySelector<HTMLElement>('[data-at="true"]')?.focus()
  }
  const key = (e: KeyboardEvent<HTMLElement>) => {
    const s = getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1
    const to: Record<string, Day> = year
      ? { ArrowRight: months(at, s), ArrowLeft: months(at, -s), ArrowDown: months(at, 3), ArrowUp: months(at, -3), PageDown: months(at, 12), PageUp: months(at, -12) }
      : { ArrowRight: plus(at, s), ArrowLeft: plus(at, -s), ArrowDown: plus(at, 7), ArrowUp: plus(at, -7), Home: plus(at, -weekday(at)), End: plus(at, 6 - weekday(at)), PageDown: months(at, e.shiftKey ? 12 : 1), PageUp: months(at, e.shiftKey ? -12 : -1) }
    if (!to[e.key]) return
    e.preventDefault()
    e.stopPropagation()
    walk(to[e.key])
  }
  const turn = (n: number) => setAt((d) => { const t = months(d, n * (year ? 12 : 1)); return min && t < min ? min : max && t > max ? max : t })
  const days = page(at), here = at.slice(0, 7)
  const end = range?.from && !range.to ? near : range?.to
  const [a, b] = range?.from && end ? (range.from <= end ? [range.from, end] : [end, range.from]) : [range?.from, range?.from]
  return (
    <div ref={box} className="cal">
      <div className="calhead">
        <button type="button" className="btn quiet" aria-expanded={year} aria-label={`${sayMonth(at)}: choose a month`} onClick={() => { go.current = !year; setYear(!year) }}>
          <span aria-live="polite">{year ? at.slice(0, 4) : sayMonth(at)}</span>
        </button>
        <span className="right" />
        <IconButton icon="back" label={year ? 'A year back' : 'A month back'} small disabled={!!min && (year ? at.slice(0, 4) <= min.slice(0, 4) : here <= min.slice(0, 7))} onClick={() => turn(-1)} />
        <IconButton icon="next" label={year ? 'A year on' : 'A month on'} small disabled={!!max && (year ? at.slice(0, 4) >= max.slice(0, 4) : here >= max.slice(0, 7))} onClick={() => turn(1)} />
      </div>
      {year ? (
        <div role="grid" aria-label={'Months of ' + at.slice(0, 4)} className="calmonths" onKeyDown={key}>
          {[0, 3, 6, 9].map((r) => (
            <div key={r} role="row">
              {MONTHS.slice(r, r + 3).map((m, i) => {
                const k = `${at.slice(0, 5)}${String(r + i + 1).padStart(2, '0')}`
                return (
                  <span key={m} role="gridcell" aria-selected={k === (value ?? range?.from ?? '').slice(0, 7)}>
                    <button type="button" tabIndex={k === here ? 0 : -1} data-at={k === here} aria-label={`${m} ${at.slice(0, 4)}`} disabled={(!!min && k < min.slice(0, 7)) || (!!max && k > max.slice(0, 7))} onClick={() => { walk(months(at, r + i + 1 - Number(at.slice(5, 7)))); setYear(false) }}>
                      {m}
                    </button>
                  </span>
                )
              })}
            </div>
          ))}
        </div>
      ) : (
        <table role="grid" aria-label={sayMonth(at)} onKeyDown={key} onPointerLeave={() => onNear?.(null)}>
          <thead>
            <tr>
              {WEEK.map((w) => (
                <th key={w.short} scope="col" abbr={w.long}>
                  {w.short.slice(0, 2)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[0, 7, 14, 21, 28, 35].map((r) => (
              <tr key={r}>
                {days.slice(r, r + 7).map((d) => {
                  const on = d === value || (!!range && (d === a || d === b)), mid = !!a && !!b && d > a && d < b, mark = marks?.get(d)
                  return (
                    <td key={d} role="gridcell" aria-selected={on || mid} data-mid={mid || undefined} data-from={(a !== b && d === a) || undefined} data-to={(a !== b && d === b) || undefined}>
                      <button type="button" tabIndex={d === at ? 0 : -1} data-at={d === at} data-other={d.slice(0, 7) !== here || undefined} data-on={on || undefined} aria-current={d === now ? 'date' : undefined} aria-disabled={off(d) || undefined} aria-label={sayFull(d) + (mark ? ', ' + mark : '')} onFocus={() => onNear?.(d)} onPointerEnter={() => onNear?.(d)} onClick={() => { if (off(d)) return; setAt(d); onPick(d) }}>
                        {Number(d.slice(8))}
                        {mark ? <i /> : null}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
/** "3 days" of a range, both ends counted. */
export const long = (from: Day, to: Day) => {
  const n = Math.abs(apart(from, to)) + 1
  return n === 1 ? '1 day' : `${n} days`
}
