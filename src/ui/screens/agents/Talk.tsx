'use client'
/** The talk with the museum's own agent about one job: what was said, its plan, a pause, one more word, and all of it taken back. */
import { useEffect, useState, type FormEvent } from 'react'
import type { Job, JobAnswer, JobUndone, SayBody } from '../../../shared/types'
import { Sure } from '../../controls/Dialog'
import { LongField } from '../../controls/Field'
import { Icon } from '../../controls/icons'
import { useToast } from '../../controls/Toast'
import { api, path, words } from '../../lib/api'
import { useAsking } from './Askers'
import { mayTakeBack, useMe } from '../../lib/me'
import { refresh, useGet } from '../../lib/useGet'
import { count, when } from '../../lib/when'

export const busyJob = (j: Pick<Job, 'state'>) => j.state === 'waiting' || j.state === 'running'
/** Only the museum's own agent talks; what a service makes (`kind`) and what other programs do is told in steps. */
export const talks = (j: Job) => j.own && !j.kind
export function Talk({ museum, job, small, onChanged }: { museum: string; job: Job; small?: boolean; onChanged: () => void }) {
  const toast = useToast()
  const got = useGet<JobAnswer>(path(['museums', museum, 'jobs', job.id])), j = got.data ?? null, again = got.again
  const [text, setText] = useState('')
  const me = useMe(), asks = useAsking(museum), may = !!asks?.may
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const [drop, setDrop] = useState(false)
  const now = j?.state ?? job.state, works = now === 'waiting' || now === 'running'
  useEffect(() => {
    if (!works) return
    const t = setInterval(() => document.visibilityState === 'visible' && again(), now === 'running' ? 1200 : 3000)
    return () => clearInterval(t)
  }, [works, now, again])
  // the list beside it, and what it proposed, follow when it moves
  const [was, setWas] = useState(job.state)
  useEffect(() => {
    if (now === was) return
    setWas(now)
    onChanged()
  }, [now, was, onChanged])
  const run = async (f: () => Promise<void>) => {
    setBusy(true)
    setWrong('')
    try {
      await f()
    } catch (e) {
      setWrong(words(e))
    }
    again()
    onChanged()
    setBusy(false)
  }
  const at = ['museums', museum, 'jobs', job.id]
  const say = (b: SayBody) => run(async () => { await api<JobAnswer>(path([...at, 'say']), { method: 'POST', body: b }); setText('') })
  const send = (e: FormEvent) => { e.preventDefault(); if (text.trim() && !busy) void say({ text: text.trim() }) }
  const set = (state: 'paused' | 'waiting') => run(async () => { await api<Job>(path(at), { method: 'PATCH', body: { state } }) })
  const undo = async () => {
    const o = await api<JobUndone>(path([...at, 'undo']), { method: 'POST', body: {} })
    refresh(path(['museums', museum]))
    refresh('/museums')
    again()
    onChanged()
    toast({ text: `${o.back ? `${count(o.back, 'change')} taken back.` : 'There was nothing to take back.'}${o.left.length ? ` ${count(o.left.length, 'change')} stayed. ${o.left[0].title}: ${o.left[0].why}` : ''}`, bad: !o.back && o.left.length > 0 })
  }
  // the first thing said is the request itself, which stands above already
  const said = (j?.talk ?? []).filter((s, i) => i || s.text !== job.request), waits = j ? j.changes.proposed + j.changes.draft : 0
  return (
    <div className="stack tight jobtalk">
      {job.trial ? <p className="notice"><span><b>Only a trial.</b> It says what it would do, and changes and proposes nothing.</span></p> : null}
      {j?.plan.length ? (
        <ol className="plain jobplan" aria-label="Its plan">
          {j.plan.map((p, i) => <li key={i} data-done={p.done || undefined}><Icon name={p.done ? 'check' : 'next'} size={16} /><span className="wrap">{p.text}</span>{p.done ? <span className="hide">, done</span> : null}</li>)}
        </ol>
      ) : null}
      {said.length ? (
        <ol className="plain jobsaid" aria-label="What was said" aria-live="polite">
          {said.map((s, i) => <li key={i} data-by={s.by}><span className="wrap" dir="auto">{s.text}</span><span className="s">{s.by === 'agent' ? 'The agent' : (s.who ?? 'Somebody')}, {when(s.at)}</span></li>)}
        </ol>
      ) : null}
      {/* what it is saying just now: read aloud only once it is said */}
      {works && j?.writing ? <div className="plain jobsaid"><div data-by="agent"><span className="wrap" dir="auto">{j.writing}</span><span className="s">The agent is writing</span></div></div> : null}
      {j?.pausedBy ? <p className="notice" role="status">{j.pausedBy}</p> : null}
      <form className="stack tight" onSubmit={send}>
        {asks && !may ? <p className="s">{asks.why}</p> : null}
        {may ? <LongField label="Say more" rows={small ? 2 : 3} maxLength={8000} value={text} onText={setText} placeholder={works ? 'It hears this at its next step' : 'It goes on from here'} /> : null}
        <div className="line">
          {may ? <button type="submit" className={'btn' + (small ? ' small' : '')} disabled={busy || !text.trim()}>Say it</button> : null}
          {works ? <button type="button" className={'btn' + (small ? ' small' : '')} disabled={busy} onClick={() => void set('paused')}><Icon name="pause" size={18} />Pause</button> : null}
          {now === 'paused' && may ? <button type="button" className={'btn' + (small ? ' small' : '')} disabled={busy} onClick={() => void set('waiting')}><Icon name="play" size={18} />Go on</button> : null}
          {job.trial && !works && may ? <button type="button" className={'btn' + (small ? ' small' : '')} disabled={busy} onClick={() => void say({ text: 'Do it now.', trial: false })}>Do it for real</button> : null}
          {waits && mayTakeBack(me, { by: job.by, museum }) ? <button type="button" className={'btn' + (small ? ' small' : '')} disabled={busy} onClick={() => setDrop(true)}><Icon name="undo" size={18} />Take back all of this</button> : null}
        </div>
      </form>
      <div role="alert" className="bad bold">{wrong}</div>
      {drop ? (
        <Sure title="Take back all of this job?" yes="Take it back" onClose={() => setDrop(false)} onYes={undo}>
          <p>{count(waits, 'change')} that {waits === 1 ? 'waits or lies' : 'wait or lie'} in a draft {waits === 1 ? 'goes' : 'go'}. {works ? 'The agent stops. ' : ''}What was published, or changed by a person since, stays and is named.</p>
        </Sure>
      ) : null}
    </div>
  )
}
