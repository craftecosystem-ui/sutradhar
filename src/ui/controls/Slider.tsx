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
}
export function Slider({ label, value, onValue, min = 0, max = 100, step = 1, say, bare, disabled, className }: SliderProps) {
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
