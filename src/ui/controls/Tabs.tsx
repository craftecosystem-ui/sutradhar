'use client'
/** Tabs with one stop for the Tab key; the arrows go from tab to tab and open them. The panel gets `panelId` and `tabId(value)`. */
import { useLayoutEffect, useRef } from 'react'
import { intoLine } from '../lib/intoLine'

export interface TabItem<T extends string> {
  value: T
  label: string
  count?: number
}
export const tabId = (panelId: string, value: string) => `${panelId}-${value}`
export function Tabs<T extends string>({ label, tabs, value, onPick, panelId }: { label: string; tabs: readonly TabItem<T>[]; value: T; onPick: (v: T) => void; panelId: string }) {
  const box = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => intoLine(box.current, box.current?.querySelector('[aria-selected=true]')), [value, tabs.length])
  return (
    <div
      ref={box}
      role="tablist"
      aria-label={label}
      className="tabs"
      onKeyDown={(e) => {
        const i = tabs.findIndex((t) => t.value === value)
        const rtl = getComputedStyle(e.currentTarget).direction === 'rtl'
        const to = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : e.key === 'ArrowRight' ? i + (rtl ? -1 : 1) : e.key === 'ArrowLeft' ? i + (rtl ? 1 : -1) : null
        if (to === null) return
        e.preventDefault()
        const next = (to + tabs.length) % tabs.length
        onPick(tabs[next].value)
        box.current?.querySelectorAll<HTMLElement>('[role=tab]')[next]?.focus()
      }}
    >
      {tabs.map((t) => (
        <button key={t.value} id={tabId(panelId, t.value)} type="button" role="tab" className="tab" aria-selected={t.value === value} aria-controls={t.value === value ? panelId : undefined} tabIndex={t.value === value ? 0 : -1} onClick={() => onPick(t.value)}>
          {t.label}
          {t.count === undefined ? null : <span className="n num"> {t.count}</span>}
        </button>
      ))}
    </div>
  )
}
