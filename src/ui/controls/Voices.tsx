'use client'
/** One voice of several, each with a button to hear it first. Hearing one does not choose it. */
import { useId, type ReactNode } from 'react'
import { IconButton } from './Button'
import { Sound } from './Sound'

export interface Voice {
  value: string
  name: string
  /** "Warm, slow. Hindi and English." */
  more?: ReactNode
  /** An address to hear it; without one `onHear` makes it. */
  sample?: string | null
  /** It is being made. */
  busy?: boolean
}
export function Voices({ label, voices, value, onPick, onHear, disabled }: { label: string; voices: readonly Voice[]; value: string | null; onPick: (v: string) => void; onHear?: (v: string) => void; disabled?: boolean }) {
  const id = useId()
  return (
    <fieldset className="radios voicelist">
      <legend className="name">{label}</legend>
      {voices.map((v) => (
        <div key={v.value} className="voiceline">
          <label className="tick grow">
            <input type="radio" name={id} checked={v.value === value} disabled={disabled} onChange={() => onPick(v.value)} aria-labelledby={`${id}${v.value}`} aria-describedby={v.more ? `${id}${v.value}m` : undefined} />
            <span>
              <span id={`${id}${v.value}`}>{v.name}</span>
              {v.more ? <span id={`${id}${v.value}m`} className="s below">{v.more}</span> : null}
            </span>
          </label>
          {v.sample ? <Sound short src={v.sample} label={v.name} /> : onHear ? <IconButton icon="play" label={`Hear: ${v.name}`} aria-busy={v.busy || undefined} disabled={v.busy} onClick={() => onHear(v.value)} /> : null}
        </div>
      ))}
    </fieldset>
  )
}
