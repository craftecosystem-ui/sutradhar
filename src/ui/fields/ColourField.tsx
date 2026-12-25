'use client'
/** A colour: written as #rrggbb, or found with three sliders. The same on every system, and all of it by keyboard. */
import { useState } from 'react'
import { Field, type FieldText } from '../controls/Field'
import { Popover } from '../controls/float'
import { isHex, toHex, toHsl, type Hsl } from '../lib/colour'

const PARTS = [{ name: 'Hue', max: 360, unit: '°' }, { name: 'Strength', max: 100, unit: '%' }, { name: 'Lightness', max: 100, unit: '%' }] as const
export function ColourField({ value, readOnly, onValue, ...text }: FieldText & { value: string; readOnly?: boolean; onValue: (v: string) => void }) {
  const name = typeof text.label === 'string' ? text.label : 'Colour'
  return (
    <Field {...text}>
      {(t) => (
        <span className="withunit">
          <Popover label={name} button={(p) => <button {...p} type="button" className="btn swatch" aria-label={`${name}: find a colour`} disabled={readOnly}><i className="dab" style={{ background: isHex(value) ? value : 'none' }} /></button>}>
            <Sliders value={isHex(value) ? value : '#808080'} onValue={onValue} />
          </Popover>
          <input {...t} type="text" className="in num" placeholder="#rrggbb" value={value} readOnly={readOnly} spellCheck={false} onChange={(e) => onValue(e.target.value)} />
        </span>
      )}
    </Field>
  )
}
function Sliders({ value, onValue }: { value: string; onValue: (v: string) => void }) {
  // a grey has no hue and black no strength: what was set last is kept while this is open, and a hue given to a grey is seen at once
  const [last, setLast] = useState<Hsl>(() => toHsl(value))
  const now = toHex(last) === value.toLowerCase() ? last : toHsl(value)
  const ground = (i: number) => {
    const at = (v: number) => toHex(now.map((x, j) => (j === i ? v : i === 0 ? [0, 85, 50][j] : x)) as Hsl)
    return `linear-gradient(to right, ${(i === 0 ? [0, 60, 120, 180, 240, 300, 360] : [0, 50, 100]).map(at).join(', ')})`
  }
  return (
    <>
      <div className="swatchbig" style={{ background: value }} />
      {PARTS.map((p, i) => (
        <label key={p.name} className="shade">
          <span>{p.name}</span>
          <input type="range" min={0} max={p.max} value={now[i]} aria-valuetext={now[i] + p.unit} onChange={(e) => { const n = now.map((x, j) => (j === i ? Number(e.target.value) : i === 0 && j === 1 && !x ? 60 : x)) as Hsl; setLast(n); onValue(toHex(n)) }} style={{ backgroundImage: ground(i) }} />
          <span className="num s">{now[i]}{p.unit}</span>
        </label>
      ))}
    </>
  )
}
