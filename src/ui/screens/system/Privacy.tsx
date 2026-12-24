'use client'
import { useState, type FormEvent } from 'react'
import type { VisitorData, VisitorsKeep } from '../../../shared/types'
import { Dialog, Sure } from '../../controls/Dialog'
import { SelectField, TextField } from '../../controls/Field'
import { NotRead } from '../../controls/From'
import { Loaded } from '../../controls/State'
import { useToast } from '../../controls/Toast'
import { api, path, words } from '../../lib/api'
import { download } from '../../lib/csv'
import { may, useMe } from '../../lib/me'
import { know, refresh, useGet } from '../../lib/useGet'
import { count, when } from '../../lib/when'

const SPANS = [90, 180, 365, 730, 1825]
/** A length somebody else has set is offered too. */
const spans = (now: number | null) => [...new Set([...SPANS, ...(now ? [now] : [])])].sort((a, b) => a - b).map((d) => ({ value: String(d), label: d % 365 ? count(d, 'day') : count(d / 365, 'year') })).concat({ value: 'ever', label: 'Without an end' })
export function Privacy({ museum }: { museum: string }) {
  const toast = useToast()
  const owner = may(useMe(), museum, 'people')
  const key = path(['museums', museum, 'visitors', 'keep'])
  const got = useGet<VisitorsKeep>(key)
  const [ask, setAsk] = useState<{ what: keyof VisitorsKeep; days: number | null } | null>(null)
  const [open, setOpen] = useState(false)
  const put = async (what: keyof VisitorsKeep, days: number | null) => {
    know(key, await api<VisitorsKeep>(key, { method: 'PUT', body: { [what]: days } }))
    toast('Saved.')
  }
  const pick = (what: keyof VisitorsKeep, was: number | null, v: string) => {
    const days = v === 'ever' ? null : Number(v)
    // shorter than now deletes something
    if (days !== null && (was === null || days < was)) setAsk({ what, days })
    else put(what, days).catch((e: unknown) => toast({ text: words(e), bad: true }))
  }
  return (
    <section aria-labelledby="vd" className="stack">
      <h2 id="vd">Visitors’ data</h2>
      <Loaded got={got} what="Reading how long it is kept">
        {(k) => (
          <div className="pair">
            <SelectField label="Figures are kept for" disabled={!owner} value={k.figures === null ? 'ever' : String(k.figures)} options={spans(k.figures)} onPick={(v) => pick('figures', k.figures, v)} />
            <SelectField label="Comments are kept for" disabled={!owner} value={k.comments === null ? 'ever' : String(k.comments)} options={spans(k.comments)} onPick={(v) => pick('comments', k.comments, v)} />
          </div>
        )}
      </Loaded>
      <ul className="unread" style={{ listStyle: 'none' }}>
        <li>Ask before counting visits</li>
        <li>Ask before using the visitor’s place</li>
        <li>
          <NotRead />
        </li>
      </ul>
      {owner ? (
        <div>
          <button type="button" className="btn" onClick={() => setOpen(true)}>
            Export or erase one person’s data
          </button>
        </div>
      ) : null}
      {ask ? (
        <Sure title="Keep it for a shorter time?" yes="Keep it shorter" danger onClose={() => setAsk(null)} onYes={() => put(ask.what, ask.days)}>
          <p>{ask.what === 'figures' ? 'Figures' : 'Comments'} older than {count(ask.days ?? 0, 'day')} are deleted for good at the next turn of the clock.</p>
        </Sure>
      ) : null}
      {open ? <Person museum={museum} onClose={() => setOpen(false)} /> : null}
    </section>
  )
}
function Person({ museum, onClose }: { museum: string; onClose: () => void }) {
  const toast = useToast()
  const [mail, setMail] = useState('')
  const [wrong, setWrong] = useState('')
  const [busy, setBusy] = useState(false)
  const [d, setD] = useState<VisitorData | null>(null)
  const [erase, setErase] = useState(false)
  const at = path(['museums', museum, 'visitors', 'person'])
  const find = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setWrong('')
    try {
      setD(await api<VisitorData>(at, { method: 'POST', body: { email: mail.trim() } }))
    } catch (x) {
      setWrong(words(x))
    }
    setBusy(false)
  }
  const n = d ? d.comments.length + d.prints.length + d.enquiries.length : 0
  return (
    <Dialog title="One person’s data" onClose={onClose} fixed={busy}>
      <form className="line end" onSubmit={(e) => void find(e)}>
        <TextField className="grow" data-first label="Their address" inputMode="email" autoComplete="off" value={mail} wrong={wrong} onText={(v) => { setMail(v); setD(null) }} />
        <button type="submit" className="btn main" disabled={busy || !mail.trim()}>
          {busy ? 'One moment' : 'Look'}
        </button>
      </form>
      {d ? (
        <div className="stack" role="status">
          <h3>{d.erased ? 'Erased' : n || d.name ? (d.name ?? d.email) : 'This museum has nothing of this person'}</h3>
          {n ? (
            <ul>
              <li>{count(d.comments.length, 'comment')}</li>
              <li>{count(d.prints.length, 'print')} made by them</li>
              <li>{count(d.enquiries.length, 'enquiry', 'enquiries')}</li>
            </ul>
          ) : null}
          {d.comments.slice(0, 5).map((c) => (
            <p key={c.id} className="wrap">
              <span className="mute small">{when(c.at)}</span>
              <br />
              {c.text}
            </p>
          ))}
          {d.left.length ? (
            <div>
              <p className="bold">Not in this:</p>
              <ul>
                {d.left.map((l) => (
                  <li key={l} className="wrap">
                    {l}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {n && !d.erased ? (
            <div className="line">
              <button type="button" className="btn" onClick={() => { download(`${museum}-one-person.json`, JSON.stringify(d, null, 1), 'application/json'); toast('The file is made. Give it only to this person.') }}>
                Take it out as a file
              </button>
              <button type="button" className="btn danger" onClick={() => setErase(true)}>
                Erase it
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
      {erase && d ? (
        <Sure title={`Erase what ${d.email} left here?`} yes="Erase for good" danger onClose={() => setErase(false)} onYes={async () => { setD(await api<VisitorData>(at, { method: 'POST', body: { email: d.email, erase: true } })); refresh(path(['museums', museum, 'visitors'])) }}>
          <p>{count(n, 'thing')}, for good. If the person asked for their data, take the file out first.</p>
        </Sure>
      ) : null}
    </Dialog>
  )
}
