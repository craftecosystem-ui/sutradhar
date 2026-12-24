'use client'
/**
 * A list or menu that floats beside its button. It is drawn at the end of the page (or of the dialog it belongs to), so
 * that no scrolling box cuts it off; it turns upward when there is more room above. Escape closes only the topmost.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'

export interface Place {
  into: HTMLElement
  style: CSSProperties
}
export function measure(from: HTMLElement, want: number, atEnd: boolean, width: number): Place {
  const r = from.getBoundingClientRect()
  const vw = document.documentElement.clientWidth
  const vh = window.innerHeight
  const below = vh - r.bottom - 14
  const above = r.top - 14
  const up = below < Math.min(want, 240) && above > below
  const w = Math.min(Math.max(r.width, width), vw - 16)
  const left = Math.max(8, Math.min(atEnd ? r.right - w : r.left, vw - 8 - w))
  return {
    into: from.closest<HTMLElement>('dialog[open]') ?? document.body,
    style: { left, width: w, maxHeight: Math.max(120, Math.min(want, up ? above : below)), ...(up ? { bottom: vh - r.top + 6 } : { top: r.bottom + 6 }) },
  }
}
export function useFloat(from: RefObject<HTMLElement | null>, o: { want?: number; atEnd?: boolean; width?: number } = {}) {
  const [place, setPlace] = useState<Place | null>(null)
  const panel = useRef<HTMLDivElement | null>(null)
  const { want = 340, atEnd = false, width = 0 } = o
  const show = useCallback(() => {
    if (from.current) setPlace(measure(from.current, want, atEnd, width))
  }, [from, want, atEnd, width])
  const hide = useCallback(() => setPlace(null), [])
  const open = place !== null
  useEffect(() => {
    if (!open) return
    const inside = (t: EventTarget | null) => t instanceof Node && (from.current?.contains(t) || panel.current?.contains(t))
    const down = (e: PointerEvent) => !inside(e.target) && hide()
    const move = () => show()
    const scroll = (e: Event) => !inside(e.target) && show()
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopPropagation()
      hide()
      from.current?.focus()
    }
    window.addEventListener('pointerdown', down, true)
    window.addEventListener('scroll', scroll, true)
    window.addEventListener('resize', move)
    window.addEventListener('keydown', key, true)
    return () => {
      window.removeEventListener('pointerdown', down, true)
      window.removeEventListener('scroll', scroll, true)
      window.removeEventListener('resize', move)
      window.removeEventListener('keydown', key, true)
    }
  }, [open, hide, show, from])
  return { open, place, show, hide, panel }
}
