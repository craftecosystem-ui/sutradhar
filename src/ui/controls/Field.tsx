'use client'
/** A label tied to its control, the note under it, and what is wrong. The control gets its id and descriptions as arguments. */
import { useEffect, useId, useLayoutEffect, useRef, type CSSProperties, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react'
import { Icon } from './icons'
import { Select, type Choice, type SelectProps } from './Select'

export interface Tied {
  id: string
  'aria-describedby': string | undefined
  'aria-invalid': true | undefined
  required: boolean | undefined
}
export interface FieldText {
  label: ReactNode
  note?: ReactNode
  wrong?: ReactNode
  must?: boolean
}
export function Field({ label, note, wrong, must, children, className }: FieldText & { children: (t: Tied) => ReactNode; className?: string }) {
  const id = useId()
  return (
    <div className={'field' + (className ? ' ' + className : '')}>
      <label className="name" htmlFor={id}>
        {label}
        {must ? <span className="must"> (must be filled)</span> : null}
      </label>
      {children({ id, 'aria-describedby': [note ? id + 'n' : '', wrong ? id + 'w' : ''].filter(Boolean).join(' ') || undefined, 'aria-invalid': wrong ? true : undefined, required: must || undefined })}
      {note ? (
        <div className="note" id={id + 'n'}>
          {note}
        </div>
      ) : null}
      <div role="alert" className={wrong ? 'wrong' : 'hide'} id={id + 'w'}>
        {wrong ? <Icon name="warn" size={16} /> : null}
        <span>{wrong}</span>
      </div>
    </div>
  )
}

type Own = FieldText & { className?: string }
/** `grows`: one line of text that is seen whole, over as many lines as it needs. Enter does what it does in every short field, and a new line becomes a space. */
export function TextField({ label, note, wrong, must, className, onText, grows, ...rest }: Own & { onText?: (v: string) => void; grows?: boolean } & Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'>) {
  return (
    <Field {...{ label, note, wrong, must, className }}>
      {(t) => grows ? <Growing {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)} {...t} rows={1} className="in oneline" onChange={(e) => onText?.(e.target.value.replace(/\s*[\r\n]+\s*/g, ' '))} onKeyDown={(e) => {
        if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
        e.preventDefault()
        if (!rest.readOnly) e.currentTarget.form?.requestSubmit()
      }} /> : <input type="text" {...rest} {...t} className="in" onChange={(e) => onText?.(e.target.value)} />}
    </Field>
  )
}
function grow(e: HTMLTextAreaElement) {
  if (CSS.supports('field-sizing', 'content') || !e.offsetWidth) return
  // measuring makes it small for a moment: whatever is scrolled stays where it was
  const was: [Element, number][] = []
  for (let p: Element | null = e; p; p = p.parentElement) if (p.scrollTop) was.push([p, p.scrollTop])
  e.style.height = 'auto'
  e.style.height = `${e.scrollHeight + 2}px`
  for (const [p, top] of was) p.scrollTop = top
}
/** It grows with its text; a browser that cannot do that by itself is helped, also when the field appears later or becomes narrower. */
function Growing(p: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const box = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => { if (box.current) grow(box.current) }, [p.value])
  useEffect(() => {
    const e = box.current
    if (!e || CSS.supports('field-sizing', 'content')) return
    let w = 0
    const see = new ResizeObserver(() => { if (e.offsetWidth !== w) { w = e.offsetWidth; grow(e) } })
    see.observe(e)
    return () => see.disconnect()
  }, [])
  return <textarea {...p} ref={box} />
}
export function LongField({ label, note, wrong, must, className, onText, code, rows = 4, ...rest }: Own & { onText?: (v: string) => void; code?: boolean } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'className'>) {
  return (
    <Field {...{ label, note, wrong, must, className }}>
      {(t) => <Growing {...rest} {...t} rows={rows} style={{ '--rows': rows } as CSSProperties} className={'in words' + (code ? ' code' : '')} spellCheck={code ? false : undefined} onChange={(e) => onText?.(e.target.value)} />}
    </Field>
  )
}
export type { Choice } from './Select'
/** One of a list, with a label. From nine choices on the list has a field to search in. */
export function SelectField<T extends string>({ label, note, wrong, must, className, ...rest }: Own & Omit<SelectProps<T>, 'id' | 'className' | 'required' | 'said'>) {
  return (
    <Field {...{ label, note, wrong, must, className }}>
      {(t) => <Select {...rest} {...t} said={typeof label === 'string' ? label : undefined} />}
    </Field>
  )
}
/** A box; `some`: a part of what it stands for. `swing`: a switch, for what holds at once. */
export function Tick({ label, bare, checked, some, swing, onFlip, disabled, note }: { label: ReactNode; /** In a table: the name is only read. */ bare?: boolean; checked: boolean; some?: boolean; swing?: boolean; onFlip: (v: boolean) => void; disabled?: boolean; note?: ReactNode }) {
  const id = useId()
  return (
    <div>
      <label className="tick">
        <input type="checkbox" role={swing ? 'switch' : undefined} ref={(b) => { if (b) b.indeterminate = !!some && !checked }} checked={checked} disabled={disabled} aria-describedby={note ? id : undefined} onChange={(e) => onFlip(e.target.checked)} />
        <span className={bare ? 'hide' : undefined}>{label}</span>
      </label>
      {note ? (
        <div id={id} className="mute small" style={{ paddingInlineStart: swing ? 44 : 28, marginTop: -4 }}>
          {note}
        </div>
      ) : null}
    </div>
  )
}
/** A few choices side by side; one is taken. */
export function Segments<T extends string>({ label, options, value, onPick }: { label: string; options: readonly Choice<T>[]; value: T; onPick: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="seg">
      {options.map((o) => (
        <button key={o.value} type="button" className="btn" aria-pressed={o.value === value} disabled={o.off} onClick={() => onPick(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
