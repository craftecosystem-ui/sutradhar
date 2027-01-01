'use client'
import { Beginning } from './content/look'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import type { Change, ChangesAnswer, Connection, Job, JobState, MyServices, Page, Services } from '../../shared/types'
import { SelectField, TextField } from '../controls/Field'
import { Icon } from '../controls/icons'
import { Refused, Wait } from '../controls/State'
import { Table } from '../controls/Table'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { takeBack } from '../lib/edits'
import { mayTakeBack, useDrafts, useMe } from '../lib/me'
import { recordHref, roomName, useManifest, useMuseumId } from '../lib/museum'
import { href } from '../lib/pages'
import { MINE, mineSaid, museumHas, OWN_KEYS } from '../lib/services'
import { refresh, useGet } from '../lib/useGet'
import { usePages } from '../lib/usePages'
import { Pill } from '../controls/Select'
import { Seek } from '../shell/Seek'
import { useList } from '../lib/useList'
import { NAME, Order, TIME, Usual } from '../shell/Order'
import { sayMade } from '../lib/made'
import { Pictured } from './guide/Described'
import { capital, count, when } from '../lib/when'
import { Held, StopAll } from '../shell/Stop'
import { Title } from '../shell/Title'
import { AllHeld } from './content/TakeOver'
import { useAsking } from './agents/Askers'
import { Routines } from './agents/Routines'
import { Talk, talks } from './agents/Talk'
import { fieldOf, sayAfter, sayBefore } from './Publishing'

const SAID: Record<JobState, string> = { waiting: 'waits for the agent', running: 'working', proposed: 'waits for you', done: 'done', failed: 'did not work', paused: 'paused', stopped: 'stopped' }
/** Proposals that wait say more than what the agent last told of itself. */
const sayJob = (j: Job, open: number) => (open && (j.state === 'waiting' || j.state === 'running') ? `${open} ${open === 1 ? 'waits' : 'wait'} for you` : SAID[j.state])
export function Agents() {
  const museum = useMuseumId()
  const url = useSearchParams()
  const router = useRouter()
  const toast = useToast()
  const m = useManifest(museum).data
  const about = url.get('type') && url.get('id') ? { type: url.get('type') as string, id: url.get('id') as string } : null
  const agents = useGet<{ items: Connection[] }>('/connections')
  const live = (agents.data?.items ?? []).filter((c) => !c.revoked)
  // the museum's own agent begins at once; the others come and ask
  const services = useGet<Services>(path(['museums', museum, 'services'])), paid = services.data
  const key = paid?.uses.find((u) => u.use === 'agent' && u.usable), money = paid?.money
  const mine = key?.pays === 'me', purse = useGet<MyServices>(mine ? MINE : null).data?.money
  const [who, setWho] = useState<'own' | 'mine' | ''>('')
  const asks = useAsking(museum), able = !!key && (mine || !!asks?.may)
  // until it is known who would do it, nothing begins: it would go to somebody else
  const unsure = (!paid && !services.error) || (!!key && !asks)
  const own = able && (who || 'own') === 'own'
  const [turn, setTurn] = useState(0)
  const asked = useList('jobs.' + museum, 'state', 'jobs'), { q = '', state = '', sort = '', down = '' } = asked.said
  const l = usePages<Job>(path(['museums', museum, 'jobs'], { q, state, sort, down }), turn)
  const props = useGet<Page<Change>>(path(['museums', museum, 'changes'], { state: 'proposed', limit: 500 }))
  const open = Map.groupBy(props.data?.items ?? [], (c) => c.job ?? '')
  const [ask, setAsk] = useState('')
  const [where, setWhere] = useState(about ? 'record' : '')
  const [busy, setBusy] = useState(false)
  const [plans, setPlans] = useState(false)
  const changed = useCallback(() => setTurn((n) => n + 1), [])
  const chosen = l.data?.find((j) => j.id === url.get('job')) ?? l.data?.[0]
  const working = !!l.data?.some((j) => j.state === 'waiting' || j.state === 'running')
  useEffect(() => {
    if (!working) return
    const t = setInterval(() => { if (document.visibilityState === 'visible') { setTurn((n) => n + 1); refresh(path(['museums', museum, 'changes'])) } }, 15_000)
    return () => clearInterval(t)
  }, [working, museum])
  // side by side where there is room; else the list, and a task in its place when it is pressed
  const picked = url.get('job') ?? ''
  const list = useRef<HTMLDivElement>(null), one = useRef<HTMLDivElement>(null), was = useRef(picked)
  useEffect(() => {
    if (was.current === picked) return
    if (picked && !list.current?.offsetParent) one.current?.focus()
    else if (!picked && !one.current?.offsetParent) list.current?.querySelector<HTMLElement>(`[data-job="${CSS.escape(was.current)}"]`)?.focus()
    was.current = picked
  }, [picked])
  const pick = (id: string) => {
    const n = new URLSearchParams(url)
    if (id) n.set('job', id)
    else n.delete('job')
    router[id && !picked ? 'push' : 'replace']('?' + n.toString(), { scroll: false })
  }
  const all = own && !!asks?.all && where === 'all'
  const start = async (e: FormEvent | null, trial = false) => {
    e?.preventDefault()
    if (!ask.trim() || unsure) return
    setBusy(true)
    try {
      const j = await api<Job>(path(['museums', museum, 'jobs']), { method: 'POST', body: { request: ask.trim(), where: where === 'record' ? about : where && where !== 'all' ? { room: where } : null, ...(own ? { own: true, ...(all ? { wide: true } : trial ? { trial } : {}) } : {}) } })
      setAsk('')
      setTurn((n) => n + 1)
      pick(j.id)
    } catch (x) {
      toast({ text: words(x), bad: true })
    }
    setBusy(false)
  }
  return (
    <>
      <Title
        right={
          <>
            <StopAll museum={museum} />
            <button type="button" className="btn" onClick={() => setPlans(true)}><Icon name="clock" size={18} />Planned jobs</button>
            <Link className="btn" href={href(museum, 'connections')}>
              Connections
            </Link>
          </>
        }
      >
        Agents
      </Title>
      <Held museum={museum} />
      {plans ? <Routines museum={museum} able={museumHas(key)} onClose={() => setPlans(false)} /> : null}
      <form className="line end panel" onSubmit={(e) => void start(e)}>
        <div style={{ flex: '3 1 320px' }}>
          <TextField grows label="What should be done" value={ask} maxLength={2000} placeholder="For example: shorter labels" onText={setAsk} />
        </div>
        <div style={{ flex: '1 1 160px' }}>
          <SelectField label="Where" value={where === 'all' && !all ? '' : where} empty="This museum" options={[...(own && asks?.all ? [{ value: 'all', label: 'All museums' }] : []), ...(about ? [{ value: 'record', label: 'The record you came from' }] : []), ...(m?.rooms ?? []).map((r) => ({ value: r.id, label: r.name }))]} onPick={setWhere} />
        </div>
        {able ? (
          <div style={{ flex: '1 1 160px' }}>
            <SelectField label="Who does it" value={own ? 'own' : 'mine'} options={[{ value: 'own', label: 'The museum’s own agent' }, { value: 'mine', label: 'An agent connected to me' }]} onPick={setWho} />
          </div>
        ) : null}
        <button type="submit" className="btn main" disabled={busy || unsure || !ask.trim()}>
          {busy ? 'One moment' : 'Start'}
        </button>
        {own && !all ? <button type="button" className="btn" disabled={busy || !ask.trim()} onClick={() => void start(null, true)}>Try it first</button> : null}
        {own ? (
          <p className="mute" style={{ flexBasis: '100%' }}>
            {mine ? <>{mineSaid(purse)} <Link href={OWN_KEYS}>Your own keys</Link>.</> : money?.limit === null ? <>It begins only once a limit for the month is set. <Link href={href(museum, 'connections')}>Set it</Link>.</> : `It begins at once, and is paid by use: ₹${money?.spent ?? 0} this month of ₹${money?.limit ?? 0}.${asks?.limit ? ` Of the ₹${asks.limit} a month that are yours, ₹${asks.spent ?? 0} are used.` : ''}${all ? '' : ' “Try it first” costs too, and only says what it would do.'}`}
            {all ? ' It looks into every museum, changes nothing, and answers here. Only owners of every museum see it.' : ''}
          </p>
        ) : live.length ? (
          <p className="mute" style={{ flexBasis: '100%' }}>
            The first of your connected agents that asks for work takes it: {live.map((c) => c.client).join(', ')}.
          </p>
        ) : null}
        {key && !mine && asks && !asks.may ? <p className="mute" style={{ flexBasis: '100%' }}>{asks.why}</p> : null}
        {!own && agents.data && !live.length ? (
          <p className="mute" style={{ flexBasis: '100%' }}>
            No agent is connected to you yet. What you write here waits until one is. <Link href={href(museum, 'connections')}>Connect one</Link>.
          </p>
        ) : null}
      </form>
      {l.data?.length || q || state ? (
        <div className="filters">
          <Seek label="Find a task" hint="Words of it, or an agent" value={asked.text} onText={asked.type} />
          <Pill label="State" value={state} empty="Any state" options={Object.entries(SAID).map(([value, label]) => ({ value, label: capital(label) }))} onPick={(v) => asked.put({ state: v })} />
          <Order ways={[{ key: 'made', name: 'Asked', ...TIME }, { key: 'changed', name: 'Last changed', ...TIME }, { key: 'name', name: 'What was asked', ...NAME }]} begin="made.down" list={asked} />
          <Usual list={asked} />
        </div>
      ) : null}
      {l.data ? (
        l.data.length ? (
          <div className="agent-tasks-room"><div className={'cols agent-tasks' + (picked ? ' picked' : '')}>
            <div ref={list} role="group" aria-label="Jobs" className="pick">
              {l.data.map((j) => (
                <button key={j.id} data-job={j.id} type="button" aria-pressed={j === chosen} onClick={() => pick(j.id)}>
                  <span>
                    <span className="t">{j.request}</span>
                    <span className="s">
                      {j.agent ?? (j.own ? 'The museum’s own agent' : 'No agent yet')}, {sayJob(j, open.get(j.id)?.length ?? 0)}{j.wide ? ', all museums' : ''}
                    </span>
                  </span>
                </button>
              ))}
              {l.next ? (
                <button type="button" disabled={l.busy} onClick={l.more}>
                  Show more
                </button>
              ) : null}
            </div>
            {chosen ? (
              <div ref={one} tabIndex={-1} className="its-task stack">
                <div className="back"><button type="button" className="btn" onClick={() => pick('')}><Icon name="back" size={18} />All tasks</button></div>
                <One key={chosen.id} museum={museum} job={chosen} turn={turn} onChanged={changed} />
              </div>
            ) : null}
          </div></div>
        ) : q || state ? (
          <p>No task fits.</p>
        ) : (
          <Beginning title="Nothing has been asked yet">An agent looks, and proposes. Nothing in the museum changes until you take its proposal and publish it.</Beginning>
        )
      ) : l.error ? (
        <Refused error={l.error} again={l.again} />
      ) : (
        <Wait what="Reading the jobs" />
      )}
      <AllHeld museum={museum} />
    </>
  )
}
function One({ museum, job, turn, onChanged }: { museum: string; job: Job; turn: number; onChanged: () => void }) {
  const toast = useToast()
  const m = useManifest(museum).data
  const me = useMe()
  const drafts = useDrafts(museum), may = useAsking(museum)?.may
  const l = usePages<Change>(path(['museums', museum, 'changes'], { job: job.id, state: 'proposed,draft,published,refused', limit: 200 }), turn)
  const [off, setOff] = useState<ReadonlySet<number>>(new Set())
  const [busy, setBusy] = useState(false)
  const open = (l.data ?? []).filter((c) => c.state === 'proposed')
  const on = open.filter((c) => !off.has(c.id)), rest = open.filter((c) => off.has(c.id))
  const inDraft = (l.data ?? []).filter((c) => c.state === 'draft' && mayTakeBack(me, c))
  const run = async (f: () => Promise<string>) => {
    setBusy(true)
    try {
      toast(await f())
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    refresh(path(['museums', museum]))
    refresh('/museums')
    drafts.again()
    onChanged()
    setBusy(false)
  }
  const set = (state: JobState) => api<Job>(path(['museums', museum, 'jobs', job.id]), { method: 'PATCH', body: { state } })
  const answer = (list: Change[], take: boolean) => api<ChangesAnswer>(path(['museums', museum, 'changes', 'decide']), { method: 'POST', body: { ids: list.map((c) => c.id), take } })
  /** The ticked ones into the draft, the others refused: one answer for all of them. */
  const both = () => run(async () => {
    await answer(on, true)
    await answer(rest, false)
    if (job.state === 'proposed') await set('done')
    setOff(new Set())
    return `${on.length} in your draft, ${rest.length} refused. Visitors see it when you publish.`
  })
  const decide = (take: boolean) => run(async () => {
    await answer(on, take)
    setOff(new Set())
    // everything decided: the job ends, or goes back to the agent
    // (the museum's own agent waits for a word: it does not begin again, and cost, by itself)
    if (job.state === 'proposed' && on.length === open.length && (take || !talks(job))) await set(take || job.kind || inDraft.length ? 'done' : 'waiting')
    return take ? 'In your draft. Visitors see it when you publish.' : job.kind || inDraft.length ? 'Refused. Nothing of it was changed.' : talks(job) ? 'Refused. Say below what it should do instead.' : 'Sent back. Say in the field above what to do instead.'
  })
  return (
    <section aria-label="The chosen job" className="stack">
      <div>
        <h2 className="wrap">{job.request}</h2>
        <div className="mute">
          {job.by}, {when(job.at)}. {capital(sayJob(job, open.length))}.{job.cost !== null ? ` Cost so far: ₹${job.cost}.` : ''}{job.wide ? ' About all museums: only owners of every museum see this.' : ''}
        </div>
      </div>
      {job.steps.length ? (
        <ol aria-live="polite">
          {job.steps.map((s, i) => (
            <li key={i} className="wrap">
              {s.text}
            </li>
          ))}
        </ol>
      ) : null}
      {talks(job) ? <Talk museum={museum} job={job} onChanged={onChanged} /> : null}
      {l.error ? <Refused error={l.error} again={l.again} /> : null}
      {l.data?.length ? (
        <Table
          label="Proposals"
          rows={l.data}
          id={(c) => String(c.id)}
          title={(c) => `${c.label} of ${c.title}`}
          minWidth={680}
          onEnd={l.more}
          chosen={new Set(on.map((c) => String(c.id)))}
          onChosen={(s) => setOff(new Set(open.filter((c) => !s.has(String(c.id))).map((c) => c.id)))}
          columns={[
            { key: 'w', head: 'Where', cell: (c) => <Link className="rowlink" prefetch={false} href={recordHref(museum, c.type, c.item, c.exhibition)}>{c.title || c.item}</Link> },
            { key: 'f', head: 'What', width: '9rem', cell: (c) => <>{c.label || 'The whole record'}{c.made ? <span className="mute small"><br />{sayMade(c.made)}</span> : null}{c.why ? <span className="mute small"><br />{c.why}</span> : null}</> },
            { key: 'n', head: 'Now', width: '18%', cell: (c) => <span className="mute clip">{sayBefore(c, fieldOf(m, c.type, c.path))}</span> },
            { key: 'p', head: 'Proposal', cell: (c) => <><Pictured museum={museum} m={m} c={c} /><span className={c.made?.how === 'translation' || c.made?.how === 'description' ? 'wrap' : 'clip'}>{sayAfter(c, fieldOf(m, c.type, c.path))}</span></> },
            { key: 's', head: 'State', width: '7.5rem', cell: (c) => (c.stale ? 'Overtaken' : { proposed: 'Waits', draft: 'In the draft', published: 'Published', refused: 'Sent back', undone: 'Taken back' }[c.state]) },
          ]}
        />
      ) : null}
      <div className="line">
        {open.length ? (
          <>
            <button type="button" className="btn main" disabled={busy || !on.length} onClick={() => void decide(true)}>
              {on.length === open.length ? 'Take into my draft' : `Take ${on.length} into my draft`}
            </button>
            <button type="button" className="btn" disabled={busy || !on.length} onClick={() => void decide(false)}>
              {rest.length && on.length ? `Not these ${on.length}` : 'Not like this'}
            </button>
            {rest.length && on.length ? <button type="button" className="btn" disabled={busy} onClick={() => void both()}>Take {on.length}, refuse the other {rest.length}</button> : null}
          </>
        ) : null}
        {inDraft.length ? (
          <button type="button" className="btn" disabled={busy} onClick={() => void run(async () => { await takeBack(museum, inDraft); return `${count(inDraft.length, 'change')} taken back out of the draft.` })}>
            Take it back
          </button>
        ) : null}
        {l.data?.[0] ? (
          <Link className="btn" href={recordHref(museum, l.data[0].type, l.data[0].item, l.data[0].exhibition)}>
            Do it by hand
          </Link>
        ) : null}
        {(job.state === 'running') && !job.own && !job.kind && l.data?.length && !open.length ? <button type="button" className="btn" disabled={busy} onClick={() => void run(async () => { await set('proposed'); await set('done'); return 'The job is done.' })}>That was all</button> : null}
        {job.state === 'waiting' || job.state === 'running' ? (
          <button type="button" className="btn danger" disabled={busy} onClick={() => void run(async () => { await set('stopped'); return 'Stopped.' })}>
            Stop
          </button>
        ) : null}
        {(job.state === 'failed' || job.state === 'stopped') && (!talks(job) || may) ? (
          <button type="button" className="btn" disabled={busy} onClick={() => void run(async () => { await set('waiting'); return 'It waits for an agent again.' })}>
            Let it try again
          </button>
        ) : null}
        {job.state === 'proposed' && !open.length ? (
          <button type="button" className="btn" disabled={busy} onClick={() => void run(async () => { await set('done'); return 'Done.' })}>
            It is done
          </button>
        ) : null}
        <div role="status" className="mute">
          {open.length ? 'Nothing is changed until you decide.' : ''}
          {roomName(m, (job.where as { room?: string } | null)?.room) ? ` About: ${roomName(m, (job.where as { room?: string }).room)}.` : ''}
        </div>
      </div>
    </section>
  )
}
