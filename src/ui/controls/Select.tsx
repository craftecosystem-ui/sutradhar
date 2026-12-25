'use client'
/**
 * One of a list. The focus stays on the button (or in the search field), the arrows walk through the list, letters jump to a
 * name, Home, End and Page keys work, Tab takes the one that is marked and goes on: the ARIA pattern "select-only combobox".
 */
import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent, type ReactNode } from 'react'
import { best } from '../lib/find'
import { Floating, useFloat } from './float'
import { Icon } from './icons'

export interface Choice<T extends string = string> {
  value: T
  label: string
  off?: boolean
  /** A second line. */
  more?: string
  /** Choices with the same word here stand together under it; they must follow one another. */
  group?: string
  /** Before the name: a picture, a flag, a colour. */
  mark?: ReactNode
}
interface Common<T extends string> {
  options: readonly Choice<T>[]
  value: T | ''
  onPick: (v: T) => void
  /** Words for "nothing chosen"; left out: it must be something. */
  empty?: string
}
const SEARCH_FROM = 9

/** Which one a typed word means: the next that begins with it, from the present one on; the same letter again goes on. */
export function jump(labels: readonly string[], typed: string, now: number): number {
  const same = [...typed].every((c) => c === typed[0]), w = (same ? typed[0] : typed).toLowerCase()
  const from = same ? now + 1 : Math.max(0, now)
  for (let i = 0; i < labels.length; i++) {
    const k = (from + i) % labels.length
    if (labels[k].toLowerCase().startsWith(w)) return k
  }
  return -1
}

function usePicker<T extends string>({ options, value, onPick, empty }: Common<T>, o: { label?: string; search?: boolean; width?: number }) {
  const id = useId()
  const from = useRef<HTMLButtonElement>(null)
  const find = useRef<HTMLInputElement>(null)
  const typed = useRef({ text: '', at: 0 })
  const spaced = useRef(false)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(-1)
  const f = useFloat(from, { sheet: true, width: o.width ?? 0, want: 380 })
  const all: Choice<T>[] = [...(empty !== undefined ? [{ value: '' as T, label: empty }] : []), ...options]
  const rows = q ? best(options, q, (x) => `${x.label} ${x.more ?? ''}`, 200) : all
  const { open, panel } = f
  useEffect(() => {
    if (open && o.search) find.current?.focus()
  }, [open, o.search])
  useEffect(() => {
    if (open && active >= 0) panel.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [open, active, panel])
  const show = (at = rows.findIndex((x) => x.value === value)) => {
    setQ('')
    setActive(Math.max(0, at))
    f.show()
  }
  const close = () => {
    f.hide()
    setQ('')
  }
  const take = (c: Choice<T> | undefined) => {
    if (!c || c.off) return false
    if (c.value !== value) onPick(c.value)
    close()
    return true
  }
  const walk = (to: number, by: 1 | -1) => {
    let i = Math.max(0, Math.min(rows.length - 1, to))
    while (rows[i]?.off) i += by
    if (rows[i]) setActive(i)
  }
  const key = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) return
    spaced.current = e.key === ' ' && open
    const inSearch = e.target === find.current
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        e.stopPropagation()
        show()
      } else if (e.key.length === 1 && e.key !== ' ') {
        e.preventDefault()
        // a letter here is meant for the list, not for the short cuts of the page
        e.stopPropagation()
        typed.current = { text: e.key, at: Date.now() }
        show(jump(rows.map((x) => x.label), e.key, rows.findIndex((x) => x.value === value)))
      }
      return
    }
    const go: Record<string, [number, 1 | -1]> = { ArrowDown: [active + 1, 1], ArrowUp: [active - 1, -1], PageDown: [active + 10, -1], PageUp: [active - 10, 1], ...(inSearch ? {} : { Home: [0, 1], End: [rows.length - 1, -1] }) }
    e.stopPropagation()
    if (e.altKey && e.key === 'ArrowUp') {
      e.preventDefault()
      take(rows[active])
      from.current?.focus()
    } else if (go[e.key]) {
      e.preventDefault()
      walk(...go[e.key])
    } else if (e.key === 'Enter' || (e.key === ' ' && !inSearch)) {
      e.preventDefault()
      if (take(rows[active])) from.current?.focus()
    } else if (e.key === 'Tab') {
      if (inSearch) from.current?.focus()
      if (!take(rows[active])) close()
    } else if (!inSearch && e.key.length === 1) {
      e.preventDefault()
      const t = Date.now() - typed.current.at < 700 ? typed.current.text + e.key : e.key
      typed.current = { text: t, at: Date.now() }
      const i = jump(rows.map((x) => x.label), t, active)
      if (i >= 0) setActive(i)
    }
  }
  const pointer = { 'aria-controls': open ? id + 'l' : undefined, 'aria-activedescendant': open && rows[active] ? `${id}-${active}` : undefined }
  const list = (
    <Floating f={f} head={o.label} className="picker" onKeyDown={key}>
      {o.search ? (
        <div className="findrow">
          <Icon name="search" size={18} />
          <input ref={find} type="text" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-label={`Find in ${o.label ?? 'the list'}`} {...pointer} placeholder="Find" autoComplete="off" spellCheck={false} value={q} onChange={(e) => { setQ(e.target.value); setActive(0) }} />
        </div>
      ) : null}
      <div role="listbox" id={id + 'l'} aria-label={o.label ?? 'Choices'} className="scrolls">
        {rows.map((c, i) => (
          <div key={c.value} style={{ display: 'contents' }} role="presentation">
            {!q && c.group && c.group !== rows[i - 1]?.group ? <div className="menuhead" role="presentation">{c.group}</div> : null}
            <div role="option" id={`${id}-${i}`} data-i={i} data-active={i === active} aria-selected={c.value === value} aria-disabled={c.off || undefined} className="menurow" onPointerMove={() => !c.off && active !== i && setActive(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => { if (take(c)) from.current?.focus() }}>
              {c.mark}
              <span className="grow wrap" dir="auto">
                {c.label}
                {c.more ? <span className="s"> {c.more}</span> : null}
              </span>
              <span className="tickplace">{c.value === value ? <Icon name="tick" size={18} /> : null}</span>
            </div>
          </div>
        ))}
        {!rows.length ? <div className="floatnote" role="status">Nothing is called that</div> : null}
      </div>
    </Floating>
  )
  /** Firefox presses a button when the space bar comes up again: the choice was already made when it went down. */
  const up = (e: KeyboardEvent) => {
    if (e.key === ' ' && spaced.current) e.preventDefault()
    spaced.current = false
  }
  return { id, from, open, show, close, key, up, list, pointer }
}

export type SelectProps<T extends string = string> = Common<T> & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'onSelect' | 'title' | 'type' | 'children'> & {
  /** For a form: the value goes with it, and `required` stops it. */
  name?: string
  required?: boolean
  /** From nine choices on it has a field to search in; say no, or yes for fewer. */
  search?: boolean
  /** The name of the list, when `aria-label` is not there. */
  said?: string
}
/** Without a label of its own: in a table, in a bar. With one: SelectField. */
export function Select<T extends string>({ options, value, onPick, empty, name, required, search, said, className, disabled, ...rest }: SelectProps<T>) {
  const label = said ?? rest['aria-label']
  const p = usePicker({ options, value, onPick, empty }, { label, search: search ?? options.length >= SEARCH_FROM })
  const now = options.find((o) => o.value === value)
  return (
    <span className="selectbox">
      <button {...rest} {...p.pointer} ref={p.from} type="button" role="combobox" aria-haspopup="listbox" aria-expanded={p.open} aria-required={required || undefined} disabled={disabled} className={'in select' + (className ? ' ' + className : '')} onKeyDown={p.key} onKeyUp={p.up} onClick={() => (p.open ? p.close() : p.show())}>
        {now?.mark}
        <span dir="auto" className={'grow cut' + (value === '' ? ' mute' : '')}>{now?.label ?? (value === '' ? (empty ?? 'Choose') : `${value} (not in the list)`)}</span>
        <Icon name="down" size={18} />
      </button>
      {name || required ? (
        // the form's own copy: filled in by the browser, sent with the form, and missed when it is empty
        <span className="hide" aria-hidden="true">
          <select name={name} required={required} disabled={disabled} tabIndex={-1} value={value} onFocus={() => p.from.current?.focus()} onChange={(e) => onPick(e.target.value as T)}>
            <option value="" />
            {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </span>
      ) : null}
      {p.list}
    </span>
  )
}
/** The small select of a row of filters: "Room: Gallery A", with a cross that takes it away again. */
export function Pill<T extends string>({ label, options, value, onPick, empty = 'All', search }: { label: string; search?: boolean } & Common<T>) {
  const p = usePicker({ options, value, onPick, empty }, { label, search: search ?? options.length >= SEARCH_FROM, width: 200 })
  const now = options.find((o) => o.value === value)
  return (
    <span className="pill" data-on={!!now || undefined}>
      <button {...(p.open ? p.pointer : {})} ref={p.from} type="button" role="combobox" aria-haspopup="listbox" aria-expanded={p.open} aria-label={`${label}: ${now?.label ?? empty}`} className="pillmain" onKeyDown={p.key} onKeyUp={p.up} onClick={() => (p.open ? p.close() : p.show())}>
        <span className="pillname">{label}</span>
        {now ? <span className="cut">{now.label}</span> : null}
        {now ? null : <Icon name="down" size={16} />}
      </button>
      {now ? (
        <button type="button" className="pillx" aria-label={`Without ${label}`} onClick={() => { onPick('' as T); p.from.current?.focus() }}>
          <Icon name="close" size={14} />
        </button>
      ) : null}
      {p.list}
    </span>
  )
}
