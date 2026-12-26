'use client'
/** A short word at the foot of the page, with "Undo" where there is one. It waits while the pointer or the keyboard is on it. */
import { createContext, use, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Icon } from './icons'
import { Tip } from './Tip'
import { costOf, spotFor, thingsOn } from '../lib/spot'

export interface Say {
  text: string
  bad?: boolean
  undo?: () => void
  /** What it is about: a newer word about the same takes the place of the older one, whose “Undo” would no longer hold. */
  about?: string
}
const Ctx = createContext<(s: Say | string) => void>(() => undefined)
export const useToast = () => use(Ctx)

function One({ say, onGone }: { say: Say; onGone: () => void }) {
  const [held, setHeld] = useState(false)
  const [small, setSmall] = useState(false)
  useEffect(() => {
    if (held || say.bad) return
    // what can be undone can be undone for a minute; after eight seconds only the button is left of it
    const t = setTimeout(onGone, say.undo ? 60_000 : 6000)
    const s = say.undo ? setTimeout(() => setSmall(true), 8000) : undefined
    return () => {
      clearTimeout(t)
      clearTimeout(s)
    }
  }, [held, say, onGone])
  const undo = (
    <button
      type="button"
      onClick={() => {
        say.undo?.()
        onGone()
      }}
    >
      Undo
    </button>
  )
  // once small it stays small: growing under the pointer would push the button away from it. The tip says what it was.
  return (
    <div className={'toast' + (say.bad ? ' bad' : '') + (small ? ' small' : '')} onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <span className={small ? 'hide' : undefined}>{say.text}</span>
      {say.undo ? <Tip text={small ? say.text : ''}>{undo}</Tip> : null}
      <button type="button" className="shut" aria-label="Close" onClick={onGone}>
        <Icon name="close" size={18} />
      </button>
    </div>
  )
}
let n = 0
export function Toasts({ children }: { children: ReactNode }) {
  const [all, setAll] = useState<(Say & { id: number })[]>([])
  const say = useCallback((s: Say | string) => setAll((a) => [...a.filter((x) => typeof s === 'string' || !s.about || x.about !== s.about).slice(-2), { ...(typeof s === 'string' ? { text: s } : s), id: ++n }]), [])
  const gone = useMemo(() => new Map(all.map((s) => [s.id, () => setAll((a) => a.filter((x) => x.id !== s.id))])), [all])
  const box = useRef<HTMLDivElement>(null)
  // where no button lies; looked at again when the page has moved, and left alone while it is free
  useLayoutEffect(() => {
    const el = box.current
    if (!el || !all.length) return
    let t: ReturnType<typeof setTimeout> | undefined
    const put = (first: boolean) => {
      const b = el.getBoundingClientRect(), things = thingsOn(document, el), size = { w: b.width, h: b.height }
      if (!first && (el.contains(document.activeElement) || el.matches(':hover') || costOf({ x: b.x, y: b.y, ...size }, things) === 0)) return
      const at = spotFor(size, { w: document.documentElement.clientWidth, h: window.innerHeight }, things)
      el.style.left = at.x + 'px'
      el.style.top = at.y + 'px'
    }
    const later = () => { clearTimeout(t); t = setTimeout(() => put(false), 160) }
    put(true)
    // what the same press opened or closed is there a moment later
    later()
    const see = new MutationObserver((l) => { if (l.some((x) => !el.contains(x.target))) later() })
    see.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open', 'class', 'hidden'] })
    window.addEventListener('scroll', later, true)
    window.addEventListener('resize', later)
    return () => {
      clearTimeout(t)
      see.disconnect()
      window.removeEventListener('scroll', later, true)
      window.removeEventListener('resize', later)
    }
  }, [all])
  return (
    <Ctx value={say}>
      {children}
      <div ref={box} className="toasts" role="status" aria-live="polite">
        {all.map((s) => (
          <One key={s.id} say={s} onGone={gone.get(s.id) as () => void} />
        ))}
      </div>
    </Ctx>
  )
}
