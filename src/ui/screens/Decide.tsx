'use client'
/** An agent’s proposals, opened from its conversation: before and after, and the person takes or refuses them with their own right. */
import { Tick } from '../controls/Field'
import { useState } from 'react'
import type { Change } from '../../shared/types'
import { Loaded } from '../controls/State'
import { api, path, words } from '../lib/api'
import { useManifest } from '../lib/museum'
import { refresh, useGet } from '../lib/useGet'
import { sayMade } from '../lib/made'
import { Pictured } from './guide/Described'
import { count } from '../lib/when'
import { Title } from '../shell/Title'
import { fieldOf, sayAfter, sayBefore } from './Publishing'

export function Decide({ museum, ids }: { museum: string; ids: string[] }) {
  // once pressed, those that were decided are read again and say so
  const [off, setOff] = useState<ReadonlySet<string>>(new Set())
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set())
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const chosen = ids.filter((x) => open.has(x) && !off.has(x))
  const decide = async (take: boolean) => {
    setBusy(true)
    setWrong('')
    try {
      await api(path(['museums', museum, 'changes', 'decide']), { method: 'POST', body: { ids: chosen.map(Number), take } })
      setOpen(new Set([...open].filter((x) => !chosen.includes(x))))
      refresh(path(['museums', museum]))
    } catch (e) {
      setWrong(words(e))
    }
    setBusy(false)
  }
  return (
    <main id="page" className="page" tabIndex={-1}>
      <Title>{ids.length === 1 ? 'Take this proposal?' : 'Take these proposals?'}</Title>
      {ids.length ? null : <p>This address names no proposals. Ask your agent for it once more.</p>}
      <div className="stack" style={{ maxWidth: 900, gap: 16 }}>
        {ids.map((id) => (
          <One key={id} museum={museum} id={id} on={!off.has(id)} waits={() => setOpen((s) => (s.has(id) ? s : new Set([...s, id])))} onFlip={(v) => setOff((s) => new Set(v ? [...s].filter((x) => x !== id) : [...s, id]))} />
        ))}
        <div role="alert" className="bad bold">
          {wrong}
        </div>
        {open.size ? (
          <>
            <p>What you take goes into the draft. Visitors see it when somebody publishes.</p>
            <div className="line">
              <button type="button" className="btn main" disabled={busy || !chosen.length} onClick={() => void decide(true)}>
                {busy ? 'One moment' : `Take ${count(chosen.length, 'proposal')}`}
              </button>
              <button type="button" className="btn" disabled={busy || !chosen.length} onClick={() => void decide(false)}>
                Refuse
              </button>
            </div>
          </>
        ) : null}
      </div>
    </main>
  )
}
const STATE: Partial<Record<Change['state'], string>> = { draft: 'Taken, in the draft', published: 'Published', refused: 'Refused', undone: 'Taken back' }
function One({ museum, id, on, waits, onFlip }: { museum: string; id: string; on: boolean; waits: () => void; onFlip: (v: boolean) => void }) {
  const got = useGet<Change>(path(['museums', museum, 'changes', id]))
  return (
    <Loaded got={got} what="Reading the proposal">
      {(c) => <Shown key={c.state} c={c} museum={museum} on={on} waits={waits} onFlip={onFlip} />}
    </Loaded>
  )
}
function Shown({ c, museum, on, waits, onFlip }: { c: Change; museum: string; on: boolean; waits: () => void; onFlip: (v: boolean) => void }) {
  const m = useManifest(museum).data
  const f = fieldOf(m, c.type, c.path)
  const t = m?.types.find((x) => x.id === c.type)
  const open = c.state === 'proposed'
  // tells the page, once, that there is something to decide
  const [told, setTold] = useState(false)
  if (open && !told) {
    setTold(true)
    queueMicrotask(waits)
  }
  return (
    <section className="stack tight" aria-label={c.title || c.item} style={{ borderRadius: 'var(--r3)', border: '1px solid var(--line)', padding: '16px 20px' }}>
      {open ? (
        <Tick label={<b>{c.title || c.item}: {c.label || 'the whole record'}</b>} checked={on} onFlip={onFlip} />
      ) : (
        <b>
          {c.title || c.item}: {c.label || 'the whole record'}. {STATE[c.state]}
        </b>
      )}
      <span className="mute small wrap">{[c.agent ? `${c.agent}, for ${c.by}` : c.by, c.made ? sayMade(c.made) : '', c.why ? `“${c.why}”` : ''].filter(Boolean).join(' · ')}</span>
      <Pictured museum={museum} m={m} c={c} />
      {c.stale ? <span className="bad">The record was changed after this was proposed. Look at it before you take this.</span> : null}
      <div className="two">
        {([['Now', sayBefore(c, f, t)], ['After', sayAfter(c, f, t)]] as const).map(([k, v]) => (
          <div key={k}>
            <div className="small mute">{k}</div>
            <div className="side-value wrap">{v}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
