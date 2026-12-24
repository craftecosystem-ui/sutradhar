'use client'
/** A label tied to its control, the note under it, and what is wrong. The control gets its id and descriptions as arguments. */
import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'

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
        {wrong}
      </div>
    </div>
  )
}

type Own = FieldText & { className?: string }
export function TextField({ label, note, wrong, must, className, onText, ...rest }: Own & { onText?: (v: string) => void } & Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'>) {
  return (
    <Field {...{ label, note, wrong, must, className }}>
      {(t) => <input type="text" {...rest} {...t} className="in" onChange={(e) => onText?.(e.target.value)} />}
    </Field>
  )
}
export function LongField({ label, note, wrong, must, className, onText, code, ...rest }: Own & { onText?: (v: string) => void; code?: boolean } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'className'>) {
  return (
    <Field {...{ label, note, wrong, must, className }}>
      {(t) => <textarea rows={4} {...rest} {...t} className={'in words' + (code ? ' code' : '')} spellCheck={code ? false : undefined} onChange={(e) => onText?.(e.target.value)} />}
    </Field>
  )
}
export interface Choice<T extends string = string> {
  value: T
  label: string
  off?: boolean
}
/** Few choices: the browser's own list, which every phone, reader and keyboard knows. Many: Combobox. */
export function SelectField<T extends string>({ label, note, wrong, must, className, options, value, onPick, empty, ...rest }: Own & { options: readonly Choice<T>[]; value: T | ''; onPick: (v: T) => void; empty?: string } & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'className' | 'value'>) {
  const known = value === '' || options.some((o) => o.value === value)
  return (
    <Field {...{ label, note, wrong, must, className }}>
      {(t) => (
        <select {...rest} {...t} className="in" value={value} onChange={(e) => onPick(e.target.value as T)}>
          {empty !== undefined || value === '' ? <option value="">{empty ?? 'Choose'}</option> : null}
          {known ? null : <option value={value}>{value} (not in the list)</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value} disabled={o.off}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}
export function Tick({ label, checked, onFlip, disabled, note }: { label: ReactNode; checked: boolean; onFlip: (v: boolean) => void; disabled?: boolean; note?: ReactNode }) {
  const id = useId()
  return (
    <div>
      <label className="tick">
        <input type="checkbox" checked={checked} disabled={disabled} aria-describedby={note ? id : undefined} onChange={(e) => onFlip(e.target.checked)} />
        <span>{label}</span>
      </label>
      {note ? (
        <div id={id} className="mute small" style={{ paddingInlineStart: 28, marginTop: -4 }}>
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
