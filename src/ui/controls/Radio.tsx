'use client'
/** One of a few, all in sight: as lines, or as cards with a picture and a few words. The browser's own round buttons, so the arrows work. */
import { useId, type ReactNode } from 'react'

export interface RadioChoice<T extends string> {
  value: T
  label: ReactNode
  more?: ReactNode
  /** A card's picture or icon. */
  mark?: ReactNode
  off?: boolean
}
export function RadioField<T extends string>({ label, choices, value, onPick, cards, disabled, note }: { label: ReactNode; choices: readonly RadioChoice<T>[]; value: T | ''; onPick: (v: T) => void; cards?: boolean; disabled?: boolean; note?: ReactNode }) {
  const id = useId()
  return (
    <fieldset className="radios" aria-describedby={note ? id + 'n' : undefined}>
      <legend className="name">{label}</legend>
      <div className={cards ? 'pickcards' : 'stack tight'}>
        {choices.map((c) => (
          <label key={c.value} className={cards ? 'pickcard' : 'tick'}>
            <input type="radio" name={id} value={c.value} checked={c.value === value} disabled={disabled || c.off} aria-describedby={c.more ? `${id}${c.value}` : undefined} aria-labelledby={`${id}${c.value}l`} onChange={() => onPick(c.value)} />
            {c.mark ? <span className="cardmark" aria-hidden="true">{c.mark}</span> : null}
            <span>
              <span id={`${id}${c.value}l`} className={cards ? 'bold' : undefined}>{c.label}</span>
              {c.more ? <span id={`${id}${c.value}`} className="s below">{c.more}</span> : null}
            </span>
          </label>
        ))}
      </div>
      {note ? <div id={id + 'n'} className="note">{note}</div> : null}
    </fieldset>
  )
}
