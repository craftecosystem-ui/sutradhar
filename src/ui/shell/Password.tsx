'use client'
/** A password: it can be seen, pasted, and filled in by the browser or a password manager. For a new one, how good it is, by its length. */
import { useState, type ReactNode } from 'react'
import { strengthOf } from '../../shared/password'
import { Field } from '../controls/Field'

export function Password({ label, value, onText, fresh, about, wrong, note, name }: { label: string; value: string; onText: (v: string) => void; /** A new one is chosen. */ fresh?: boolean; about?: readonly string[]; wrong?: ReactNode; note?: ReactNode; name?: string }) {
  const [seen, setSeen] = useState(false)
  const s = fresh ? strengthOf(value, about) : null
  return (
    <Field label={label} wrong={wrong} note={s ? <span role="status">{s.words}</span> : note}>
      {(t) => (
        <>
          <span className="pass">
            <input {...t} name={name ?? (fresh ? 'new-password' : 'password')} className="in" type={seen ? 'text' : 'password'} autoComplete={fresh ? 'new-password' : 'current-password'} autoCapitalize="none" autoCorrect="off" spellCheck={false} value={value} onChange={(e) => onText(e.target.value)} />
            <button type="button" className="btn small" aria-pressed={seen} aria-label={`Show: ${label}`} onClick={() => setSeen(!seen)}>
              {seen ? 'Hide' : 'Show'}
            </button>
          </span>
          {s ? <span className="door-strength" data-level={s.level} aria-hidden="true"><i /><i /><i /></span> : null}
        </>
      )}
    </Field>
  )
}
