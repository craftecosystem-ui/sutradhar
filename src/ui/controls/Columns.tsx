'use client'
/** Which columns a table shows, and in which order: ticked, and drawn by the grip or moved with the arrow keys on it. */
import { useRef, useState } from 'react'
import { Button } from './Button'
import { moved } from './cells'
import { Popover } from './float'
import { Icon } from './icons'

export interface ColumnChoice { key: string; label: string; /** Never left out. */ always?: boolean }
export function Columns({ all, shown, onShown, usual }: { all: readonly ColumnChoice[]; /** The keys, in order. */ shown: readonly string[]; onShown: (keys: string[]) => void; /** What "As at first" goes back to. */ usual?: readonly string[] }) {
  return (
    <Popover label="Columns" atEnd width={280} button={(p) => <Button {...p} icon="columns">Columns</Button>}>
      <OrderList {...{ all, shown, onShown }} />
      {usual ? <div className="calfoot"><Button quiet small disabled={usual.join() === shown.join()} onClick={() => onShown([...usual])}>As at first</Button></div> : null}
    </Popover>
  )
}
export function OrderList({ all, shown, onShown }: { all: readonly ColumnChoice[]; shown: readonly string[]; onShown: (keys: string[]) => void }) {
  const box = useRef<HTMLUListElement>(null)
  const [drawn, setDrawn] = useState<{ key: string; to: number } | null>(null)
  const [said, setSaid] = useState('')
  const by = new Map(all.map((c) => [c.key, c]))
  const on = shown.flatMap((k) => by.get(k) ?? []), rest = all.filter((c) => !shown.includes(c.key))
  const line = drawn ? moved(on, on.findIndex((c) => c.key === drawn.key), drawn.to) : on
  const put = (key: string, to: number) => {
    const from = on.findIndex((c) => c.key === key)
    if (to < 0 || to >= on.length || to === from) return
    onShown(moved(on, from, to).map((c) => c.key))
    setSaid(`${by.get(key)?.label}: ${to + 1} of ${on.length}`)
    requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(`[data-grip="${CSS.escape(key)}"]`)?.focus())
  }
  const tick = (c: ColumnChoice, is: boolean) => (
    <label className="tick grow">
      <input type="checkbox" checked={is} disabled={c.always} onChange={() => onShown(is ? shown.filter((k) => k !== c.key) : [...shown, c.key])} />
      <span>{c.label}</span>
    </label>
  )
  return (
    <>
      <ul ref={box} className="orderlist scrolls">
        {line.map((c, i) => (
          <li key={c.key} data-line data-drawn={drawn?.key === c.key || undefined}>
            <button type="button" className="grip" data-grip={c.key} aria-label={`${c.label}, place ${i + 1} of ${on.length}: move with the arrow keys`} onKeyDown={(e) => {
              if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
              e.preventDefault()
              put(c.key, i + (e.key === 'ArrowUp' ? -1 : 1))
            }} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setDrawn({ key: c.key, to: i }) }} onPointerMove={(e) => {
              if (!drawn) return
              const lines = [...(box.current?.querySelectorAll('[data-line]') ?? [])], n = lines.findIndex((l) => e.clientY < l.getBoundingClientRect().bottom)
              const to = n < 0 ? lines.length - 1 : n
              if (to !== drawn.to) setDrawn({ ...drawn, to })
            }} onPointerUp={() => { if (drawn) put(drawn.key, drawn.to); setDrawn(null) }} onPointerCancel={() => setDrawn(null)}>
              <Icon name="grip" size={18} />
            </button>
            {tick(c, true)}
          </li>
        ))}
        {rest.map((c) => (
          <li key={c.key}>
            <span className="grip" />
            {tick(c, false)}
          </li>
        ))}
      </ul>
      <span role="status" className="hide">{said}</span>
    </>
  )
}
