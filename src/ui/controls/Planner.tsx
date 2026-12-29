'use client'
/** What is planned, on the leaf of a month or in the seven days of a week. Each thing is a button; the days themselves only carry them. */
import { useState } from 'react'
import { IconButton, Button } from './Button'
import { monday, months, page, plus, sayDay, sayFull, sayMonth, sayTime, today, WEEK, type Day } from './days'
import { Segments } from './Field'
import { Popover } from './float'

export interface Planned { key: string; day: Day; /** "21:00". */ time?: string; label: string; ground?: 'plain' | 'good' | 'warn' }
type View = 'month' | 'week'
export function Planner({ label, items, onOpen, begin, view: first = 'month' }: { label: string; items: readonly Planned[]; onOpen: (key: string) => void; begin?: Day; view?: View }) {
  const now = today()
  const [at, setAt] = useState<Day>(begin ?? now)
  const [view, setView] = useState<View>(first)
  const days = view === 'month' ? page(at) : Array.from({ length: 7 }, (_, i) => plus(monday(at), i))
  const by = new Map<Day, Planned[]>()
  for (const x of [...items].sort((a, b) => (a.time ?? '').localeCompare(b.time ?? ''))) by.set(x.day, [...(by.get(x.day) ?? []), x])
  const turn = (n: number) => setAt((d) => (view === 'month' ? months(d.slice(0, 8) + '01', n) : plus(d, 7 * n)))
  const most = view === 'month' ? 3 : 100
  const one = (x: Planned) => (
    <button key={x.key} type="button" className="planitem" data-ground={x.ground} onClick={() => onOpen(x.key)}>
      {x.time ? <><bdi dir="ltr" className="num">{sayTime(x.time)}</bdi> </> : null}<bdi>{x.label}</bdi>
    </button>
  )
  return (
    <section className="planner" aria-label={label} data-view={view}>
      <div className="line plannertop">
        <span className="bold grow" aria-live="polite">{view === 'month' ? sayMonth(at) : <bdi dir="ltr">{`${sayDay(days[0])} – ${sayDay(days[6])}`}</bdi>}</span>
        <Segments label="Shown" value={view} onPick={setView} options={[{ value: 'month', label: 'Month' }, { value: 'week', label: 'Week' }]} />
        <Button small disabled={view === 'month' ? at.slice(0, 7) === now.slice(0, 7) : days.includes(now)} onClick={() => setAt(now)}>Today</Button>
        <IconButton icon="back" label={view === 'month' ? 'A month back' : 'A week back'} small onClick={() => turn(-1)} />
        <IconButton icon="next" label={view === 'month' ? 'A month on' : 'A week on'} small onClick={() => turn(1)} />
      </div>
      <div className="plannerhead" aria-hidden="true">{WEEK.map((w) => <span key={w.short}>{w.short}</span>)}</div>
      <ol className="plannerdays">
        {days.map((d) => {
          const all = by.get(d) ?? [], shown = all.length > most ? all.slice(0, most - 1) : all
          return (
            <li key={d} data-other={(view === 'month' && d.slice(0, 7) !== at.slice(0, 7)) || undefined} data-empty={!all.length || undefined} aria-current={d === now ? 'date' : undefined}>
              <span className="plannerday num"><span className="hide">{sayFull(d)}{all.length ? '' : ', nothing planned'}</span><span aria-hidden="true">{Number(d.slice(8))}<i> {WEEK[days.indexOf(d) % 7].long}</i></span></span>
              {shown.map(one)}
              {all.length > shown.length ? <Popover label={sayFull(d)} button={(p) => <button {...p} type="button" className="planitem more">{all.length - shown.length} more</button>}><div className="bold small">{sayFull(d)}</div><div className="stack tight">{all.map(one)}</div></Popover> : null}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
