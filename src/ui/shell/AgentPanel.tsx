'use client'
/** The agent beside every page: it knows what is being looked at, and what it proposes is taken or refused here, one by one or all. */
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import type { Manifest } from '../../shared/manifest'
import { typeOf } from '../../shared/manifest'
import type { Change, ChangesAnswer, Connection, Job, JobState, OwnKey, Services } from '../../shared/types'
import { Refused, Wait } from '../controls/State'
import { useToast } from '../controls/Toast'
import { useAbout } from '../lib/about'
import { api, path, words } from '../lib/api'
import { takeBack } from '../lib/edits'
import { mayTakeBack, useMe } from '../lib/me'
import { href } from '../lib/pages'
import { refresh, useGet } from '../lib/useGet'
import { usePages } from '../lib/usePages'
import { count, when } from '../lib/when'
import { useAsking } from '../screens/agents/Askers'
import { Talk, talks } from '../screens/agents/Talk'
import { fieldOf, sayAfter, sayBefore } from '../screens/Publishing'
import { sayMade } from '../lib/made'
import { Pictured } from '../screens/guide/Described'
import { askedFor } from './agent'
import { Held, StopAll } from './Stop'
import { IconButton } from '../controls/Button'
import { Icon } from '../controls/icons'

const SAID: Record<JobState, string> = { paused: 'Rests', waiting: 'Waits for the agent', running: 'Works', proposed: 'Waits for you', done: 'Done', failed: 'Did not work', stopped: 'Stopped' }
const live = (j: Job) => j.state === 'waiting' || j.state === 'running'
export function AgentPanel({ museum, m, onClose }: { museum: string; m: Manifest | undefined; onClose: () => void }) {
  const toast = useToast()
  const about = useAbout()
  const here = about?.museum === museum ? about : null
  const [whole, setWhole] = useState(false)
  const its = useGet<OwnKey>(path(['museums', museum, 'key'])), key = its.data
  const paid = useGet<Services>(path(['museums', museum, 'services'])), pays = paid.data?.uses.find((u) => u.use === 'agent' && u.usable)?.pays
  const asks = useAsking(museum), own = pays === 'me' || (!!key?.last4 && !!asks?.may)
  // until it is known who would do it, nothing begins: it would go to somebody else
  const unsure = (!key && !its.error) || (!paid.data && !paid.error) || (!!key?.last4 && !asks)
  const mine = (useGet<{ items: Connection[] }>('/connections').data?.items ?? []).filter((c) => !c.revoked)
  const [turn, setTurn] = useState(0)
  const l = usePages<Job>(path(['museums', museum, 'jobs']), turn)
  const [ask, setAsk] = useState(askedFor)
  const [busy, setBusy] = useState(false)
  const field = useRef<HTMLTextAreaElement>(null)
  const changed = useCallback(() => setTurn((n) => n + 1), [])
  const working = (l.data ?? []).filter(live)
  const on = working.length
  useEffect(() => field.current?.focus(), [])
  useEffect(() => {
    if (!on) return
    const t = setInterval(() => document.visibilityState === 'visible' && setTurn((n) => n + 1), 5000)
    return () => clearInterval(t)
  }, [on])
  const run = async (f: () => Promise<string | void>) => {
    setBusy(true)
    try {
      const s = await f()
      if (s) toast(s)
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setTurn((n) => n + 1)
    refresh(path(['museums', museum]))
    refresh('/museums')
    setBusy(false)
  }
  const start = (e?: FormEvent) => {
    e?.preventDefault()
    if (!ask.trim() || busy || unsure) return
    const where = !here || whole ? null : 'room' in here ? { room: here.room } : { type: here.type, id: here.id }
    void run(async () => {
      await api<Job>(path(['museums', museum, 'jobs']), { method: 'POST', body: { request: ask.trim(), where, ...(own ? { own: true } : {}) } })
      setAsk('')
    })
  }
  const none = !!key && !!asks && !own && !mine.length
  return (
    <aside className="agent" aria-label="Agent" onKeyDown={(e) => { if (e.key === 'Escape' && !document.querySelector('dialog[open], .float')) { e.stopPropagation(); onClose() } }}>
      <header>
        <span className="seal"><Icon name="agents" size={20} /></span>
        <h2>Agent</h2>
        <StopAll museum={museum} quiet />
        <IconButton icon="close" label="Close the agent" onClick={onClose} />
      </header>
      <Held museum={museum} />
      <div className="talk" aria-live="polite">
        {l.data ? (
          l.data.length ? (
            [...l.data].slice(0, 12).reverse().map((j) => <One key={j.id} museum={museum} m={m} job={j} turn={turn} busy={busy} run={run} changed={changed} />)
          ) : (
            <div className="begin">
              <b>It looks, writes and compares, and proposes.</b>
              <p>Nothing in the museum changes until you take what it proposes.</p>
            </div>
          )
        ) : l.error ? <Refused error={l.error} again={l.again} /> : <Wait what="Reading what was asked" />}
      </div>
      <form onSubmit={start}>
        {none ? <p className="s">{key?.last4 ? asks?.why : 'No agent works for you here yet: connect one, or use a key, the museum’s or one of your own.'} <Link href={href(museum, 'connections')}>Connections</Link></p> : null}
        <div className="ask-box">
          {here ? (
            <button type="button" className="chip" aria-pressed={!whole} onClick={() => setWhole(!whole)}>
              <Icon name={whole ? 'museum' : 'room' in here ? 'plan' : 'file'} size={16} />
              {whole ? 'The whole museum' : here.title}
            </button>
          ) : null}
          <textarea ref={field} rows={3} aria-label="What should be done" maxLength={2000} value={ask} placeholder={here && !whole ? 'What should it do here?' : 'For example: make the labels in the first room shorter'} onChange={(e) => setAsk(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); start() } }} />
          <div className="line">
            <span className="s grow">{pays === 'me' ? 'Paid with your own key' : own ? `Paid by use: ₹${key?.spent ?? 0} this month${key?.limit == null ? '' : ` of ₹${key.limit}`}` : mine.length ? `Goes to ${mine.map((c) => c.client).join(' or ')}` : ''}</span>
            <button type="submit" className="btn main" disabled={busy || unsure || !ask.trim()}>
              {busy ? 'One moment' : 'Send'}
            </button>
          </div>
        </div>
      </form>
    </aside>
  )
}
function One({ museum, m, job, turn, busy, run, changed }: { changed: () => void; museum: string; m: Manifest | undefined; job: Job; turn: number; busy: boolean; run: (f: () => Promise<string | void>) => Promise<void> }) {
  const me = useMe()
  const [more, setMore] = useState(false)
  const l = usePages<Change>(path(['museums', museum, 'changes'], { job: job.id, state: 'proposed,draft', limit: 50 }), turn)
  const open = (l.data ?? []).filter((c) => c.state === 'proposed'), inDraft = (l.data ?? []).filter((c) => c.state === 'draft' && mayTakeBack(me, c))
  const set = (state: JobState) => api<Job>(path(['museums', museum, 'jobs', job.id]), { method: 'PATCH', body: { state } })
  const decide = (list: Change[], take: boolean) => run(async () => {
    await api<ChangesAnswer>(path(['museums', museum, 'changes', 'decide']), { method: 'POST', body: { ids: list.map((c) => c.id), take } })
    if (job.state === 'proposed' && list.length === open.length && (take || !talks(job))) await set(take || job.kind ? 'done' : 'waiting')
    if (!take && talks(job)) setMore(true)
    return take ? `${count(list.length, 'change')} in your draft.` : job.kind ? 'Refused. Nothing was changed.' : talks(job) ? 'Refused. Under “Say more” you can tell it what to do instead.' : 'Refused. Say below what to do instead.'
  })
  return (
    <article className="turn">
      <p className="asked">{job.request}</p>
      <div className="s">
        <span className={'state ' + job.state}>{SAID[job.state]}</span>
        {` ${job.agent ?? (job.own ? 'The museum’s own agent' : 'No agent yet')}, ${when(job.at)}${job.cost !== null ? `, ₹${job.cost}` : ''}`}
      </div>
      {job.steps.length ? <ol className="steps">{job.steps.slice(-6).map((s, i, a) => <li key={i} className={live(job) && i === a.length - 1 ? 'now' : ''}>{s.text}</li>)}</ol> : null}
      {open.map((c) => {
        const f = fieldOf(m, c.type, c.path), t = m && typeOf(m, c.type)
        return (
          <div key={c.id} className="offer">
            <div className="f"><b>{c.title || c.item}</b> {c.label}</div>
            <del>{sayBefore(c, f, t)}</del>
            <ins>{sayAfter(c, f, t)}</ins>
            <Pictured museum={museum} m={m} c={c} />
            {c.made ? <p className="s">{sayMade(c.made)}</p> : null}
            {c.why ? <p className="s">{c.why}</p> : null}
            <div className="line">
              <button type="button" className="btn small" disabled={busy} aria-label={`Take: ${c.label} of ${c.title}`} onClick={() => void decide([c], true)}>Take</button>
              <button type="button" className="btn quiet" disabled={busy} aria-label={`Refuse: ${c.label} of ${c.title}`} onClick={() => void decide([c], false)}>Refuse</button>
            </div>
          </div>
        )
      })}
      <div className="line">
        {open.length > 1 ? (
          <>
            <button type="button" className="btn main" disabled={busy} onClick={() => void decide(open, true)}>Take all {open.length}</button>
            <button type="button" className="btn quiet" disabled={busy} onClick={() => void decide(open, false)}>Refuse all</button>
          </>
        ) : null}
        {inDraft.length ? <button type="button" className="btn quiet" disabled={busy} onClick={() => void run(async () => { await takeBack(museum, inDraft); return `${count(inDraft.length, 'change')} taken back.` })}><Icon name="undo" size={18} />Take back {inDraft.length} in the draft</button> : null}
        {live(job) ? <button type="button" className="btn quiet" disabled={busy} onClick={() => void run(async () => { await set('stopped'); return 'Stopped.' })}>Stop</button> : null}
        {job.state === 'failed' || job.state === 'stopped' ? <button type="button" className="btn quiet" disabled={busy} onClick={() => void run(async () => { await set('waiting') })}>Try again</button> : null}
        {talks(job) ? <button type="button" className="btn quiet" aria-expanded={more} aria-label={`Talk about: ${job.request}`} onClick={() => setMore(!more)}>Talk</button> : null}
      </div>
      {more ? <Talk small museum={museum} job={job} onChanged={changed} /> : null}
    </article>
  )
}
