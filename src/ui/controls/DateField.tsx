'use client'
/** A day, a day with its hour, or from one day to another: written as people write it, or taken from the calendar beside it. */
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Button, IconButton } from './Button'
import { Calendar, long, type CalendarProps } from './Calendar'
import { isDay, readDay, readTime, sayDay, sayTime, today, type Day } from './days'
import { Field, type FieldText, type Tied } from './Field'
import { Floating, trap, useFloat } from './float'
import { Icon } from './icons'

type Ends = Pick<CalendarProps, 'min' | 'max' | 'marks'>
const why = (d: Day, { min, max }: Ends) => (min && d < min ? `Not before ${sayDay(min)}.` : max && d > max ? `Not after ${sayDay(max)}.` : '')

/**
 * A day or an hour on this page, or in the dialog that is open, whose words cannot be read: the focus goes there. For a button
 * that sends without a form, which would otherwise send the value from before. A form is held back by itself.
 */
export function unread(root: ParentNode = [...document.querySelectorAll('dialog[open]')].at(-1) ?? document) {
  const bad = [...root.querySelectorAll<HTMLInputElement>('.inbox > input.in')].find((x) => x.validity.customError)
  bad?.focus()
  return !!bad
}
/** The browser then sends no form with it; its own bubble is not shown, the reason stands under the field already. */
function useHeld(input: RefObject<HTMLInputElement | null>, wrong: string) {
  useLayoutEffect(() => input.current?.setCustomValidity(wrong), [input, wrong])
  return { onInvalid: (e: { preventDefault: () => void }) => { if (!wrong) return; e.preventDefault(); input.current?.focus() } }
}
/** The words stay as typed until the field is left; what cannot be read says so under it and is not passed on. */
function useWritten(value: string, read: (t: string) => { value?: string; wrong?: string }, say: (v: string) => string, onText: (v: string) => void) {
  const [typed, setTyped] = useState<string | null>(null)
  const [wrong, setWrong] = useState('')
  const done = () => {
    if (typed === null) return
    if (!typed.trim()) {
      onText('')
      setWrong('')
      setTyped(null)
      return
    }
    const r = read(typed)
    setWrong(r.wrong ?? '')
    if (r.value === undefined) return
    if (r.value !== value) onText(r.value)
    setTyped(null)
  }
  return {
    wrong,
    text: typed ?? (value ? say(value) : ''),
    type: (t: string) => { setTyped(t); setWrong('') },
    done,
    drop: () => { setTyped(null); setWrong('') },
  }
}
function DayBox({ tied, value, onText, ends, w, disabled, readOnly, empty, name, foot, label }: { tied: Tied; value: string; onText: (v: string) => void; ends: Ends; w: ReturnType<typeof useWritten>; disabled?: boolean; readOnly?: boolean; empty?: boolean; name?: string; foot?: ReactNode; label: string }) {
  const box = useRef<HTMLSpanElement>(null), input = useRef<HTMLInputElement>(null)
  const f = useFloat(box, { sheet: true, want: 430 })
  const held = useHeld(input, w.wrong)
  const shut = () => { f.hide(); input.current?.focus() }
  const pick = (d: string) => { w.drop(); onText(d); shut() }
  const now = today()
  return (
    <span ref={box} className="inbox" onFocus={(e) => e.target === box.current && input.current?.focus()} tabIndex={-1}>
      <input {...tied} {...held} ref={input} className="in num" dir="ltr" type="text" autoComplete="off" spellCheck={false} placeholder={disabled || readOnly ? undefined : 'Day, month, year'} disabled={disabled} readOnly={readOnly} value={w.text} onChange={(e) => w.type(e.target.value)} onBlur={w.done} onKeyDown={(e) => {
        if (e.key === 'Enter') w.done()
        if (e.key !== 'ArrowDown' || readOnly) return
        e.preventDefault()
        w.done()
        f.show()
      }} />
      {name ? <input type="hidden" name={name} value={value} /> : null}
      <IconButton icon="calendar" label={`${label}: open the calendar`} small aria-haspopup="dialog" aria-expanded={f.open} disabled={disabled || readOnly} onClick={() => (f.open ? f.hide() : f.show())} />
      <Floating f={f} head={label} role="dialog" aria-label={label} className="calfloat" onKeyDown={trap}>
        <Calendar value={isDay(value) ? value : null} onPick={pick} begin {...ends} />
        <div className="calfoot">
          {(ends.min && now < ends.min) || (ends.max && now > ends.max) ? null : <Button quiet small onClick={() => pick(now)}>Today</Button>}
          {empty && value ? <Button quiet small onClick={() => pick('')}>No date</Button> : null}
          {foot}
        </div>
      </Floating>
    </span>
  )
}
type Common = FieldText & { className?: string; disabled?: boolean; readOnly?: boolean; name?: string } & Ends
const called = (l: ReactNode) => (typeof l === 'string' ? l : 'Date')

/** `value` and what `onText` gets: "2026-12-31", or "" for none. */
export function DateField({ label, note, wrong, must, className, value, onText, min, max, marks, ...rest }: Common & { value: string; onText: (v: string) => void }) {
  const ends = { min, max, marks }
  const w = useWritten(value, (t) => { const d = readDay(t); return d ? (why(d, ends) ? { wrong: why(d, ends) } : { value: d }) : { wrong: 'This is no day. For example: 31 Dec 2026.' } }, sayDay, onText)
  return (
    <Field {...{ label, note, must, className }} wrong={w.wrong || wrong}>
      {(t) => <DayBox tied={t} value={value} onText={onText} ends={ends} w={w} empty={!must} label={called(label)} {...rest} />}
    </Field>
  )
}
const HOURS = Array.from({ length: 48 }, (_, i) => `${String(i >> 1).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)
/** An hour, "21:00". Written in any way, or taken from the list of half hours; the arrows go a quarter of an hour. */
export function TimeBox({ label, value, onText, disabled, readOnly, tied, w }: { label: string; value: string; onText: (v: string) => void; disabled?: boolean; readOnly?: boolean; tied?: Partial<Tied>; w: ReturnType<typeof useWritten> }) {
  const box = useRef<HTMLSpanElement>(null), input = useRef<HTMLInputElement>(null)
  const f = useFloat(box, { want: 280 })
  const held = useHeld(input, w.wrong)
  const step = (by: number) => {
    const n = (value ? Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5)) : 9 * 60) + by, m = (Math.round(n / 15) * 15 + 1440) % 1440
    w.drop()
    onText(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`)
  }
  return (
    <span ref={box} className="inbox time">
      <input {...tied} {...held} ref={input} className="in num" dir="ltr" type="text" role="spinbutton" aria-label={label} aria-valuenow={value ? Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5)) : undefined} aria-valuetext={value ? sayTime(value) : 'Not set'} autoComplete="off" placeholder={disabled || readOnly ? undefined : 'Hour'} disabled={disabled} readOnly={readOnly} value={w.text} onChange={(e) => w.type(e.target.value)} onBlur={w.done} onKeyDown={(e) => {
        if (e.key === 'Enter') w.done()
        if (readOnly || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return
        e.preventDefault()
        step(e.key === 'ArrowUp' ? 15 : -15)
      }} />
      <button type="button" className="ib small" tabIndex={-1} aria-label={`${label}: choose from a list`} aria-expanded={f.open} disabled={disabled || readOnly} onClick={() => (f.open ? f.hide() : f.show())}>
        <Icon name="clock" size={18} />
      </button>
      <Floating f={f}>
        <div role="listbox" aria-label={label} className="scrolls" ref={(b) => b?.querySelector(`[data-t="${(value || '09:00').slice(0, 2)}:00"]`)?.scrollIntoView({ block: 'center' })}>
          {HOURS.map((h) => (
            <div key={h} role="option" data-t={h} aria-selected={h === value} className="menurow num" onMouseDown={(e) => e.preventDefault()} onClick={() => { w.drop(); onText(h); f.hide(); input.current?.focus() }}>
              <span className="grow"><bdi dir="ltr">{sayTime(h)}</bdi></span>
              <span className="tickplace">{h === value ? <Icon name="tick" size={18} /> : null}</span>
            </div>
          ))}
        </div>
      </Floating>
    </span>
  )
}
/** `value`: "2026-12-31T21:00", by this person's own clock, as the browser's own field gives it. */
export function DateTimeField({ label, note, wrong, must, className, value, onText, min, max, marks, name, disabled, readOnly, hour = '09:00' }: Common & { value: string; onText: (v: string) => void; /** The hour a new day begins with. */ hour?: string }) {
  const ends = { min, max, marks }
  const [day, time] = [value.slice(0, 10), value.slice(11, 16)]
  const put = (d: string, t: string) => onText(d ? `${d}T${t || hour}` : '')
  const d = useWritten(day, (t) => { const x = readDay(t); return x ? (why(x, ends) ? { wrong: why(x, ends) } : { value: x }) : { wrong: 'This is no day. For example: 31 Dec 2026.' } }, sayDay, (x) => put(x, time))
  const h = useWritten(time, (t) => { const x = readTime(t); return x ? { value: x } : { wrong: 'This is no hour. For example: 9:30 pm.' } }, sayTime, (x) => put(day || today(), x))
  return (
    <Field {...{ label, note, must, className }} wrong={d.wrong || h.wrong || wrong}>
      {(t) => (
        <span className="daytime">
          <DayBox tied={t} value={day} onText={(x) => put(x, time)} ends={ends} w={d} empty={!must} label={called(label)} disabled={disabled} readOnly={readOnly} />
          <TimeBox label={`${called(label)}, hour`} value={time} onText={(x) => put(day || today(), x)} disabled={disabled} readOnly={readOnly} w={h} />
          {name ? <input type="hidden" name={name} value={value} /> : null}
        </span>
      )}
    </Field>
  )
}
export interface Range { from: string; to: string }
/** From one day to another, both counted. The first press sets the beginning, the second the end, in either order. */
export function RangeField({ label, note, wrong, must, className, value, onRange, min, max, marks, disabled, ready = [] }: Common & { value: Range; onRange: (r: Range) => void; /** "The last 30 days" and the like. */ ready?: readonly { label: string; range: () => Range }[] }) {
  const from = useRef<HTMLButtonElement>(null)
  const f = useFloat(from, { sheet: true, want: 460 })
  const [half, setHalf] = useState<Day | null>(null)
  const [near, setNear] = useState<Day | null>(null)
  const shut = () => { f.hide(); setHalf(null); from.current?.focus() }
  const pick = (d: Day) => {
    if (!half) return setHalf(d)
    onRange(half <= d ? { from: half, to: d } : { from: d, to: half })
    shut()
  }
  const has = value.from && value.to
  return (
    <Field {...{ label, note, wrong, must, className }}>
      {(t) => (
        <>
          <button id={t.id} aria-describedby={t['aria-describedby']} ref={from} type="button" className="in select" disabled={disabled} aria-haspopup="dialog" aria-expanded={f.open} aria-label={`${called(label)}: ${has ? `${sayDay(value.from)} – ${sayDay(value.to)}` : 'Choose the days'}`} onClick={() => { setHalf(null); if (f.open) f.hide(); else f.show() }}>
            <Icon name="calendar" size={18} />
            <span className={'grow cut num' + (has ? '' : ' mute')}>{has ? <bdi dir="ltr">{`${sayDay(value.from)} – ${sayDay(value.to)}`}</bdi> : 'Choose the days'}</span>
          </button>
          <Floating f={f} head={label} role="dialog" aria-label={called(label)} className="calfloat" onKeyDown={trap}>
            {ready.length ? (
              <div className="ready">
                {ready.map((r) => (
                  <button key={r.label} type="button" className="menurow" onClick={() => { onRange(r.range()); shut() }}>
                    {r.label}
                  </button>
                ))}
              </div>
            ) : null}
            <Calendar range={half ? { from: half, to: null } : { from: value.from || null, to: value.to || null }} onPick={pick} near={near} onNear={setNear} begin min={min} max={max} marks={marks} />
            <div className="calfoot" role="status">
              <span className="mute small">{half ? (near && near !== half ? long(half, near) : 'Now the last day') : has ? long(value.from, value.to) : 'The first day'}</span>
              {!must && has && !half ? <Button quiet small className="right" onClick={() => { onRange({ from: '', to: '' }); shut() }}>No dates</Button> : null}
            </div>
          </Floating>
        </>
      )}
    </Field>
  )
}
