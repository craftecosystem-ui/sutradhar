'use client'
import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { step } from '../lib/find'
import { useFloat } from './float'

export interface MenuItem {
  label: string
  onPick: () => void
  danger?: boolean
  /** Why it cannot be done now; the row stays reachable, so that a keyboard hears the reason. */
  not?: string
}
export function Menu({ label, items, className = 'btn', children }: { label: string; items: readonly MenuItem[]; className?: string; children?: ReactNode }) {
  const id = useId()
  const from = useRef<HTMLButtonElement>(null)
  const f = useFloat(from, { atEnd: true, width: 220 })
  useEffect(() => {
    if (f.open) f.panel.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus()
  }, [f.open, f.panel])
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Tab') return f.hide()
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    const all = [...(f.panel.current?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? [])]
    all[step(all.indexOf(document.activeElement as HTMLElement), e.key, all.length)]?.focus()
  }
  return (
    <>
      <button
        ref={from}
        type="button"
        className={className}
        aria-haspopup="menu"
        aria-expanded={f.open}
        aria-controls={f.open ? id : undefined}
        onClick={() => (f.open ? f.hide() : f.show())}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowDown') return
          e.preventDefault()
          f.show()
        }}
      >
        {children ?? label}
      </button>
      {f.place
        ? createPortal(
            <div ref={f.panel} id={id} role="menu" aria-label={label} className="float" style={f.place.style} onKeyDown={key}>
              {items.map((m) => (
                <button
                  key={m.label}
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  className={'menurow' + (m.danger ? ' danger' : '')}
                  aria-disabled={m.not ? true : undefined}
                  onClick={() => {
                    if (m.not) return
                    f.hide()
                    from.current?.focus()
                    m.onPick()
                  }}
                >
                  <span>
                    {m.label}
                    {m.not ? (
                      <>
                        <br />
                        <span className="s">{m.not}</span>
                      </>
                    ) : null}
                  </span>
                </button>
              ))}
            </div>,
            f.place.into,
          )
        : null}
    </>
  )
}
