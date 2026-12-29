'use client'
/** The same record was saved elsewhere, by somebody else or by the same person in another window: yours beside theirs, field by field, and one choice for all of it. */
import { useState } from 'react'
import { Dialog } from './Dialog'

export interface Clash {
  label: string
  mine: string
  theirs: string
  lang?: string
  dir?: 'ltr' | 'rtl'
}
export function Conflict({ title, who, mine, clashes, onKeep, onClose }: { title: string; who?: string; /** The other one was saved by the same person, in another window. */ mine?: boolean; clashes: readonly Clash[]; onKeep: (k: 'mine' | 'theirs') => void; onClose: () => void }) {
  const [on, setOn] = useState<'mine' | 'theirs'>('theirs')
  const called = { mine: mine ? 'This window' : 'Yours', theirs: mine ? 'The other window' : 'Theirs' }
  return (
    <Dialog
      title={title}
      wide
      onClose={onClose}
      foot={
        <>
          <button type="button" className="btn" onClick={onClose}>
            Decide later
          </button>
          <button type="button" className="btn main" onClick={() => onKeep(on)}>
            {mine ? (on === 'mine' ? 'Keep this one' : 'Take the other one') : on === 'mine' ? 'Keep mine' : 'Take theirs'}
          </button>
        </>
      }
    >
      <p>{mine ? 'You changed this in another window while you were writing here.' : who ? `${who} changed this while you were writing.` : 'Somebody else changed this while you were writing.'} Nothing of either is lost until you choose.</p>
      <div role="radiogroup" aria-label="Which to keep" className="line">
        {(['mine', 'theirs'] as const).map((k) => (
          <label key={k} className="tick">
            <input type="radio" name="keep" checked={on === k} onChange={() => setOn(k)} />
            {called[k]}
          </label>
        ))}
      </div>
      {clashes.map((c) => (
        <section key={c.label} className="stack tight" aria-label={c.label}>
          <h3>{c.label}</h3>
          <div className="two">
            {(['mine', 'theirs'] as const).map((k) => (
              <div key={k}>
                <div className="small mute">{called[k]}</div>
                <div className={'side-value' + (on === k ? ' on' : '')} lang={c.lang} dir={c.dir}>
                  {c[k]}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </Dialog>
  )
}
