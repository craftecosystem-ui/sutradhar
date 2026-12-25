'use client'
/** A short word beside what the pointer or the keyboard is on. Never the only place where something is said. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

let lately = 0
export function Tip({ text, keys, children, side = 'top' }: { text: ReactNode; /** The keys that do the same. */ keys?: string; children: ReactNode; side?: 'top' | 'bottom' | 'end' }) {
  const from = useRef<HTMLSpanElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [into, setInto] = useState<HTMLElement | null>(null)
  const show = (after: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      const b = from.current?.firstElementChild
      // its own list is open: the word would lie over it
      if (text && b?.isConnected && b.getAttribute('aria-expanded') !== 'true') setInto(b.closest<HTMLElement>('dialog[open]') ?? document.body)
    }, after)
  }
  const hide = useCallback((after = 0) => {
    clearTimeout(timer.current)
    const go = () => {
      setInto((was) => {
        if (was) lately = Date.now()
        return null
      })
    }
    if (after) timer.current = setTimeout(go, after)
    else go()
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (!into) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && hide()
    const gone = () => hide()
    window.addEventListener('keydown', key, true)
    window.addEventListener('scroll', gone, true)
    return () => {
      window.removeEventListener('keydown', key, true)
      window.removeEventListener('scroll', gone, true)
    }
  }, [into, hide])
  useLayoutEffect(() => {
    const el = box.current, b = from.current?.firstElementChild?.getBoundingClientRect()
    if (!into || !el || !b) return
    const w = el.offsetWidth, h = el.offsetHeight, vw = document.documentElement.clientWidth, rtl = getComputedStyle(from.current as HTMLElement).direction === 'rtl'
    let x = b.left + (b.width - w) / 2, y = side === 'bottom' ? b.bottom + 7 : b.top - h - 7
    if (side === 'end') { y = b.top + (b.height - h) / 2; x = rtl ? b.left - w - 9 : b.right + 9 }
    if (y < 6) y = b.bottom + 7
    if (y + h > window.innerHeight - 6) y = b.top - h - 7
    el.style.left = Math.max(6, Math.min(x, vw - w - 6)) + 'px'
    el.style.top = y + 'px'
  }, [into, side, text])
  return (
    <span
      ref={from}
      style={{ display: 'contents' }}
      onPointerEnter={(e) => e.pointerType !== 'touch' && show(Date.now() - lately < 400 ? 0 : 450)}
      onPointerLeave={() => hide(80)}
      onPointerDown={() => hide()}
      onFocus={(e) => e.target.matches(':focus-visible') && show(0)}
      onBlur={() => hide()}
    >
      {children}
      {into
        ? createPortal(
            // the button already has this name: a reader of the screen would hear it twice
            <div ref={box} className="tip" aria-hidden="true" onPointerEnter={() => clearTimeout(timer.current)} onPointerLeave={() => hide(80)}>
              {text}
              {keys ? <Keys of={keys} /> : null}
            </div>,
            into,
          )
        : null}
    </span>
  )
}
/** "Ctrl K" as keys. */
export const Keys = ({ of }: { of: string }) => (
  <span className="keys">
    {of.split(' ').map((k, i) => (
      <kbd key={i}>{k}</kbd>
    ))}
  </span>
)
