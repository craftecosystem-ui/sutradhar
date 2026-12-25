'use client'
/** Several short words. Enter or a comma adds what is typed; Backspace in the empty field goes to the last one, and once more takes it away. */
import { useRef, useState, type KeyboardEvent } from 'react'
import { best, step } from '../lib/find'
import { Field, type FieldText } from './Field'
import { Floating, useFloat } from './float'
import { Icon } from './icons'

export function TagsField({ label, note, wrong, must, className, value, onTags, known = [], only, most = 50, disabled, readOnly, placeholder }: FieldText & {
  className?: string
  value: readonly string[]
  onTags: (v: string[]) => void
  /** Words used elsewhere, offered as you type. */
  known?: readonly string[]
  /** Nothing but the known ones. */
  only?: boolean
  most?: number
  disabled?: boolean
  readOnly?: boolean
  placeholder?: string
}) {
  const box = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null)
  const [typed, setTyped] = useState('')
  const [active, setActive] = useState(-1)
  const [said, setSaid] = useState('')
  const f = useFloat(box, { want: 280 })
  const still = !!disabled || !!readOnly, full = value.length >= most
  const has = (w: string) => value.some((x) => x.toLowerCase() === w.toLowerCase())
  const found = best(known.filter((k) => !has(k)), typed, (x) => x, 40)
  const add = (words: string[]) => {
    const next: string[] = []
    for (const raw of words) {
      const w = raw.trim().replace(/\s+/g, ' '), k = known.find((x) => x.toLowerCase() === w.toLowerCase())
      if (!w || (only && !k) || has(w) || next.some((x) => x.toLowerCase() === w.toLowerCase())) continue
      next.push(k ?? w)
    }
    const all = [...value, ...next].slice(0, most)
    if (next.length) { onTags(all); setSaid(`${next.join(', ')} added`) }
    setTyped('')
    setActive(-1)
  }
  const drop = (i: number) => {
    onTags(value.filter((_, k) => k !== i))
    setSaid(`${value[i]} taken away`)
    input.current?.focus()
  }
  const chip = (i: number) => box.current?.querySelectorAll<HTMLElement>('.tag button')[i]?.focus()
  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return
    if ((e.key === 'Enter' || e.key === ',') && (typed.trim() || active >= 0)) {
      e.preventDefault()
      add([found[active] ?? typed])
    } else if (e.key === 'Backspace' && !typed && value.length) {
      e.preventDefault()
      chip(value.length - 1)
    } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && found.length) {
      e.preventDefault()
      if (!f.open) f.show()
      setActive(step(active, e.key, found.length))
    }
  }
  return (
    <Field {...{ label, note, wrong, must, className }}>
      {(t) => (
        <div ref={box} className="in tags" data-off={still || undefined} aria-disabled={still || undefined} onMouseDown={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); input.current?.focus() } }}>
          {value.map((w, i) => (
            <span key={w} className="tag">
              <span className="wrap" dir="auto">{w}</span>
              {still ? null : (
                <button type="button" tabIndex={-1} aria-label={`Take away ${w}`} onClick={() => drop(i)} onKeyDown={(e) => {
                  const rtl = getComputedStyle(e.currentTarget).direction === 'rtl'
                  if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); drop(i) }
                  else if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) chip(Math.max(0, i - 1))
                  else if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) { if (i + 1 < value.length) chip(i + 1); else input.current?.focus() }
                }}>
                  <Icon name="close" size={14} />
                </button>
              )}
            </span>
          ))}
          {still ? null : (
            <input {...t} ref={input} required={t.required && !value.length} type="text" role="combobox" aria-autocomplete="list" aria-expanded={f.open && !!found.length} aria-controls={f.open && found.length ? t.id + 'l' : undefined} aria-activedescendant={f.open && found[active] ? `${t.id}-${active}` : undefined} autoComplete="off" disabled={full} placeholder={value.length ? undefined : placeholder} value={typed} onChange={(e) => {
              const v = e.target.value
              if (/[,\n]/.test(v)) return add(v.split(/[,\n]/))
              setTyped(v)
              setActive(-1)
              if (known.length && !f.open) f.show()
            }} onClick={() => known.length && !f.open && f.show()} onKeyDown={key} onBlur={(e) => { if (box.current?.contains(e.relatedTarget)) return; if (typed.trim()) add([typed]); f.hide() }} />
          )}
          <span role="status" className="hide">{said}</span>
          <Floating f={f} hidden={!found.length}>
            <div role="listbox" id={t.id + 'l'} aria-label={typeof label === 'string' ? label : 'Known words'} className="scrolls">
              {found.map((o, i) => (
                <div key={o} role="option" id={`${t.id}-${i}`} aria-selected={false} data-active={i === active} className="menurow" onMouseDown={(e) => e.preventDefault()} onClick={() => { add([o]); input.current?.focus() }}>
                  <span className="grow wrap" dir="auto">{o}</span>
                </div>
              ))}
            </div>
          </Floating>
        </div>
      )}
    </Field>
  )
}
