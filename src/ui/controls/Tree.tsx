'use client'
/** Things within things: floors, rooms, stands. One stop for the Tab key; the arrows walk, open and close, letters jump. ARIA pattern "tree view". */
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Icon } from './icons'
import { jump } from './Select'

export interface Branch { key: string; label: string; mark?: ReactNode; /** At the end of the line: "12". */ more?: ReactNode; in?: readonly Branch[] }
interface Seen { b: Branch; deep: number; up: string | null; place: number; of: number }
export function Tree({ label, branches, value, onPick, begin = [] }: { label: string; branches: readonly Branch[]; value: string | null; onPick: (key: string) => void; /** Open at first. */ begin?: readonly string[] }) {
  const box = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(begin))
  const [at, setAt] = useState<string | null>(value)
  const typed = useRef({ text: '', at: 0 })
  const seen: Seen[] = []
  const go = (l: readonly Branch[], deep: number, up: string | null) => l.forEach((b, i) => { seen.push({ b, deep, up, place: i + 1, of: l.length }); if (b.in && open.has(b.key)) go(b.in, deep + 1, b.key) })
  go(branches, 1, null)
  const here = seen.some((s) => s.b.key === at) ? at : (seen.find((s) => s.b.key === value)?.b.key ?? seen[0]?.b.key ?? null)
  const to = (key: string | undefined | null) => { if (!key) return; setAt(key); requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(`[data-key="${CSS.escape(key)}"]`)?.focus()) }
  const flip = (key: string, on: boolean) => setOpen((o) => { const n = new Set(o); if (on) n.add(key); else n.delete(key); return n })
  const key = (e: KeyboardEvent, i: number) => {
    const s = seen[i], rtl = getComputedStyle(e.currentTarget).direction === 'rtl', inward = rtl ? 'ArrowLeft' : 'ArrowRight', outward = rtl ? 'ArrowRight' : 'ArrowLeft', is = open.has(s.b.key)
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const stop = () => { e.preventDefault(); e.stopPropagation() }
    if (e.key === 'ArrowDown') { stop(); to(seen[i + 1]?.b.key) }
    else if (e.key === 'ArrowUp') { stop(); to(seen[i - 1]?.b.key) }
    else if (e.key === 'Home') { stop(); to(seen[0].b.key) }
    else if (e.key === 'End') { stop(); to(seen[seen.length - 1].b.key) }
    else if (e.key === inward && s.b.in) { stop(); if (is) to(s.b.in[0]?.key); else flip(s.b.key, true) }
    else if (e.key === outward) { stop(); if (s.b.in && is) flip(s.b.key, false); else to(s.up) }
    else if (e.key === 'Enter' || e.key === ' ') { stop(); onPick(s.b.key) }
    else if (e.key.length === 1) {
      stop()
      const t = Date.now() - typed.current.at < 700 ? typed.current.text + e.key : e.key
      typed.current = { text: t, at: Date.now() }
      to(seen[jump(seen.map((x) => x.b.label), t, i)]?.b.key)
    }
  }
  return (
    <ul ref={box} role="tree" aria-label={label} className="tree">
      {seen.map((s, i) => (
        <li key={s.b.key} role="treeitem" data-key={s.b.key} aria-level={s.deep} aria-posinset={s.place} aria-setsize={s.of} aria-expanded={s.b.in ? open.has(s.b.key) : undefined} aria-selected={s.b.key === value} aria-label={s.b.label} tabIndex={s.b.key === here ? 0 : -1} style={{ paddingInlineStart: `${(s.deep - 1) * 1.25 + 0.25}rem` }} onFocus={() => setAt(s.b.key)} onKeyDown={(e) => key(e, i)} onClick={() => { setAt(s.b.key); onPick(s.b.key) }}>
          <span className="twist" aria-hidden="true" onClick={(e) => { if (!s.b.in) return; e.stopPropagation(); flip(s.b.key, !open.has(s.b.key)) }}>{s.b.in ? <Icon name="next" size={16} /> : null}</span>
          {s.b.mark}
          <span className="grow cut">{s.b.label}</span>
          {s.b.more ? <span className="s num">{s.b.more}</span> : null}
        </li>
      ))}
    </ul>
  )
}
