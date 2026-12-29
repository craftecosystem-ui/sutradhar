'use client'
/** Companies whose services are paid with a key: whose keys there are, what each is for and is sent, who does what, and the money. The keys themselves never come back from the server. */
import { useState } from 'react'
import type { Money, ServiceState, Services as All, Spending, UseBody, UseState } from '../../shared/types'
import { Dialog, Sure } from '../controls/Dialog'
import { TextField, Tick } from '../controls/Field'
import { NumberField } from '../controls/NumberField'
import { Icon } from '../controls/icons'
import { Pill } from '../controls/Select'
import { Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, ApiError, path, words } from '../lib/api'
import { may, useMe } from '../lib/me'
import { Voices } from './guide/Voices'
import { Askers } from './agents/Askers'
import { DayLimits } from './agents/DayLimits'
import { know, useGet } from '../lib/useGet'
import { count, when } from '../lib/when'

const rupees = (n: number) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 })
/** `museum` null: the keys and the limit for all museums. */
export function Services({ museum }: { museum: string | null }) {
  const me = useMe()
  const toast = useToast()
  const owner = museum ? may(me, museum, 'people') : me.everywhere.includes('people')
  const base = museum ? ['museums', museum] : []
  const key = path([...base, 'services'])
  const got = useGet<All>(museum || owner ? key : null)
  const [give, setGive] = useState<ServiceState | null>(null)
  const [end, setEnd] = useState<ServiceState | null>(null)
  const [limit, setLimit] = useState(false)
  const [busy, setBusy] = useState('')
  if (!museum && !owner) return null
  /** Every answer is the whole again. */
  const put = async (method: 'PUT' | 'DELETE', to: string[], body?: unknown) => know(key, await api<All>(path([...base, ...to]), { method, ...(body === undefined ? {} : { body }) }))
  const use = async (u: UseState, body: UseBody) => {
    setBusy(u.use)
    try {
      await put('PUT', ['uses', u.use], body)
      toast('Saved.')
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy('')
  }
  return (
    <section aria-labelledby={museum ? 'services' : 'services-all'} className="stack services">
      <h2 id={museum ? 'services' : 'services-all'}>{museum ? 'Services paid with a key' : 'Keys for all museums'}</h2>
      <p>{museum ? 'With a key of the museum’s own, people can ask an agent on any page here. The work is paid by use, to the company whose key it is.' : 'A museum uses these unless it has a key of its own.'}</p>
      <Loaded got={got} what="Reading the services">
        {(s) => {
          const usable = s.items.filter((x) => x.usable), keys = usable.filter((x) => x.key || x.shared), uses = s.uses.filter((u) => u.offers.length || (u.use === 'listen' && u.allowed))
          return (
            <>
              {!s.ready ? <p role="alert">This server cannot keep a key safe yet: SUTRADHAR_SEAL is not set.</p> : null}
              {keys.length ? <Spent money={s.money} museum={museum} onChange={owner ? () => setLimit(true) : undefined} /> : null}
              <ul className="plain companies">
                {usable.map((x) => (
                  <li key={x.id}>
                    <h3>{x.name}</h3>
                    <p className="s">{x.key ? `The key ends in ${x.key.last4}. ${x.key.by}, ${when(x.key.at)}.` : x.shared ? 'Uses the key for all museums.' : 'No key yet.'}</p>
                    <p>{x.sends}</p>
                    {owner && s.ready ? (
                      <div className="line">
                        <button type="button" className="btn" aria-label={`${x.key ? 'Change the key' : 'Add a key'} of ${x.name}`} onClick={() => setGive(x)}>{x.key ? 'Change the key' : <><Icon name="plus" size={18} />{x.shared ? 'Its own key' : 'Add a key'}</>}</button>
                        {x.key ? <button type="button" className="btn danger" aria-label={`Take the key of ${x.name} away`} onClick={() => setEnd(x)}>Take it away</button> : null}
                      </div>
                    ) : x.key || x.shared ? null : <p className="s">An owner adds it.</p>}
                  </li>
                ))}
              </ul>
              {uses.length ? (
                <div className="stack">
                  <h3>Who does what</h3>
                  {uses.map((u) => (
                    <div key={u.use} className="line who">
                      <b className="grow">{u.name}</b>
                      {owner ? (
                        <Pill
                          label="Done by" empty="By itself, from the keys there are" value={u.chosen && u.service ? `${u.service}/${u.model}` : ''}
                          options={u.offers.flatMap((o) => o.models.filter((m) => m.usable).map((m) => ({ value: `${o.service}/${m.id}`, label: `${o.name}, ${m.name}`, more: m.price ?? undefined })))}
                          onPick={(v) => { const [service, ...rest] = v.split('/'); void use(u, v ? { service: service as UseBody['service'], model: rest.join('/') } : { service: null }) }}
                        />
                      ) : null}
                      <span className="s">{busy === u.use ? 'One moment' : u.usable ? `Now ${u.offers.find((o) => o.service === u.service)?.name ?? u.service}, ${u.model}` : u.why}</span>
                      {u.allowed !== null ? (
                        <Tick swing label={u.use === 'listen' ? 'Recordings of makers may be sent there' : 'It may also be sent what makers and visitors said'} note={u.use === 'listen' ? `The voice is sent to ${u.offers.find((o) => o.service === u.service)?.name ?? 'the company'}, only of makers who have agreed to it. A person corrects the words.` : undefined} checked={u.allowed} disabled={!owner || !!busy} onFlip={(v) => void use(u, { allowed: v })} />
                      ) : null}
                      {u.use === 'guide' && museum ? <Voices museum={museum} use={u} owner={owner} busy={!!busy} onUse={(b) => void use(u, b)} /> : null}
                    </div>
                  ))}
                </div>
              ) : null}
              {museum && s.uses.some((u) => u.use === 'agent' && u.usable) ? <><DayLimits museum={museum} />{owner ? <Askers museum={museum} /> : null}</> : null}
              {limit ? <Limit money={s.money} onClose={() => setLimit(false)} onSave={async (n) => { await put('PUT', museum ? ['money'] : ['services', 'money'], { limit: n }); toast('Saved.') }} /> : null}
              {give ? <Key x={give} onClose={() => setGive(null)} onSave={async (k) => { await put('PUT', ['services', give.id], { key: k }); toast(`${give.name} accepts the key.`); if (s.money.limit === null) setLimit(true) }} /> : null}
            </>
          )
        }}
      </Loaded>
      {end ? (
        <Sure title={`Take the key of ${end.name} away?`} yes="Take it away" danger onClose={() => setEnd(null)} onYes={async () => { await put('DELETE', ['services', end.id]); toast('The key is gone from here.') }}>
          <p>{end.shared ? 'The key for all museums is used from then on.' : 'What is done with it stops.'} End the key at the company too if somebody may have seen it.</p>
        </Sure>
      ) : null}
    </section>
  )
}
function Spent({ money: m, museum, onChange }: { money: Money; museum: string | null; onChange?: () => void }) {
  const used = m.spent + m.held
  const by = useGet<Spending>(museum ? path(['museums', museum, 'spending']) : null)
  const full = m.limit !== null && used >= m.limit
  return (
    <div className="panel stack tight">
      <div className="line">
        <span className="grow"><b className="big num">{rupees(m.spent)}</b> {m.limit === null ? 'this month. No limit is set, so nothing that costs money begins.' : `of ${rupees(m.limit)} this month`}</span>
        {onChange ? <button type="button" className="btn small" onClick={onChange}>{m.limit === null ? 'Set a limit' : 'Change the limit'}</button> : null}
      </div>
      {m.limit ? <div className="spentbar" aria-hidden="true"><i data-full={full || undefined} style={{ inlineSize: `${Math.min(100, (used / m.limit) * 100)}%` }} /></div> : null}
      <p className="s">
        {full ? 'The limit is reached: nothing more begins until next month or a higher limit. ' : ''}
        {m.held ? `${rupees(m.held)} is kept aside for work under way. ` : ''}
        {m.all ? `All museums together: ${rupees(m.all.spent)}${m.all.limit === null ? ', without a limit' : ` of ${rupees(m.all.limit)}`}. ` : ''}
        Worked out with {rupees(m.rupeesPerDollar)} for a dollar; the bill of the company counts.
      </p>
      {by.data?.by.length ? (
        <ul className="plain rows" aria-label="Where it went this month">
          {by.data.by.map((b) => <li key={b.use + b.service + b.model} className="line spentrow"><span className="grow">{b.model}</span><span className="s">{count(b.calls, 'call')}</span><b className="num">{rupees(b.rupees)}</b></li>)}
        </ul>
      ) : null}
    </div>
  )
}
function Key({ x, onSave, onClose }: { x: ServiceState; onSave: (key: string) => Promise<void>; onClose: () => void }) {
  const [secret, setSecret] = useState('')
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState<{ text: string; field: boolean } | null>(null)
  const save = async () => {
    setBusy(true)
    setWrong(null)
    try {
      await onSave(secret.trim())
      onClose()
    } catch (e) {
      setWrong({ text: words(e), field: e instanceof ApiError && e.field === 'key' })
      setBusy(false)
    }
  }
  return (
    <Dialog title={`A key from ${x.name}`} onClose={onClose} fixed={busy} foot={<button type="button" className="btn main" disabled={busy || !secret.trim()} onClick={() => void save()}>{busy ? 'The key is tried' : 'Try it and keep it'}</button>}>
      <p>{x.sends}</p>
      <TextField data-first must type="password" autoComplete="off" spellCheck={false} label="Key" value={secret} note={`It looks like ${x.looks}. It is tried once, kept locked, and never shown again.`} wrong={wrong?.field ? wrong.text : undefined} onText={setSecret} />
      <p><a className="btn small" href={x.from} target="_blank" rel="noreferrer">Get a key at {x.name}<Icon name="out" size={18} /></a></p>
      <div role="alert" className="bad bold">{wrong && !wrong.field ? wrong.text : ''}</div>
    </Dialog>
  )
}
function Limit({ money, onSave, onClose }: { money: Money; onSave: (n: number) => Promise<void>; onClose: () => void }) {
  const [n, setN] = useState<number | undefined>(money.limit ?? undefined)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const save = async () => {
    if (!n) return setWrong('Say how much it may cost in a month.')
    setBusy(true)
    try {
      await onSave(n)
      onClose()
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  return (
    <Dialog title="At most in a month" onClose={onClose} fixed={busy} foot={<button type="button" className="btn main" disabled={busy} onClick={() => void save()}>Save</button>}>
      <NumberField label="Rupees (₹)" value={n} min={1} max={10_000_000} step={100} onValue={(v) => setN(typeof v === 'number' ? v : undefined)} />
      <p className="s">It stops after the answer that reaches this, so a month can cost a little more.</p>
      <div role="alert" className="bad bold">{wrong}</div>
    </Dialog>
  )
}
