'use client'
/** The box that narrows the list below it. It stands first in a line of filters (`.filters`). */
import { Icon } from '../controls/icons'

export function Seek({ label, hint, value, onText }: { label: string; hint: string; value: string; onText: (v: string) => void }) {
  return (
    <div className="find">
      <Icon name="search" size={18} />
      <input className="in" type="search" aria-label={label} placeholder={hint} value={value} onChange={(e) => onText(e.target.value)} />
    </div>
  )
}
