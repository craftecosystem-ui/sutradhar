'use client'
/**
 * Type to find, pick one: works, stands, makers, languages. ARIA 1.2 combobox. `options` are searched here; `load` asks the
 * server as you type, and a late answer to an earlier word is thrown away.
 */
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { best, step } from '../lib/find'
import { useLate } from '../lib/useGet'
import { Field, type FieldText } from './Field'
import { useFloat } from './float'

export interface Entry {
  value: string
  label: string
  /** A second line: the room, the kind. */
  more?: string
}
const MOST = 80

export function Combobox({ label, note, wrong, must, value, said, options, load, onPick, none, disabled, className }: FieldText & {
  value: string
  /** What the value is called, when it is not among `options` yet. */
  said?: string
  options?: readonly Entry[]
  load?: (q: string, signal: AbortSignal) => Promise<Entry[]>
  onPick: (value: string, e: Entry | null) => void
  /** Words for "nothing chosen"; left out: it must be something. */
  none?: string
  disabled?: boolean
  className?: string
}) {
  const box = useRef<HTMLInputElement>(null)
  const [typed, setTyped] = useState<string | null>(null)
  const [active, setActive] = useState(-1)
  const [far, setFar] = useState<{ q: string; list: Entry[]; wrong?: string } | null>(null)
  const f = useFloat(box)
  const q = useLate(typed ?? '', 200)
  useEffect(() => {
    if (!load || !f.open) return
    const c = new AbortController()
    load(q, c.signal).then(
      (list) => !c.signal.aborted && setFar({ q, list }),
      (e: unknown) => !c.signal.aborted && setFar({ q, list: [], wrong: e instanceof Error ? e.message : 'The list could not be read.' }),
    )
    return () => c.abort()
  }, [load, q, f.open])

  const found = load ? (far?.list ?? []) : best(options ?? [], typed ?? '', (o) => `${o.label} ${o.more ?? ''} ${o.value}`, MOST)
  const rows: Entry[] = none !== undefined && !typed ? [{ value: '', label: none }, ...found] : found
  const waits = !!load && (far === null || far.q !== (typed ?? ''))
  const now = options?.find((o) => o.value === value) ?? far?.list.find((o) => o.value === value)
  const text = typed ?? (value ? (now?.label ?? said ?? value) : (none ?? ''))
  const close = () => {
    f.hide()
    setTyped(null)
    setActive(-1)
  }
  const pick = (e: Entry) => {
    onPick(e.value, e.value ? e : null)
    close()
  }
  useEffect(() => {
    if (active >= 0) f.panel.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active, f.panel])
  const key = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!f.open) f.show()
      setActive(step(active, e.key, rows.length))
    } else if (e.key === 'Enter' && f.open) {
      e.preventDefault()
      const r = rows[active] ?? (typed && !waits ? rows[0] : undefined)
      if (r) pick(r)
    } else if (e.key === 'Tab') close()
  }
  return (
    <Field {...{ label, note, wrong, must, className }}>
      {(t) => (
        <>
          <input
            {...t}
            ref={box}
            className="in"
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={f.open}
            aria-controls={f.open ? t.id + 'l' : undefined}
            aria-activedescendant={f.open && rows[active] ? `${t.id}-${active}` : undefined}
            autoComplete="off"
            spellCheck={false}
            disabled={disabled}
            value={text}
            onFocus={(e) => e.currentTarget.select()}
            onClick={() => !f.open && f.show()}
            onKeyDown={key}
            onChange={(e) => {
              setTyped(e.target.value)
              setActive(e.target.value ? 0 : -1)
              if (!f.open) f.show()
            }}
            onBlur={(e) => !f.panel.current?.contains(e.relatedTarget) && close()}
          />
          {f.place
            ? createPortal(
                <div ref={f.panel} className="float" style={f.place.style}>
                  <div role="listbox" id={t.id + 'l'} aria-label={typeof label === 'string' ? label : 'Choices'}>
                    {rows.map((o, i) => (
                      <div key={o.value} role="option" id={`${t.id}-${i}`} data-i={i} className="menurow" aria-selected={o.value === value} data-active={i === active} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(o)}>
                        <span className="grow wrap">
                          {o.label}
                          {o.more ? (
                            <>
                              <br />
                              <span className="s">{o.more}</span>
                            </>
                          ) : null}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="floatnote" role="status">
                    {far?.wrong ?? (waits ? 'Searching' : !found.length ? 'Nothing found' : found.length >= MOST ? 'Type more to find others' : `${found.length} found`)}
                  </div>
                </div>,
                f.place.into,
              )
            : null}
        </>
      )}
    </Field>
  )
}
