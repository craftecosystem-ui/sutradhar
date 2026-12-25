'use client'
/** A code of six figures: one real field under six boxes, so that pasting, the telephone's own filling in and readers work. */
import { useState, type CSSProperties } from 'react'
import { Field, type FieldText } from './Field'

export function CodeField({ label, note, wrong, must, className, value, onText, onFull, length = 6, name, disabled, autoFocus }: FieldText & { className?: string; value: string; onText: (v: string) => void; /** All figures are there. */ onFull?: (v: string) => void; length?: number; name?: string; disabled?: boolean; autoFocus?: boolean }) {
  const [here, setHere] = useState(false)
  return (
    <Field {...{ label, note, wrong, must, className }}>
      {(t) => (
        <span className="code6" style={{ '--n': length } as CSSProperties} data-wrong={!!wrong || undefined}>
          <input
            {...t}
            name={name}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern={`[0-9]{${length}}`}
            disabled={disabled}
            data-first={autoFocus || undefined}
            autoFocus={autoFocus}
            value={value}
            onFocus={(e) => { setHere(true); e.currentTarget.setSelectionRange(value.length, value.length) }}
            onBlur={() => setHere(false)}
            onSelect={(e) => e.currentTarget.selectionStart !== value.length && e.currentTarget.selectionStart === e.currentTarget.selectionEnd && e.currentTarget.setSelectionRange(value.length, value.length)}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, '').slice(0, length)
              onText(v)
              if (v.length === length && v !== value) onFull?.(v)
            }}
          />
          {Array.from({ length }, (_, i) => (
            <span key={i} aria-hidden="true" className="codebox" data-now={(here && i === Math.min(value.length, length - 1)) || undefined}>{value[i]}</span>
          ))}
        </span>
      )}
    </Field>
  )
}
