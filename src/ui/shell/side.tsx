'use client'
/** A panel beside the page: at the right where there is room, over the page where there is not, a sheet on a phone. What it shows is the page's own. */
import { createContext, use, useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

const Place = createContext<HTMLElement | null>(null)
export const SideProvider = Place.Provider
export function Side({ label, onClose, onStep, children }: { label: string; onClose: () => void; onStep?: (by: 1 | -1) => void; children: ReactNode }) {
  const place = use(Place)
  const live = useRef({ onClose, onStep })
  useEffect(() => {
    live.current = { onClose, onStep }
  })
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open], .float')) return
      const t = e.target as HTMLElement
      if (e.key === 'Escape') {
        if (t.closest?.('.agent')) return
        e.preventDefault()
        live.current.onClose()
      } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && live.current.onStep && t.closest?.('.side-panel') && !t.matches('input, textarea, select, [role=combobox], [role=slider]')) {
        e.preventDefault()
        live.current.onStep(e.key === 'ArrowDown' ? 1 : -1)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  return place ? createPortal(<><div className="side-back" onClick={onClose} aria-hidden="true" /><aside className="side-panel" aria-label={label} tabIndex={-1}>{children}</aside></>, place) : null
}
