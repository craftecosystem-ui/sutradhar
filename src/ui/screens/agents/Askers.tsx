'use client'
/** Who may use what the museum pays for beside those whose role is enough: an owner allows each translator by name, with rupees a month. */
import { useState } from 'react'
import type { AgentAsker, AgentAskers } from '../../../shared/types'
import { Dialog } from '../../controls/Dialog'
import { NumberField } from '../../controls/NumberField'
import { useToast } from '../../controls/Toast'
import { api, path, words } from '../../lib/api'
import { know, useGet } from '../../lib/useGet'

const rupees = (n: number) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 })
const at = (museum: string) => path(['museums', museum, 'agent', 'people'])
/** What I may do with it here; undefined until it is known. */
export function useAsking(museum: string): AgentAskers['you'] | undefined {
  const got = useGet<AgentAskers>(at(museum))
  return got.data?.you ?? (got.error ? { may: false, why: words(got.error), limit: null, spent: null, all: false } : undefined)
}

/** For owners alone. */
export function Askers({ museum }: { museum: string }) {
  const got = useGet<AgentAskers>(at(museum)), toast = useToast()
  const [open, setOpen] = useState<AgentAsker | null>(null)
  const [busy, setBusy] = useState(false)
  const put = async (address: string, limit: number | null) => know(at(museum), await api<AgentAskers>(at(museum), { method: 'PUT', body: { address, limit } }))
  const away = async (a: AgentAsker) => {
    setBusy(true)
    try {
      await put(a.address, null)
      toast({ text: `${a.address} can no longer use it.`, undo: () => void put(a.address, a.limit).catch((e: unknown) => toast({ text: words(e), bad: true })) })
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy(false)
  }
  if (!got.data) return null
  return (
    <section className="stack tight" aria-labelledby="askers">
      <h3 id="askers">Who may use what the museum pays for</h3>
      <p>The museum’s own agent, and translations, voices and descriptions of pictures by a machine: owners, editors and curators, and a translator only when you allow it, up to one limit for all of these. What a translator writes by hand costs nothing and needs no yes, and neither does what somebody pays with a key of their own.</p>
      {got.data.people.length ? (
        <ul className="plain rows">
          {got.data.people.map((a) => (
            <li key={a.address} className="line" style={{ paddingBlock: 10 }}>
              <span className="grow wrap"><b>{a.address}</b><br /><span className="s">{a.limit === null ? 'Not allowed' : `Up to ${rupees(a.limit)} a month; ${rupees(a.spent)} so far this month`}</span></span>
              <button type="button" className="btn" disabled={busy} aria-label={`${a.limit === null ? 'Allow' : 'Change the limit of'} ${a.address}`} onClick={() => setOpen(a)}>{a.limit === null ? 'Allow' : 'Change the limit'}</button>
              {a.limit === null ? null : <button type="button" className="btn danger" disabled={busy} aria-label={`No longer allow ${a.address}`} onClick={() => void away(a)}>No longer allow</button>}
            </li>
          ))}
        </ul>
      ) : <p className="s">Nobody is only a translator here.</p>}
      {open ? <Allow a={open} onClose={() => setOpen(null)} onSave={async (n) => { await put(open.address, n); toast('Saved.') }} /> : null}
    </section>
  )
}
function Allow({ a, onSave, onClose }: { a: AgentAsker; onSave: (n: number) => Promise<void>; onClose: () => void }) {
  const [n, setN] = useState<number | undefined>(a.limit ?? 100)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const save = async () => {
    if (!n) return
    setBusy(true)
    setWrong('')
    try {
      await onSave(n)
      onClose()
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  return (
    <Dialog title="Let a translator use what the museum pays for" fixed={busy} onClose={onClose} foot={<button type="button" className="btn main" disabled={busy || !n} onClick={() => void save()}>{busy ? 'Saving' : 'Save'}</button>}>
      <p className="wrap">{a.address}</p>
      <NumberField label="At most in a month" unit="₹" min={1} value={n} onValue={setN} />
      <p className="s">It is paid with the museum’s key, and counts in the museum’s own limits too. What an answer of the agent costs is known only when it is there, so the last one may go a little over.</p>
      <div role="alert" className="bad bold">{wrong}</div>
    </Dialog>
  )
}
