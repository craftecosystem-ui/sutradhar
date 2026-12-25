'use client'
/** A slider without a number beside it, and two pictures one over the other with a line that is drawn between them. */
import { useId, useState, type CSSProperties, type ReactNode } from 'react'

export interface SliderProps {
  label: string
  value: number
  onValue: (v: number) => void
  min?: number
  max?: number
  step?: number
  /** The value in words, for readers and beside the name. */
  say?: (v: number) => string
  /** The name is only read, not shown. */
  bare?: boolean
  disabled?: boolean
  className?: string
  /** Small lines under it, with words. */
  marks?: readonly { at: number; label?: string }[]
}
export function Slider({ label, value, onValue, min = 0, max = 100, step = 1, say, bare, disabled, className, marks }: SliderProps) {
  const id = useId()
  const it = (
    <input id={id} type="range" className={bare ? className : undefined} aria-label={bare ? label : undefined} aria-valuetext={say?.(value)} {...{ min, max, step, value, disabled }} style={{ width: '100%', '--at': `${((value - min) / (max - min || 1)) * 100}%` } as CSSProperties} onChange={(e) => onValue(Number(e.target.value))} />
  )
  return bare ? (
    it
  ) : (
    <div className={'field' + (className ? ' ' + className : '')}>
      <div className="line">
        <label className="name" htmlFor={id}>{label}</label>
        <output htmlFor={id} className="right mute small num">{say?.(value) ?? value}</output>
      </div>
      {it}
      {marks ? <Marks {...{ marks, min, max }} /> : null}
    </div>
  )
}
const Marks = ({ marks, min, max }: { marks: NonNullable<SliderProps['marks']>; min: number; max: number }) => (
  <div className="marks" aria-hidden="true">
    {marks.map((m) => <span key={m.at} style={{ insetInlineStart: `calc(9px + (100% - 18px) * ${(m.at - min) / (max - min || 1)})` }}>{m.label}</span>)}
  </div>
)
/** From one value to another: two handles that never pass each other. */
export function RangeSlider({ label, value, onValue, min = 0, max = 100, step = 1, say = String, disabled, className, marks }: Omit<SliderProps, 'value' | 'onValue' | 'bare'> & { value: readonly [number, number]; onValue: (v: [number, number]) => void }) {
  const id = useId(), [a, b] = value, part = (v: number) => `${((v - min) / (max - min || 1)) * 100}%`
  const one = { type: 'range', min, max, step, disabled } as const
  return (
    <div className={'field' + (className ? ' ' + className : '')} role="group" aria-labelledby={id}>
      <div className="line">
        <span className="name" id={id}>{label}</span>
        <span className="right mute small num" aria-hidden="true">{say(a)} – {say(b)}</span>
      </div>
      <div className="twoslides" style={{ '--from': part(a), '--till': part(b) } as CSSProperties}>
        <input {...one} value={a} aria-label={`${label}, from`} aria-valuetext={say(a)} style={{ zIndex: a > (min + max) / 2 ? 2 : 1 }} onChange={(e) => onValue([Math.min(Number(e.target.value), b), b])} />
        <input {...one} value={b} aria-label={`${label}, to`} aria-valuetext={say(b)} style={{ zIndex: 1 }} onChange={(e) => onValue([a, Math.max(Number(e.target.value), a)])} />
      </div>
      {marks ? <Marks {...{ marks, min, max }} /> : null}
    </div>
  )
}
/** Before on the one side of the line, after on the other. Drawn with the pointer, a finger or the arrows. */
export function Compare({ before, after, label, says = ['Before', 'After'] }: { before: ReactNode; after: ReactNode; label: string; says?: readonly [string, string] }) {
  const [at, setAt] = useState(50)
  return (
    <div className="compare" role="group" aria-label={label} style={{ '--cut': `${at}%` } as CSSProperties}>
      <div className="compareone">{after}</div>
      <div className="compareone first">{before}</div>
      <span className="comparename" data-off={at < 18 || undefined}>{says[0]}</span>
      <span className="comparename second" data-off={at > 82 || undefined}>{says[1]}</span>
      <span className="compareline" aria-hidden="true"><i /></span>
      <input type="range" min={0} max={100} value={at} aria-label={`${label}: the line between ${says[0].toLowerCase()} and ${says[1].toLowerCase()}`} aria-valuetext={`${at} % ${says[0].toLowerCase()}`} onChange={(e) => setAt(Number(e.target.value))} />
    </div>
  )
}
