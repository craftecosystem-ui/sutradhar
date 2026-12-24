'use client'
import { useCallback, useEffect, useRef, useState } from 'react'

/** A part of the page that fills the window for a while. Nothing in it is made anew, so a museum in a frame goes on. Escape ends it; what lies under it rests meanwhile. */
export function useLarge<E extends HTMLElement>() {
  const ref = useRef<E>(null)
  const [large, setLarge] = useState(false)
  const small = useCallback(() => setLarge(false), [])
  useEffect(() => {
    if (!large || !ref.current) return
    const rest: Element[] = []
    for (let e: Element = ref.current; e.parentElement && e !== document.body; e = e.parentElement) for (const o of e.parentElement.children) if (o !== e && !o.hasAttribute('inert') && !o.matches('.toasts, script, style')) { o.setAttribute('inert', ''); rest.push(o) }
    const over = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    // a list or dialog that is open takes Escape first
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('dialog[open], .float')) setLarge(false) }
    window.addEventListener('keydown', key)
    return () => {
      rest.forEach((o) => o.removeAttribute('inert'))
      document.documentElement.style.overflow = over
      window.removeEventListener('keydown', key)
    }
  }, [large])
  return { ref, large, setLarge, small }
}
