'use client'
/** A colour: written, taken from the museum's own, drawn in the field of shades, or picked up from anywhere on the screen. */
import { useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { Button } from './Button'
import { readColour, sayColour, tint, toHex, toHsv, type Hsv } from './colour'
import { Field, type FieldText } from './Field'
import { Floating, trap, useFloat } from './float'
import { Slider } from './Slider'

interface Dropper { open: () => Promise<{ sRGBHex: string }> }
const dropper = () => (window as unknown as { EyeDropper?: new () => Dropper }).EyeDropper
const never = () => () => undefined

export function ColourField({ label, note, wrong, must, className, value, onColour, own = [], disabled, readOnly }: FieldText & {
  className?: string
  /** "#rrggbb", or "" for none. */
  value: string
  onColour: (v: string) => void
  /** The museum's own colours, with their names. */
  own?: readonly { name: string; value: string }[]
  disabled?: boolean
  readOnly?: boolean
}) {
  const at = useRef<HTMLButtonElement>(null)
  const f = useFloat(at, { sheet: true, want: 420 })
  const [typed, setTyped] = useState<string | null>(null)
  // hue and fullness are kept while the colour is grey or black, where they cannot be read back from it
  const [kept, setKept] = useState<Hsv>({ h: 220, s: 0.5, v: 0.5 })
  const canDrop = useSyncExternalStore(never, () => !!dropper(), () => false)
  const good = readColour(value), read = typed === null ? good : readColour(typed)
  const now = good ? (toHex(kept) === good ? kept : toHsv(good)) : kept
  const called = typeof label === 'string' ? label : 'Colour'
  const put = (c: Hsv) => { setKept(c); setTyped(null); onColour(toHex(c)) }
  const pick = (hex: string) => { setKept(toHsv(hex)); setTyped(null); onColour(hex) }
  const draw = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    put({ h: now.h, s: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), v: 1 - Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) })
  }
  const key = (e: KeyboardEvent) => {
    const by = e.shiftKey ? 0.1 : 0.01, x = { ArrowRight: by, ArrowLeft: -by }[e.key] ?? 0, y = { ArrowUp: by, ArrowDown: -by }[e.key] ?? 0
    if (!x && !y) return
    e.preventDefault()
    put({ h: now.h, s: Math.min(1, Math.max(0, now.s + x)), v: Math.min(1, Math.max(0, now.v + y)) })
  }
  const bad = typed !== null && typed.trim() && !read ? 'This is no colour. For example: #1d3a8a.' : ''
  return (
    <Field {...{ label, note, must, className }} wrong={bad || wrong}>
      {(t) => (
        <span className="colourbox">
          <button ref={at} type="button" className="colourdot" disabled={disabled || readOnly} aria-label={`${called}: ${good ? sayColour(good) : 'no colour'}, choose`} aria-haspopup="dialog" aria-expanded={f.open} data-none={!good || undefined} style={{ background: good ?? undefined }} onClick={() => (f.open ? f.hide() : f.show())} />
          <input {...t} className="in num" type="text" dir="ltr" spellCheck={false} autoComplete="off" placeholder={disabled || readOnly ? undefined : '#rrggbb'} disabled={disabled} readOnly={readOnly} value={typed ?? value} onChange={(e) => {
            setTyped(e.target.value)
            const c = readColour(e.target.value)
            if (c || !e.target.value) onColour(c ?? '')
          }} onBlur={() => !bad && setTyped(null)} />
          <Floating f={f} head={label} role="dialog" aria-label={called} className="colourfloat" onKeyDown={trap}>
            {/* the field of shades never turns round: left is pale in every script */}
            <div dir="ltr" className="shades" role="slider" tabIndex={0} aria-label="Shade: left and right for fullness, up and down for brightness" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(now.s * 100)} aria-valuetext={`${sayColour(toHex(now))}, ${Math.round(now.s * 100)} % full, ${Math.round(now.v * 100)} % bright`} style={{ '--hue': `hsl(${now.h} 100% 50%)` } as CSSProperties} onKeyDown={key} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); draw(e) }} onPointerMove={(e) => e.buttons && draw(e)}>
              <i style={{ left: `${now.s * 100}%`, top: `${(1 - now.v) * 100}%`, background: toHex(now) }} />
            </div>
            <div dir="ltr">
              <Slider bare className="hue" label="Hue" min={0} max={359} value={Math.round(now.h)} say={(h) => sayColour(toHex({ h, s: 1, v: 1 }))} onValue={(h) => put(tint(now, h))} />
            </div>
            {own.length ? (
              <div className="colourdots" role="group" aria-label="The museum’s own colours">
                {own.map((c) => (
                  <button key={c.name + c.value} type="button" className="colourdot" aria-label={c.name} aria-pressed={readColour(c.value) === good} style={{ background: c.value }} onClick={() => pick(readColour(c.value) ?? c.value)} />
                ))}
              </div>
            ) : null}
            <div className="calfoot">
              {canDrop ? <Button quiet small icon="dropper" onClick={() => { const D = dropper(); if (D) void new D().open().then((x) => pick(readColour(x.sRGBHex) ?? x.sRGBHex), () => undefined) }}>From the screen</Button> : null}
              {!must && good ? <Button quiet small onClick={() => { onColour(''); setTyped(null); f.hide(); at.current?.focus() }}>No colour</Button> : null}
            </div>
          </Floating>
        </span>
      )}
    </Field>
  )
}
