'use client'
/** Somebody else saved the same record: yours beside theirs, field by field, and one choice for all of it. */
import { useState } from 'react'
import { Dialog } from './Dialog'

export interface Clash {
  label: string
  mine: string
  theirs: string
  lang?: string
  dir?: 'ltr' | 'rtl'
}
export function Conflict({ title, who, clashes, onKeep, onClose }: { title: string; who?: string; clashes: readonly Clash[]; onKeep: (k: 'mine' | 'theirs') => void; onClose: () => void }) {
  const [on, setOn] = useState<'mine' | 'theirs'>('theirs')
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
            {on === 'mine' ? 'Keep mine' : 'Take theirs'}
          </button>
        </>
      }
    >
      <p>{who ? `${who} changed this while you were writing.` : 'Somebody else changed this while you were writing.'} Nothing of either is lost until you choose.</p>
      <div role="radiogroup" aria-label="Which to keep" className="line">
        {(['mine', 'theirs'] as const).map((k) => (
          <label key={k} className="tick">
            <input type="radio" name="keep" checked={on === k} onChange={() => setOn(k)} />
            {k === 'mine' ? 'Yours' : 'Theirs'}
          </label>
        ))}
      </div>
      {clashes.map((c) => (
        <section key={c.label} className="stack tight" aria-label={c.label}>
          <h3>{c.label}</h3>
          <div className="two">
            {(['mine', 'theirs'] as const).map((k) => (
              <div key={k}>
                <div className="small mute">{k === 'mine' ? 'Yours' : 'Theirs'}</div>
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
