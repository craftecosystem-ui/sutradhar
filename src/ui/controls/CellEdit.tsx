'use client'
/** What stands in a cell while it is written in. Enter goes down, Tab to the side, Escape leaves it as it was. */
import { useEffect, useId, useRef, useState } from 'react'
import { best, step } from '../lib/find'
import { Floating, useFloat } from './float'
import { Icon } from './icons'

export type Leave = 'down' | 'up' | 'next' | 'back' | 'stay'
export function CellEdit({ label, start, was, choices, number, onDone, onDrop }: { label: string; start: string; /** What the cell holds; another start is a first letter just typed. */ was: string; choices?: readonly string[]; number?: boolean; /** What is wrong with it: then the words stay here, with the reason under them. */ onDone: (text: string, go: Leave) => string | null; onDrop: () => void }) {
  const box = useRef<HTMLInputElement>(null), over = useRef(false)
  const [text, setText] = useState(start)
  const [all, setAll] = useState(start === was)
  const [active, setActive] = useState(-1)
  const f = useFloat(box, { want: 280 })
  const { show, hide } = f
  const [wrong, setWrong] = useState('')
  const id = useId()
  const found = choices ? (all ? [...choices] : best(choices, text, (x) => x, 60)) : []
  useEffect(() => {
    const b = box.current
    b?.focus({ preventScroll: true })
    // one of a list is chosen anew, words are written on
    b?.setSelectionRange(choices && start === was ? 0 : b.value.length, b.value.length)
    if (choices) show()
    // only when it appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const done = (t: string, go: Leave) => {
    if (over.current) return
    over.current = true
    const why = onDone(t, go)
    if (why === null) return
    over.current = false
    setText(t)
    setWrong(why)
    hide()
  }
  const settled = () => (choices ? (found[active] ?? (all ? text : (choices.find((c) => c.toLowerCase() === text.trim().toLowerCase()) ?? (text.trim() ? (found[0] ?? text) : '')))) : text)
  return (
    <>
      <input ref={box} className={'celledit' + (number ? ' num' : '')} type="text" inputMode={number ? 'decimal' : undefined} aria-label={label} role={choices ? 'combobox' : undefined} aria-expanded={choices ? f.open : undefined} aria-autocomplete={choices ? 'list' : undefined} aria-controls={f.open ? 'cellchoices' : undefined} aria-activedescendant={f.open && found[active] !== undefined ? `cellchoice${active}` : undefined} aria-invalid={wrong ? true : undefined} aria-describedby={wrong ? id : undefined} autoComplete="off" value={text} onChange={(e) => { setText(e.target.value); setWrong(''); setAll(false); setActive(-1); if (choices && !f.open) show() }} onKeyDown={(e) => {
        e.stopPropagation()
        if (e.nativeEvent.isComposing) return
        if (e.key === 'Escape') { e.preventDefault(); over.current = true; onDrop() }
        else if (e.key === 'Enter') { e.preventDefault(); done(settled(), e.shiftKey ? 'up' : 'down') }
        else if (e.key === 'Tab') { e.preventDefault(); done(settled(), e.shiftKey ? 'back' : 'next') }
        else if (choices && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); setActive(step(active, e.key, found.length)) }
      }} onBlur={() => done(settled(), 'stay')} />
      <span id={id} role="alert" className={wrong ? 'cellwrong' : 'hide'}>{wrong}</span>
      <Floating f={f} hidden={!found.length}>
        <div role="listbox" id="cellchoices" aria-label={label} className="scrolls">
          {found.map((o, i) => (
            <div key={o} id={`cellchoice${i}`} role="option" aria-selected={o === was} data-active={i === active} className="menurow" onMouseDown={(e) => e.preventDefault()} onClick={() => done(o, 'stay')}>
              <span className="grow wrap" dir="auto">{o || 'Not chosen'}</span>
              <span className="tickplace">{o === was ? <Icon name="tick" size={18} /> : null}</span>
            </div>
          ))}
        </div>
      </Floating>
    </>
  )
}
