'use client'
/**
 * A page beside the page: at the end of the window, without closing off what stands beside it. On a telephone a sheet from
 * below. Only the frame: what stands in it, and which record is open, is the screen's matter.
 */
import { useEffect, useId, useRef, useSyncExternalStore, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { IconButton } from './Button'

const QUERY = '(max-width: 480px)'
const watch = (f: () => void) => {
  const m = window.matchMedia(QUERY)
  m.addEventListener('change', f)
  return () => m.removeEventListener('change', f)
}
export const useNarrow = () => useSyncExternalStore(watch, () => window.matchMedia(QUERY).matches, () => false)
const WRITES = 'input, textarea, select, [contenteditable], [role=combobox], [role=tab], [role=slider], [role=grid], [role=menu], [role=listbox]'

export interface SidePanelProps {
  title: ReactNode
  children: ReactNode
  onClose: () => void
  /** The next or the one before; the arrow keys and two buttons call it. */
  onStep?: (by: 1 | -1) => void
  /** Icon buttons in its head. */
  acts?: ReactNode
  foot?: ReactNode
  /** Where it is drawn; left out: over the page, at the end of the window. */
  into?: HTMLElement | null
}
export function SidePanel({ title, children, onClose, onStep, acts, foot, into }: SidePanelProps) {
  const phone = useNarrow()
  const id = useId()
  const box = useRef<HTMLElement>(null)
  const back = useRef<HTMLElement | null>(null)
  const live = useRef(onClose)
  useEffect(() => {
    live.current = onClose
    // the line it was opened from, also after going on to the next
    const row = document.querySelector<HTMLElement>('[data-open="true"] .go')
    if (row) back.current = row
  })
  useEffect(() => {
    const now = document.activeElement
    if (!back.current && now instanceof HTMLElement && now !== document.body) back.current = now
    const at = box.current
    if (at instanceof HTMLDialogElement && !at.open) {
      at.showModal()
      at.querySelector<HTMLElement>('h2')?.focus()
    }
    return () => {
      const here = document.activeElement
      if (at instanceof HTMLDialogElement) at.close()
      if (here && here !== document.body && !at?.contains(here)) return
      // the page may still be drawing the list without the panel
      requestAnimationFrame(() => back.current?.isConnected && back.current.focus())
    }
  }, [phone])
  useEffect(() => {
    if (phone) return
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open], .float')) return
      e.preventDefault()
      live.current()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [phone])
  const key = (e: KeyboardEvent) => {
    const by = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    if (!by || !onStep || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.target as HTMLElement).closest(WRITES)) return
    e.preventDefault()
    onStep(by)
  }
  const inside = (
    <>
      <header className="panelhead">
        <h2 id={id} className="grow cut" tabIndex={-1}>{title}</h2>
        {acts}
        {onStep ? (
          <>
            <IconButton icon="up" label="The one before" small side="bottom" onClick={() => onStep(-1)} />
            <IconButton icon="down" label="The next one" small side="bottom" onClick={() => onStep(1)} />
          </>
        ) : null}
        <IconButton icon="close" label="Close" keys="Esc" small side="bottom" onClick={onClose} />
      </header>
      <div className="panelbody">{children}</div>
      {foot ? <footer className="panelfoot">{foot}</footer> : null}
    </>
  )
  if (phone)
    return (
      <dialog ref={(d) => { box.current = d }} className="dialog sheet" aria-labelledby={id} onKeyDown={key} onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => e.target === e.currentTarget && onClose()}>
        {inside}
      </dialog>
    )
  const panel = (
    <aside ref={(d) => { box.current = d }} className={'sidepanel' + (into ? ' placed' : '')} aria-labelledby={id} onKeyDown={key}>
      {inside}
    </aside>
  )
  return into ? createPortal(panel, into) : panel
}
