'use client'
/**
 * What floats beside its button: a list, a menu, a small page. It is drawn at the end of the page (or of the dialog it belongs
 * to), so that no scrolling box cuts it off; it turns upward when there is more room above, and it goes when its button has
 * scrolled out of sight. On a telephone it can come up from below as a sheet. Escape and a press outside close only the topmost.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode, type Ref, type RefObject, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'

export interface Place {
  into: HTMLElement
  style: CSSProperties
  sheet: boolean
}
export interface FloatOptions {
  /** The most height it takes. */
  want?: number
  /** Its end lies under the end of the button. */
  atEnd?: boolean
  /** The least width; never narrower than the button. */
  width?: number
  /** From below on a telephone. */
  sheet?: boolean
}
interface Box { left: number; right: number; top: number; bottom: number; width: number }
const EDGE = 8, GAP = 6
/** The arithmetic of it, tested without a browser. */
export function placeIn(r: Box, view: { w: number; h: number }, o: { want: number; atEnd: boolean; width: number; rtl: boolean }): CSSProperties {
  const below = view.h - r.bottom - GAP - EDGE, above = r.top - GAP - EDGE
  const up = below < Math.min(o.want, 240) && above > below
  const least = Math.min(Math.max(r.width, o.width), view.w - 2 * EDGE)
  let right = o.atEnd !== o.rtl
  const room = (atRight: boolean) => (atRight ? r.right : view.w - r.left) - EDGE
  if (room(right) < least && room(!right) > room(right)) right = !right
  const from = Math.max(EDGE, Math.min(right ? view.w - r.right : r.left, view.w - EDGE - least))
  return { [right ? 'right' : 'left']: from, minWidth: least, maxWidth: view.w - EDGE - from, maxHeight: Math.max(120, Math.min(o.want, up ? above : below)), ...(up ? { bottom: view.h - r.top + GAP } : { top: r.bottom + GAP }) }
}
export const narrow = () => window.matchMedia('(max-width: 480px)').matches
/** Its button is still to be seen, in the window and in every box that scrolls around it. */
function inSight(from: HTMLElement): boolean {
  const r = from.getBoundingClientRect()
  if (r.bottom < 0 || r.top > window.innerHeight) return false
  for (let p = from.parentElement; p && p !== document.body; p = p.parentElement) {
    if (!/auto|scroll|hidden/.test(getComputedStyle(p).overflow)) continue
    const b = p.getBoundingClientRect()
    if (r.bottom < b.top || r.top > b.bottom || r.right < b.left || r.left > b.right) return false
  }
  return true
}
const layers: { panel: RefObject<HTMLElement | null> }[] = []

export function useFloat(from: RefObject<HTMLElement | null>, o: FloatOptions = {}) {
  const [place, setPlace] = useState<Place | null>(null)
  const panel = useRef<HTMLDivElement | null>(null)
  const { want = 340, atEnd = false, width = 0, sheet = false } = o
  const show = useCallback(() => {
    const b = from.current
    if (!b) return
    const into = b.closest<HTMLElement>('dialog[open]') ?? document.body
    if (sheet && narrow()) return setPlace({ into, sheet: true, style: {} })
    setPlace({ into, sheet: false, style: placeIn(b.getBoundingClientRect(), { w: document.documentElement.clientWidth, h: window.innerHeight }, { want, atEnd, width, rtl: getComputedStyle(b).direction === 'rtl' }) })
  }, [from, want, atEnd, width, sheet])
  const hide = useCallback(() => setPlace(null), [])
  const open = place !== null
  useEffect(() => {
    if (!open) return
    const me = { panel }
    layers.push(me)
    let frame = 0
    // what was opened from inside this one belongs to it
    const inside = (t: EventTarget | null) => t instanceof Node && (from.current?.contains(t) || layers.slice(layers.indexOf(me)).some((l) => l.panel.current?.contains(t)))
    const down = (e: PointerEvent) => !inside(e.target) && !(e.target as Element).closest?.('.scrim') && hide()
    const move = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0
        if (from.current && inSight(from.current)) show()
        else hide()
      })
    }
    const scroll = (e: Event) => !(e.target instanceof Node && panel.current?.contains(e.target)) && move()
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || layers.at(-1) !== me) return
      e.preventDefault()
      e.stopImmediatePropagation()
      hide()
      from.current?.focus()
    }
    window.addEventListener('pointerdown', down, true)
    window.addEventListener('scroll', scroll, true)
    window.addEventListener('resize', move)
    window.addEventListener('keydown', key, true)
    return () => {
      cancelAnimationFrame(frame)
      layers.splice(layers.indexOf(me), 1)
      window.removeEventListener('pointerdown', down, true)
      window.removeEventListener('scroll', scroll, true)
      window.removeEventListener('resize', move)
      window.removeEventListener('keydown', key, true)
    }
  }, [open, hide, show, from])
  return { open, place, show, hide, panel }
}
export type Float = ReturnType<typeof useFloat>

/** The ground everything floating stands on. */
export function Floating({ f, head, children, className, ...rest }: { f: Float; /** Said above it when it is a sheet. */ head?: ReactNode; children: ReactNode; className?: string; ref?: Ref<HTMLDivElement> } & HTMLAttributes<HTMLDivElement>) {
  if (!f.place) return null
  const { sheet, style, into } = f.place
  return createPortal(
    <>
      {sheet ? <div className="scrim" onClick={f.hide} /> : null}
      <div {...rest} ref={f.panel} className={'float' + (sheet ? ' sheet' : '') + (className ? ' ' + className : '')} style={style}>
        {sheet && head ? <div className="sheethead" aria-hidden="true">{head}</div> : null}
        {children}
      </div>
    </>,
    into,
  )
}
/** A small page beside a button: `button` gets what it needs to open it. */
export function Popover({ label, button, children, atEnd, width = 260, want = 480 }: { label: string; button: (p: { ref: RefObject<HTMLButtonElement | null>; onClick: () => void; 'aria-expanded': boolean; 'aria-haspopup': 'dialog' }) => ReactNode; children: ReactNode | ((close: () => void) => ReactNode); atEnd?: boolean; width?: number; want?: number }) {
  const from = useRef<HTMLButtonElement>(null)
  const f = useFloat(from, { atEnd, width, want, sheet: true })
  const { open, panel, hide } = f
  useEffect(() => {
    if (open) (panel.current?.querySelector<HTMLElement>('[data-first], input, button, [tabindex="0"], a[href]') ?? panel.current)?.focus()
  }, [open, panel])
  const close = () => {
    hide()
    from.current?.focus()
  }
  return (
    <>
      {button({ ref: from, onClick: () => (open ? hide() : f.show()), 'aria-expanded': open, 'aria-haspopup': 'dialog' })}
      <Floating f={f} head={label} role="dialog" aria-label={label} tabIndex={-1} className="page-small" onKeyDown={(e) => {
        if (e.key !== 'Tab') return
        const all = [...e.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input:not(:disabled), select, textarea, [tabindex="0"]')].filter((x) => x.tabIndex >= 0 && x.getClientRects().length)
        const end = e.shiftKey ? all[0] : all.at(-1)
        // Tab goes round inside it: it stands at the end of the page, far from its button
        if (document.activeElement !== end && document.activeElement !== e.currentTarget) return
        e.preventDefault()
        ;(e.shiftKey ? all.at(-1) : all[0])?.focus()
      }}>
        {typeof children === 'function' ? children(close) : children}
      </Floating>
    </>
  )
}
/** Tab goes round inside what floats: it stands at the end of the page, far from its field. */
export function trap(e: KeyboardEvent<HTMLElement>) {
  if (e.key !== 'Tab') return
  const all = [...e.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), [role=slider]')].filter((x) => x.tabIndex >= 0)
  const last = e.shiftKey ? all[0] : all.at(-1)
  if (document.activeElement !== last) return
  e.preventDefault()
  ;(e.shiftKey ? all.at(-1) : all[0])?.focus()
}
