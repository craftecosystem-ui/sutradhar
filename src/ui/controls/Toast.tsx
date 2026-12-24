'use client'
/** A short word at the foot of the page, with "Undo" where there is one. It waits while the pointer or the keyboard is on it. */
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'

export interface Say {
  text: string
  bad?: boolean
  undo?: () => void
}
const Ctx = createContext<(s: Say | string) => void>(() => undefined)
export const useToast = () => use(Ctx)

function One({ say, onGone }: { say: Say; onGone: () => void }) {
  const [held, setHeld] = useState(false)
  useEffect(() => {
    if (held || say.bad) return
    const t = setTimeout(onGone, say.undo ? 12_000 : 6000)
    return () => clearTimeout(t)
  }, [held, say, onGone])
  return (
    <div className={'toast' + (say.bad ? ' bad' : '')} onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <span>{say.text}</span>
      {say.undo ? (
        <button
          type="button"
          onClick={() => {
            say.undo?.()
            onGone()
          }}
        >
          Undo
        </button>
      ) : null}
      <button type="button" onClick={onGone}>
        Close
      </button>
    </div>
  )
}
let n = 0
export function Toasts({ children }: { children: ReactNode }) {
  const [all, setAll] = useState<(Say & { id: number })[]>([])
  const say = useCallback((s: Say | string) => setAll((a) => [...a.slice(-2), { ...(typeof s === 'string' ? { text: s } : s), id: ++n }]), [])
  const gone = useMemo(() => new Map(all.map((s) => [s.id, () => setAll((a) => a.filter((x) => x.id !== s.id))])), [all])
  return (
    <Ctx value={say}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {all.map((s) => (
          <One key={s.id} say={s} onGone={gone.get(s.id) as () => void} />
        ))}
      </div>
    </Ctx>
  )
}
