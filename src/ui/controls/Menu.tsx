'use client'
/** What else can be done here. Arrows, Home, End and letters go through it; Escape and the choice bring the focus back. */
import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { step } from '../lib/find'
import { Floating, useFloat } from './float'
import { Icon, type IconName } from './icons'
import { jump } from './Select'
import { Keys, Tip } from './Tip'

export interface MenuItem {
  label: string
  onPick: () => void
  danger?: boolean
  /** Why it cannot be done now; the row stays reachable, so that a keyboard hears the reason. */
  not?: string
  icon?: IconName
  /** The keys that do the same: "Ctrl D". */
  keys?: string
  /** One that is on or off, or one of several: with a tick. */
  on?: boolean
  /** A line above it. */
  apart?: boolean
}
export function Menu({ label, items, className, icon, small, children, atEnd = true }: { label: string; items: readonly MenuItem[]; className?: string; /** Only a drawing; the label is its name. */ icon?: IconName; small?: boolean; children?: ReactNode; atEnd?: boolean }) {
  const id = useId()
  const from = useRef<HTMLButtonElement>(null)
  const last = useRef(false)
  const typed = useRef({ text: '', at: 0 })
  const f = useFloat(from, { atEnd, width: 200, want: 480, sheet: true })
  const rows = () => [...(f.panel.current?.querySelectorAll<HTMLElement>('[role^=menuitem]') ?? [])]
  const { open, panel } = f
  useEffect(() => {
    if (!open) return
    const all = panel.current?.querySelectorAll<HTMLElement>('[role^=menuitem]')
    all?.[last.current ? all.length - 1 : 0]?.focus()
    last.current = false
  }, [open, panel])
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Tab') {
      from.current?.focus()
      return f.hide()
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const all = rows(), now = all.indexOf(document.activeElement as HTMLElement)
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      e.preventDefault()
      all[step(now, e.key, all.length)]?.focus()
    } else if (e.key.length === 1 && e.key !== ' ') {
      e.preventDefault()
      e.stopPropagation()
      const t = Date.now() - typed.current.at < 700 ? typed.current.text + e.key : e.key
      typed.current = { text: t, at: Date.now() }
      all[jump(items.map((m) => m.label), t, now)]?.focus()
    }
  }
  const button = (
    <button
      ref={from}
      type="button"
      className={className ?? (icon ? 'ib' + (small ? ' small' : '') : 'btn' + (small ? ' small' : ''))}
      aria-label={icon ? label : undefined}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={open ? id : undefined}
      onClick={() => (open ? f.hide() : f.show())}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
        e.preventDefault()
        e.stopPropagation()
        last.current = e.key === 'ArrowUp'
        f.show()
      }}
    >
      {icon ? <Icon name={icon} size={small ? 18 : 20} /> : (children ?? label)}
    </button>
  )
  const marks = items.some((m) => m.icon || m.on !== undefined)
  return (
    <>
      {icon ? <Tip text={label}>{button}</Tip> : button}
      <Floating f={f} head={label} id={id} role="menu" aria-label={label} onKeyDown={key}>
        {items.map((m) => (
          <div key={m.label} style={{ display: 'contents' }} role="presentation">
            {m.apart ? <div role="separator" className="menuline" /> : null}
            <button
              type="button"
              role={m.on === undefined ? 'menuitem' : 'menuitemcheckbox'}
              aria-checked={m.on}
              tabIndex={-1}
              className={'menurow' + (m.danger ? ' danger' : '')}
              aria-disabled={m.not ? true : undefined}
              onPointerMove={(e) => document.activeElement !== e.currentTarget && e.pointerType !== 'touch' && e.currentTarget.focus({ preventScroll: true })}
              onClick={() => {
                if (m.not) return
                f.hide()
                from.current?.focus()
                m.onPick()
              }}
            >
              {marks ? <span className="markplace">{m.on ? <Icon name="tick" size={18} /> : m.icon ? <Icon name={m.icon} size={18} /> : null}</span> : null}
              <span className="grow">
                {m.label}
                {m.not ? <span className="s below">{m.not}</span> : null}
              </span>
              {m.keys ? <Keys of={m.keys} /> : null}
            </button>
          </div>
        ))}
      </Floating>
    </>
  )
}
