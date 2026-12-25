'use client'
import { useState } from 'react'
import type { People, PersonRow } from '../../../shared/types'
import { DateField, unread } from '../../controls/DateField'
import { today } from '../../controls/days'
import { Dialog } from '../../controls/Dialog'
import { SelectField, TextField, Tick } from '../../controls/Field'
import { useToast } from '../../controls/Toast'
import { api, words } from '../../lib/api'

/** The answer to somebody who asked: yes, with a role and where, or no. */
export function Decide({ d, p, take, took, onClose }: { d: People; p: PersonRow; take: boolean; took: (a: People) => void; onClose: () => void }) {
  const toast = useToast()
  const [role, setRole] = useState(d.roles.find((r) => r.id === 'viewer')?.id ?? d.roles.at(-1)?.id ?? '')
  const [all, setAll] = useState(false)
  const [where, setWhere] = useState<string[]>(d.museums.length === 1 ? [d.museums[0].id] : [])
  const [ends, setEnds] = useState('')
  const [note, setNote] = useState('')
  const [wrong, setWrong] = useState('')
  const [busy, setBusy] = useState(false)
  const send = async () => {
    if (unread()) return
    const grants = (all ? ['*'] : where).map((museum) => ({ museum, role }))
    if (take && !grants.length) return setWrong('Choose a museum.')
    setBusy(true)
    setWrong('')
    try {
      took(await api<People>('/people/decide', { method: 'POST', body: { pattern: p.pattern, take, note, ...(take ? { grants, ends: ends || null } : {}) } }))
      toast(take ? `${p.name || p.pattern} can come in now.` : `${p.name || p.pattern} was refused.`)
      onClose()
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  return (
    <Dialog
      title={take ? `Let in ${p.name || p.pattern}` : `Refuse ${p.name || p.pattern}?`}
      fixed={busy}
      onClose={onClose}
      foot={
        <>
          <button type="button" className="btn" disabled={busy} onClick={onClose}>
            Not now
          </button>
          <button type="button" className={'btn main' + (take ? '' : ' danger')} disabled={busy} onClick={() => void send()}>
            {busy ? 'One moment' : take ? 'Let them in' : 'Refuse'}
          </button>
        </>
      }
    >
      <p>
        {p.pattern}
        {p.why ? ` writes: “${p.why}”` : ' did not say why.'}
      </p>
      {take ? (
        <>
          <SelectField label="Role" value={role} options={d.roles.map((r) => ({ value: r.id, label: r.name }))} onPick={setRole} />
          <fieldset>
            <legend className="name">Where</legend>
            <Tick label="In every museum" checked={all} onFlip={setAll} />
            {d.museums.map((m) => (
              <Tick key={m.id} label={m.name} disabled={all} checked={all || where.includes(m.id)} onFlip={(on) => setWhere(on ? [...where, m.id] : where.filter((x) => x !== m.id))} />
            ))}
          </fieldset>
          <DateField min={today()} label="Until, for a guest" value={ends} onText={setEnds} note="Empty: without an end." />
        </>
      ) : (
        <p>They cannot come in or ask again, not even through their domain, until somebody lets them in from their row in the list.</p>
      )}
      <TextField label="A note for the other owners" value={note} maxLength={300} onText={setNote} />
      <div role="alert" className="bad bold">
        {wrong}
      </div>
    </Dialog>
  )
}
