'use client'
/** Jobs of the museum's own agent that begin by themselves: every day, every week, on one day, or when something is new. */
import Link from 'next/link'
import { useState } from 'react'
import type { Routine, RoutineBody, RoutineWhen } from '../../../shared/types'
import { DateField } from '../../controls/DateField'
import { readTime, sayDay, sayFull, sayTime, today } from '../../controls/days'
import { Dialog } from '../../controls/Dialog'
import { LongField, SelectField, TextField, Tick } from '../../controls/Field'
import { Icon } from '../../controls/icons'
import { NumberField } from '../../controls/NumberField'
import { Refused, Wait } from '../../controls/State'
import { useToast } from '../../controls/Toast'
import { api, path, words } from '../../lib/api'
import { may, useMe } from '../../lib/me'
import { href } from '../../lib/pages'
import { useGet } from '../../lib/useGet'
import { when } from '../../lib/when'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
/** The plan is in India's time, so the next time is too, wherever one sits. */
const inIndia = (iso: string) => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(iso))
const EVENTS = { point: 'When somebody has pointed at something', comment: 'When a visitor has written a comment', published: 'When something was published' }
type Way = 'day' | 'week' | 'once' | keyof typeof EVENTS
export function sayRoutine(w: RoutineWhen): string {
  if ('event' in w) return EVENTS[w.event]
  if ('on' in w) return `On ${sayFull(w.on)} at ${sayTime(w.at)}`
  return w.every === 'day' ? `Every day at ${sayTime(w.at)}` : `Every ${DAYS[w.day - 1]} at ${sayTime(w.at)}`
}
export function Routines({ museum, able, onClose }: { museum: string; /** The museum has an agent of its own that could do them. */ able: boolean; onClose: () => void }) {
  const at = path(['museums', museum, 'routines']), got = useGet<{ items: Routine[] }>(at)
  const toast = useToast()
  const sets = may(useMe(), museum, 'settings')
  const [open, setOpen] = useState<Routine | 'new' | null>(null)
  const [busy, setBusy] = useState(false)
  const run = async (f: () => Promise<unknown>) => {
    setBusy(true)
    try {
      await f()
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    got.again()
    setBusy(false)
  }
  const drop = (r: Routine) => run(async () => {
    await api(path(['museums', museum, 'routines', r.id]), { method: 'DELETE' })
    toast({ text: `“${r.name}” is gone.`, undo: () => void run(() => api(at, { method: 'POST', body: (r.does === 'links' ? { does: 'links', name: r.name, when: r.when, on: r.on } : { name: r.name, request: r.request, when: r.when, limit: r.limit, on: r.on }) satisfies RoutineBody })) })
  })
  if (open) return <One key={open === 'new' ? 'new' : open.id} able={able} museum={museum} r={open === 'new' ? null : open} onClose={() => setOpen(null)} onSaved={() => { setOpen(null); got.again() }} />
  return (
    <Dialog title="Jobs that begin by themselves" wide onClose={onClose} foot={sets ? <button type="button" className="btn main" onClick={() => setOpen('new')}><Icon name="plus" size={18} />New planned job</button> : null}>
      <p>The museum’s own agent does what you write, and what it does waits as a proposal. Looking at the links asks no company and costs nothing. Times are India’s; a job begins within about five minutes of its time.</p>
      {!able ? <p>For work by an agent the museum needs one of its own, with a key of the museum: a planned job begins by itself, so nobody’s own key pays for it. <Link href={href(museum, 'connections')}>Connections</Link></p> : null}
      {got.error ? <Refused error={got.error} again={got.again} /> : !got.data ? <Wait what="Reading the planned jobs" /> : !got.data.items.length ? <p className="s">Nothing is planned.</p> : (
        <ul className="plain rows">
          {got.data.items.map((r) => (
            <li key={r.id} className="line">
              <span className="grow wrap">
                <b>{r.name}</b><br />
                <span className="s">{r.does === 'links' ? 'Looks at the links. ' : ''}{sayRoutine(r.when)}{r.does === 'links' ? '' : `, for at most ₹${r.limit}`}. {r.on ? (r.next ? `Next: ${inIndia(r.next)}. ` : '') : 'Switched off. '}{r.last ? `Last: ${when(r.last.at)}.` : 'It has not begun yet.'}</span>
                {r.failed ? <><br /><span className="bad">The last time it did not begin: {r.failed}</span></> : null}
              </span>
              {r.last ? <Link className="btn small" aria-label={`What came of ${r.name}`} href={r.does === 'links' ? href(museum, 'checks') + '#links' : href(museum, 'agents') + '?job=' + encodeURIComponent(r.last.job)} onClick={onClose}>What came of it</Link> : null}
              {sets ? (
                <>
                  <Tick swing label={<>On<span className="hide">: {r.name}</span></>} checked={r.on} disabled={busy} onFlip={(on) => void run(() => api(path(['museums', museum, 'routines', r.id]), { method: 'PATCH', body: { on } satisfies RoutineBody }))} />
                  <button type="button" className="btn small" aria-label={`Change ${r.name}`} onClick={() => setOpen(r)}>Change</button>
                  <button type="button" className="btn small danger" aria-label={`Take away ${r.name}`} disabled={busy} onClick={() => void drop(r)}>Take away</button>
                </>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  )
}
function One({ museum, able, r, onClose, onSaved }: { museum: string; able: boolean; r: Routine | null; onClose: () => void; onSaved: () => void }) {
  const w = r?.when
  const [does, setDoes] = useState<Routine['does']>(r?.does ?? (able ? 'agent' : 'links')), links = does === 'links'
  const [name, setName] = useState(r?.name ?? '')
  const [request, setRequest] = useState(r?.request ?? '')
  const [way, setWay] = useState<Way>(!w ? 'week' : 'event' in w ? w.event : 'on' in w ? 'once' : w.every)
  const [day, setDay] = useState(w && 'day' in w ? String(w.day) : '1')
  const [on, setOn] = useState(w && 'on' in w ? w.on : '')
  const [at, setAt] = useState(sayTime(w && 'at' in w ? w.at : '09:00'))
  const [limit, setLimit] = useState<number | undefined>(r?.limit)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const time = readTime(at), event = way in EVENTS
  const whenOf = (): RoutineWhen | null => (event ? { event: way as keyof typeof EVENTS } : !time ? null : way === 'day' ? { every: 'day', at: time } : way === 'week' ? { every: 'week', day: Number(day) as 1, at: time } : on ? { on, at: time } : null)
  const ready = name.trim() && (links || (request.trim() && limit)) && whenOf()
  const save = async () => {
    const begins = whenOf()
    if (!begins) return
    setBusy(true)
    setWrong('')
    try {
      // a job for one day is switched off once it has begun: with another day it is on again
      const body: RoutineBody = { name: name.trim(), when: begins, ...(links ? (r ? {} : { does }) : { request: request.trim(), limit }), ...(r && JSON.stringify(begins) !== JSON.stringify(r.when) ? { on: true } : {}) }
      await api(path(['museums', museum, 'routines', ...(r ? [r.id] : [])]), { method: r ? 'PATCH' : 'POST', body })
      onSaved()
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  return (
    <Dialog title={r ? r.name : 'New planned job'} fixed={busy} onClose={onClose} foot={<button type="button" className="btn main" disabled={busy || !ready} onClick={() => void save()}>{busy ? 'Saving' : 'Save'}</button>}>
      {r ? null : able ? <SelectField label="What it is" value={does} options={[{ value: 'agent', label: 'Work for the museum’s own agent' }, { value: 'links', label: 'Look at the links in the texts' }]} onPick={(v) => setDoes(v || does)} /> : <p>It looks at the links in the texts. What it finds stands under Checks.</p>}
      <TextField label="Name" must maxLength={80} value={name} onText={setName} placeholder={links ? 'For example: links, every week' : 'For example: labels without Hindi'} />
      {links ? null : <LongField label="What should be done" must rows={4} maxLength={6000} value={request} onText={setRequest} />}
      <SelectField label="When" value={way} options={[{ value: 'week', label: 'Every week' }, { value: 'day', label: 'Every day' }, { value: 'once', label: 'Once, on a day' }, ...Object.entries(EVENTS).map(([value, label]) => ({ value: value as Way, label }))]} onPick={(v) => setWay(v || way)} />
      {event ? <p className="s">All that is new is done together, at most once an hour.</p> : (
        <div className="pair">
          {way === 'week' ? <SelectField label="Day" value={day} options={DAYS.map((label, i) => ({ value: String(i + 1), label }))} onPick={(v) => setDay(v || day)} /> : null}
          {way === 'once' ? <DateField label="Day" must value={on} min={today()} onText={setOn} /> : null}
          <TextField label="Time in India" must value={at} onText={setAt} wrong={at.trim() && !time ? 'This is no hour. For example: 9:30 pm.' : undefined} onBlur={() => time && setAt(sayTime(time))} />
        </div>
      )}
      {links ? null : <NumberField label="At most, each time" unit="₹" must min={1} value={limit} onValue={setLimit} />}
      {links ? <p className="s">It costs nothing.</p> : <p className="s">It costs money each time, and is done with the rights of whoever saved it last{way === 'once' && on ? `. On ${sayDay(on)}, then it is off` : ''}.</p>}
      <div role="alert" className="bad bold">{wrong}</div>
    </Dialog>
  )
}
