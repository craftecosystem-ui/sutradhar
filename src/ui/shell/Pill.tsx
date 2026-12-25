'use client'
/** A choice in the row above a list: its name, what is chosen, and the way back to all. */
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { useFloat } from '../controls/float'
import { best, step } from '../lib/find'
import { Icon, type IconName } from '../controls/icons'

export interface PillChoice { value: string; label: string; more?: string; /** Stands above a line. */ last?: boolean }
export function Pill({ label, value, options, onPick, all, icon }: { label: string; value: string; options: readonly PillChoice[]; onPick: (v: string) => void; /** What stands there while nothing is chosen; '' is its value. */ all?: string; icon?: IconName }) {
  const id = useId()
  const from = useRef<HTMLButtonElement>(null)
  const f = useFloat(from, { width: 240, want: 420 })
  const [q, setQ] = useState('')
  const [on, setOn] = useState(0)
  const whole = all === undefined ? options : [{ value: '', label: all }, ...options]
  const list = q ? best(whole, q, (o) => o.label) : whole
  const now = options.find((o) => o.value === value)
  const find = whole.length > 9
  useEffect(() => {
    if (f.open) f.panel.current?.querySelector<HTMLElement>(find ? 'input' : '[role=listbox]')?.focus()
  }, [f.open, f.panel, find])
  useEffect(() => {
    if (f.open) f.panel.current?.querySelector(`[data-i="${on}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [f.open, f.panel, on])
  const show = () => {
    setQ('')
    setOn(Math.max(0, whole.findIndex((o) => o.value === value)))
    f.show()
  }
  const pick = (v: string) => {
    f.hide()
    from.current?.focus()
    onPick(v)
  }
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Tab') return f.hide()
    if (e.key === 'Enter' || (e.key === ' ' && !find)) {
      e.preventDefault()
      if (list[on]) pick(list[on].value)
    } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key) && !(find && (e.key === 'Home' || e.key === 'End'))) {
      e.preventDefault()
      setOn(step(on, e.key, list.length))
    } else if (!find && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      const i = list.findIndex((o, k) => (k > on || !list.slice(on + 1).some((x) => x.label.toLowerCase().startsWith(e.key.toLowerCase()))) && o.label.toLowerCase().startsWith(e.key.toLowerCase()))
      if (i >= 0) setOn(i)
    }
  }
  const box = { role: 'listbox', id, 'aria-label': label, 'aria-activedescendant': list[on] ? `${id}-${on}` : undefined } as const
  return (
    <span className={'pill' + (now && all !== undefined ? ' on' : '')}>
      <button ref={from} type="button" className="main" aria-haspopup="listbox" aria-expanded={f.open} onClick={() => (f.open ? f.hide() : show())} onKeyDown={(e) => { if (e.key === 'ArrowDown' && !f.open) { e.preventDefault(); show() } }}>
        {icon ? <Icon name={icon} size={18} /> : null}
        <span className="k">{label}</span>
        {now ? <span className="v">{now.label}</span> : null}
        {now && all !== undefined ? null : <Icon name="down" size={16} />}
      </button>
      {now && all !== undefined ? (
        <button type="button" className="x" aria-label={`${label}: ${all}`} onClick={() => onPick('')}>
          <Icon name="close" size={16} />
        </button>
      ) : null}
      {f.place
        ? createPortal(
            <div ref={f.panel} className="float pill-list" style={f.place.style} onKeyDown={key}>
              {find ? <input className="in" role="combobox" aria-expanded="true" aria-controls={id} aria-label={'Find: ' + label} aria-activedescendant={box['aria-activedescendant']} placeholder="Find" value={q} onChange={(e) => { setQ(e.target.value); setOn(0) }} /> : null}
              <div {...box} tabIndex={find ? undefined : 0} className="list">
                {list.map((o, i) => (
                  <div key={o.value} id={`${id}-${i}`} data-i={i} role="option" aria-selected={o.value === value} data-active={i === on} className={'menurow' + (o.last ? ' last' : '')} onMouseMove={() => i !== on && setOn(i)} onClick={() => pick(o.value)}>
                    <span className="grow wrap">
                      {o.label}
                      {o.more ? <span className="s"> {o.more}</span> : null}
                    </span>
                    {o.value === value ? <Icon name="tick" size={18} /> : null}
                  </div>
                ))}
                {list.length ? null : <div className="floatnote">Nothing has this name.</div>}
              </div>
            </div>,
            f.place.into,
          )
        : null}
    </span>
  )
}
