'use client'
import { useState } from 'react'
import type { AgentCompany, OwnKey, OwnKeyBody } from '../../shared/types'
import { Dialog, Sure } from '../controls/Dialog'
import { SelectField, TextField } from '../controls/Field'
import { NumberField } from '../controls/NumberField'
import { Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { may, useMe } from '../lib/me'
import { know, refresh, useGet } from '../lib/useGet'
import { when } from '../lib/when'

const COMPANY: Record<AgentCompany, { name: string; begins: string }> = { anthropic: { name: 'Anthropic', begins: 'sk-ant-' }, openai: { name: 'OpenAI', begins: 'sk-' } }
const rupees = (n: number) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 })
export function OwnKeyPart({ museum }: { museum: string }) {
  const toast = useToast()
  const owner = may(useMe(), museum, 'people')
  const key = path(['museums', museum, 'key'])
  const got = useGet<OwnKey>(key)
  const [open, setOpen] = useState(false)
  const [end, setEnd] = useState(false)
  return (
    <section aria-labelledby="in" className="stack">
      <h2 id="in">Agents inside Sutradhar</h2>
      <p>So that people can ask an agent on any page here, the museum needs its own key from Anthropic or OpenAI. The work is then paid by use, not by your plan.</p>
      <Loaded got={got} what="Reading the key">
        {(k) => (
          <>
            {k.last4 ? (
              <dl className="stack tight">
                <div>
                  <dt className="bold">Key</dt>
                  <dd>
                    {k.company ? `From ${COMPANY[k.company].name}, ends` : 'Ends'} in {k.last4}. {k.by ? `${k.by}, ${when(k.at)}.` : ''}
                  </dd>
                </div>
                <div>
                  <dt className="bold">Model</dt>
                  <dd>{k.model}</dd>
                </div>
                <div>
                  <dt className="bold">This month</dt>
                  <dd>
                    {rupees(k.spent)}
                    {k.limit === null ? '' : ` of ${rupees(k.limit)}`}
                    <span className="mute small">. Worked out with {rupees(k.rupeesPerDollar)} for a dollar; the bill of the company counts.</span>
                  </dd>
                </div>
              </dl>
            ) : null}
            {!k.ready ? <p role="alert">This server cannot keep a key safe yet: SUTRADHAR_SEAL is not set. Until then agents come in through the address above.</p> : null}
            {owner ? (
              <div className="line">
                {k.ready ? (
                  <button type="button" className="btn" onClick={() => setOpen(true)}>
                    {k.last4 ? 'Change it' : 'Add the key'}
                  </button>
                ) : null}
                {k.last4 ? (
                  <button type="button" className="btn danger" onClick={() => setEnd(true)}>
                    Take the key away
                  </button>
                ) : null}
              </div>
            ) : k.last4 ? null : (
              <p className="mute">An owner adds it.</p>
            )}
            {open ? <Edit k={k} onClose={() => setOpen(false)} onSave={async (b) => { know(key, await api<OwnKey>(key, { method: 'PUT', body: b })); toast('Saved.') }} /> : null}
          </>
        )}
      </Loaded>
      {end ? (
        <Sure title="Take the key away?" yes="Take it away" danger onClose={() => setEnd(false)} onYes={async () => { await api(key, { method: 'DELETE' }); refresh(key); toast('The key is gone from here.') }}>
          <p>The museum’s own agent stops. End the key at the company too if somebody may have seen it.</p>
        </Sure>
      ) : null}
    </section>
  )
}
function Edit({ k, onSave, onClose }: { k: OwnKey; onSave: (b: OwnKeyBody) => Promise<void>; onClose: () => void }) {
  const [secret, setSecret] = useState('')
  const [company, setCompany] = useState<AgentCompany>(k.company ?? 'anthropic')
  const [model, setModel] = useState(k.model ?? k.models[company][0] ?? '')
  const [limit, setLimit] = useState<number | undefined>(k.limit ?? undefined)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  // a key opens only the company it came from
  const kept = k.last4 && company === k.company ? k.last4 : null
  const { name, begins } = COMPANY[company]
  const save = async () => {
    if (!limit) return setWrong('Say how much it may cost in a month.')
    setBusy(true)
    setWrong('')
    try {
      await onSave({ company, ...(secret.trim() ? { key: secret.trim() } : {}), ...(model ? { model } : {}), limit })
      onClose()
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  return (
    <Dialog title={k.last4 ? 'The museum’s key' : 'Add the key'} onClose={onClose} fixed={busy} foot={<button type="button" className="btn main" disabled={busy || (!kept && !secret.trim())} onClick={() => void save()}>{busy ? 'The key is tried' : 'Save'}</button>}>
      <SelectField label="Company" value={company} options={(Object.keys(COMPANY) as AgentCompany[]).map((c) => ({ value: c, label: COMPANY[c].name }))} onPick={(c) => { setCompany(c); setSecret(''); setWrong(''); setModel((c === k.company && k.model) || k.models[c][0] || '') }} />
      <TextField data-first must={!kept} type="password" autoComplete="off" spellCheck={false} label={`Key from ${name}`} value={secret} note={kept ? `Leave it empty to keep the one that ends in ${kept}.` : `It begins with “${begins}”. It is tried once, kept locked, and never shown again.`} onText={setSecret} />
      <SelectField label="Model" value={model} options={k.models[company].map((m) => ({ value: m, label: m }))} onPick={setModel} />
      <NumberField label="At most in a month (₹)" value={limit} min={1} max={10_000_000} step={100} onValue={(v) => setLimit(typeof v === 'number' ? v : undefined)} />
      {k.last4 && !kept ? <p>The key from {COMPANY[k.company ?? 'anthropic'].name} is replaced. What an agent is doing just now for this museum ends, and has to be asked for again.</p> : null}
      <p className="mute small">It stops after the answer that reaches this, so a month can cost a little more.</p>
      <div role="alert" className="bad bold">
        {wrong}
      </div>
    </Dialog>
  )
}
