'use client'
/** A number typed, or drawn with a slider beside it. A number the museum would refuse is not passed on; the reason stands under it. */
import { useId, useState, type CSSProperties, type ReactNode } from 'react'
import { num, readNumber } from '../lib/value'
import { Icon } from './icons'
import { From, type Source } from './From'

export interface NumberProps {
  label: string
  value: number | undefined
  onValue: (v: number | undefined) => void
  min?: number
  max?: number
  step?: number
  unit?: string
  note?: ReactNode
  wrong?: string
  must?: boolean
  readOnly?: boolean
  source?: Source
  /** What is used while the field is empty: the slider stands there. */
  usual?: number
  /** Where the slider ends, when more may be typed than is of use to draw. */
  slideTo?: number
}
/** The text stays as typed ("1.", "-") while it means the value; otherwise the value wins. */
function useTyped(value: number | undefined, p: Pick<NumberProps, 'min' | 'max' | 'label'>) {
  const [typed, set] = useState<string | null>(null)
  const read = typed === null ? null : readNumber(typed, p)
  const text = typed !== null && (read?.wrong || read?.value === value) ? typed : value === undefined ? '' : num(value)
  return { text, wrong: typed !== null && text === typed ? read?.wrong : undefined, set }
}
export function NumberField(p: NumberProps) {
  const id = useId()
  const t = useTyped(p.value, p)
  const wrong = t.wrong ?? p.wrong
  const end = p.slideTo ?? p.max ?? 1
  const slides = p.min !== undefined && p.max !== undefined && !p.readOnly
  const input = (
    <span className="withunit">
      <input
        id={id}
        className="in num"
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={t.text}
        readOnly={p.readOnly}
        required={p.must}
        placeholder={p.usual === undefined ? undefined : num(p.usual)}
        aria-invalid={wrong ? true : undefined}
        aria-describedby={`${id}w ${id}n`}
        onChange={(e) => {
          t.set(e.target.value)
          const r = readNumber(e.target.value, p)
          if (!r.wrong) p.onValue(r.value)
        }}
        onBlur={() => !t.wrong && t.set(null)}
        onKeyDown={(e) => {
          if ((e.key !== 'ArrowUp' && e.key !== 'ArrowDown') || p.readOnly) return
          e.preventDefault()
          const by = (p.step ?? 1) * (e.shiftKey ? 10 : 1) * (e.key === 'ArrowUp' ? 1 : -1)
          const next = Math.min(p.max ?? Infinity, Math.max(p.min ?? -Infinity, (p.value ?? p.usual ?? 0) + by))
          t.set(null)
          p.onValue(Number(num(next)))
        }}
      />
      {p.unit ? <span className="unit">{p.unit}</span> : null}
    </span>
  )
  const below = (
    <>
      <div id={id + 'w'} role="alert" className={wrong ? 'wrong' : 'hide'}>
        {wrong ? <Icon name="warn" size={16} /> : null}
        <span>{wrong}</span>
      </div>
      <div id={id + 'n'} className={p.note || p.source?.from ? undefined : 'hide'}>
        {p.note ? <div className="note">{p.note}</div> : null}
        {p.source ? <From {...p.source} label={p.label} /> : null}
      </div>
    </>
  )
  const name = (
    <label className="name" htmlFor={id}>
      {p.label}
      {p.must ? <span className="must"> (must be filled)</span> : null}
    </label>
  )
  if (!slides)
    return (
      <div className="field">
        {name}
        {input}
        {below}
      </div>
    )
  return (
    <div className="field">
      {name}
      <div className="slide">
        <input
          type="range"
          style={{ '--at': `${Math.min(1, ((p.value ?? p.usual ?? p.min ?? 0) - (p.min ?? 0)) / (end - (p.min ?? 0) || 1)) * 100}%` } as CSSProperties}
          aria-label={p.label + ', slider'}
          aria-valuetext={(p.value ?? p.usual) === undefined ? 'Not set' : num((p.value ?? p.usual) as number) + (p.unit ? ' ' + p.unit : '')}
          min={p.min}
          max={end}
          step={p.step ?? 'any'}
          value={p.value ?? p.usual ?? p.min}
          onChange={(e) => {
            t.set(null)
            p.onValue(Number(num(Number(e.target.value))))
          }}
        />
        {input}
      </div>
      {below}
    </div>
  )
}
