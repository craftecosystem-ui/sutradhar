'use client'
/** A password: it can be shown, it can be pasted, and how strong it is comes from the one rule that the server has too. */
import { useId, useState, type InputHTMLAttributes } from 'react'
import { Field, type FieldText } from './Field'
import { IconButton } from './Button'

export interface Strength {
  level: 0 | 1 | 2 | 3
  words: string
}
export function PasswordField({ label, note, wrong, must, className, onText, strength, minLength = 12, maxLength = 200, ...rest }: FieldText & { className?: string; onText?: (v: string) => void; strength?: Strength; autoComplete: 'current-password' | 'new-password' } & Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className' | 'type' | 'autoComplete' | 'title'>) {
  const [seen, setSeen] = useState(false)
  const id = useId()
  const fresh = rest.autoComplete === 'new-password'
  return (
    <Field {...{ label, note, wrong, must, className }}>
      {(t) => (
        <>
          <span className="inbox">
            <input {...rest} {...t} aria-describedby={[t['aria-describedby'], strength ? id : ''].filter(Boolean).join(' ') || undefined} type={seen ? 'text' : 'password'} minLength={fresh ? minLength : undefined} maxLength={maxLength} spellCheck={false} autoCapitalize="none" className="in" onChange={(e) => onText?.(e.target.value)} />
            <IconButton icon={seen ? 'hidden' : 'eye'} label={seen ? 'Hide the password' : 'Show the password'} small disabled={rest.disabled} onClick={() => setSeen(!seen)} />
          </span>
          {strength ? (
            <div className="strength" data-level={strength.level}>
              <span className="bars" aria-hidden="true"><i /><i /><i /></span>
              <span id={id} role="status">{strength.words}</span>
            </div>
          ) : null}
        </>
      )}
    </Field>
  )
}
