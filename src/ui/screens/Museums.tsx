'use client'
import { LookOnly } from '../shell/LookOnly'
import Link from 'next/link'
import { Fragment, useEffect, useState } from 'react'
import type { Batch, Change, LogEntry, MuseumCard, Page, Records, Story, Task } from '../../shared/types'
import { Icon } from '../controls/icons'
import { Seek } from '../shell/Seek'
import { Empty, Loaded, Wait } from '../controls/State'
import { api, path, words, type ApiError } from '../lib/api'
import { COLUMNS, columnOf } from '../lib/columns'
import { may, useMe } from '../lib/me'
import { recordHref, STATE, useManifest, useMuseums } from '../lib/museum'
import { href } from '../lib/pages'
import { byName, look } from '../../shared/order'
import { Pill } from '../controls/Select'
import { useToast } from '../controls/Toast'
import { useList } from '../lib/useList'
import { refresh } from '../lib/useGet'
import { MANY, NAME, Order, TIME, Usual, type Way } from '../shell/Order'
import { cssUrl, safeUrl } from '../lib/safeUrl'
import { useGet } from '../lib/useGet'
import { useNarrow } from '../controls/SidePanel'
import { inLanguage } from '../lib/value'
import { count, dateOf, when } from '../lib/when'
import { lastMuseum, rememberMuseum } from '../shell/last'
import { to } from '../lib/base'

/** Beside craft and state what it is sorted by, so that one sees why it stands where it stands. */
const say = (m: MuseumCard, sort?: string) => [m.craft, STATE[m.state], sort === 'changed' ? (m.changedAt ? 'changed ' + when(m.changedAt) : 'nothing changed here yet') : sort === 'made' ? m.made && 'made ' + dateOf(m.made) : sort === 'works' ? count(m.counts.records, 'record') : m.opened && 'opened ' + dateOf(m.opened)].filter(Boolean).join(', ')
const WAYS: Way[] = [{ key: 'opened', name: 'Opened', ...TIME }, { key: 'name', name: 'Name', ...NAME }, { key: 'changed', name: 'Last changed', ...TIME }, { key: 'made', name: 'Made', ...TIME }, { key: 'works', name: 'Records', ...MANY }], OWN: Way = { key: 'own', name: 'Own order' }
const STEP = 60

export function Museums() {
  const me = useMe()
  const got = useMuseums()
  const l = useList('museums', 'state craft')
  const [on, setOn] = useState<string | null>(null)
  const [most, setMost] = useState(STEP)
  useEffect(() => {
    if (on) rememberMuseum(on)
  }, [on])
  const makes = me.everywhere.includes('people')
  const phone = useNarrow()
  const all = got.data?.items ?? [], last = on ?? lastMuseum(all.map((m) => m.id)), chosen = all.find((m) => m.id === last) ?? all[0]
  const { sort, down, state, craft, q } = l.said, crafts = [...new Set(all.map((m) => m.craft).filter(Boolean))].sort(byName)
  // an order of one's own is offered to who can make one, and to all once there is one
  const arranges = me.everywhere.includes('settings') && all.length > 1
  return (
    <main id="page" className="page" tabIndex={-1}>
      <div className="cols">
        <section aria-label="Museums" className="stack" style={{ flex: '1 1 340px', maxWidth: 470, gap: 16 }}>
          <div className="line">
            <h1 className="grow">Museums</h1>
            {makes ? (
              <Link href={to('/new')} className="btn">
                <Icon name="plus" size={18} />New museum
              </Link>
            ) : null}
          </div>
          {/* the chosen one lies below the list on a telephone: its name and the way in stand above it */}
          {phone && chosen ? (
            <div className="line" style={{ flexWrap: 'nowrap' }}>
              <h2 className="grow wrap" aria-live="polite">{chosen.name}</h2>
              <Link href={href(chosen.id, 'today')} className="btn main">Open</Link>
            </div>
          ) : null}
          <div className="filters"><Seek label="Find a museum" hint="Name, craft or state" value={l.text} onText={l.type} />
            <Order ways={arranges || all.some((m) => m.place !== null) ? [...WAYS, OWN] : WAYS} begin="opened.down" list={l} />
            <Pill label="State" empty="Any state" value={state ?? ''} options={Object.entries(STATE).map(([value, label]) => ({ value, label: label[0].toUpperCase() + label.slice(1) }))} onPick={(v) => l.put({ state: v })} />
            {crafts.length > 1 || craft ? <Pill label="Craft" empty="Every craft" value={craft ?? ''} options={crafts.map((x) => ({ value: x, label: x }))} onPick={(v) => l.put({ craft: v })} /> : null}
            <Usual list={l} />
          </div>
          {sort === 'own' && arranges && chosen ? <Arrange all={all} m={chosen} /> : null}
          <Loaded got={got} what="Reading the museums">
            {({ items }) => {
              const list = look(items, { sort, down: !!down, state, craft, q })
              const id = on ?? lastMuseum(items.map((m) => m.id))
              if (!items.length)
                return (
                  <Empty title="No museum yet">
                    <p>{makes ? 'Make the first one with “New museum”.' : 'Nobody has given you a museum yet. Ask an owner to add your address.'}</p>
                  </Empty>
                )
              return (
                <>
                  <div role="group" aria-label="Choose a museum" className="pick">
                    {list.slice(0, most).map((m) => (
                      <button key={m.id} type="button" aria-pressed={m.id === id} style={{ minHeight: 80 }} onClick={() => setOn(m.id)}>
                        <span aria-hidden="true" className="pic" style={{ width: 84, height: 58, flex: 'none', borderRadius: 4, backgroundImage: cssUrl(m.picture) }} />
                        <span className="grow">
                          <span className="t">{m.name}</span>
                          <span className="s">{say(m, sort)}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                  {list.length > most ? (
                    <button type="button" className="btn" onClick={() => setMost(most + STEP)}>
                      Show more
                    </button>
                  ) : null}
                  <div role="status" className="mute small">
                    {list.length} of {items.length}.
                  </div>
                </>
              )
            }}
          </Loaded>
        </section>
        {chosen ? <Chosen m={chosen} phone={phone} /> : null}
      </div>
    </main>
  )
}
/** The owners' own order: the chosen museum goes one place up or down. Those without a place get the one they stand at. */
function Arrange({ all, m }: { all: MuseumCard[]; m: MuseumCard }) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const now = look(all, { sort: 'own' }), at = now.findIndex((x) => x.id === m.id)
  const move = async (by: 1 | -1) => {
    if (busy || !now[at + by]) return
    setBusy(true)
    const next = [...now]
    ;[next[at], next[at + by]] = [next[at + by], next[at]]
    try {
      for (const [i, x] of next.entries()) if (x.place !== i + 1) await api(path(['museums', x.id]), { method: 'PATCH', body: { place: i + 1 } })
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    refresh('/museums')
    setBusy(false)
  }
  return (
    <div className="line" role="group" aria-label={'Place of ' + m.name}>
      <span className="grow mute small" role="status">{m.name}: place {at + 1} of {now.length}.</span>
      <button type="button" className="btn" aria-disabled={busy || at <= 0} onClick={() => void move(-1)}>Up</button>
      <button type="button" className="btn" aria-disabled={busy || at >= now.length - 1} onClick={() => void move(1)}>Down</button>
    </div>
  )
}
/** What waits for somebody, and where it is done. */
export function jobsOf(c: MuseumCard['counts']): [number, string, string][] {
  return [
    [c.points, c.points === 1 ? 'fault to look at' : 'faults to look at', 'review'],
    [c.proposals, c.proposals === 1 ? 'proposal to decide' : 'proposals to decide', 'agents'],
    [c.drafts, c.drafts === 1 ? 'change ready to publish' : 'changes ready to publish', 'publishing'],
    [c.stories, c.stories === 1 ? 'story from a maker' : 'stories from makers', 'stories'],
    [c.tasks, c.tasks === 1 ? 'task open' : 'tasks open', 'tasks'],
  ]
}
function Chosen({ m, phone }: { m: MuseumCard; phone: boolean }) {
  const address = safeUrl(m.address, 'link')
  const jobs = jobsOf(m.counts)
  return (
    <section aria-label="The chosen museum" className="stack wide" style={{ flex: '2 1 480px' }}>
      <div className="pic" role="img" aria-label={m.picture ? m.name : m.name + ', no picture yet'} style={{ aspectRatio: '21 / 9', backgroundImage: cssUrl(m.picture), display: 'grid', placeItems: 'center' }}>
        {m.picture ? null : <span>No picture yet</span>}
      </div>
      <div className="line" style={{ gap: '12px 20px' }}>
        <div style={{ flex: '1 1 260px', minWidth: 0 }} aria-live="polite">
          <h2 style={{ fontSize: '2rem', lineHeight: 1.15 }}>{m.name}</h2>
          <div className="mute wrap">{address ? <a className="outside" href={address} target="_blank" rel="noreferrer">{address.replace(/^https?:\/\/|\/$/g, '')}<Icon name="out" size={16} /></a> : 'No address yet'}</div>
        </div>
        {phone ? null : <Link href={href(m.id, 'today')} className="btn main">
          Open
        </Link>}
        <Link href={href(m.id, 'review')} className="btn">
          Walk and review
        </Link>
      </div>
      {m.why ? <p className="mute">{m.why}</p> : null}
      {m.takeOff > 0 ? <div className="urgent line"><Icon name="warn" /><b className="grow">A maker took a story back. The site still needs somebody.</b><Link href={href(m.id, 'today')} className="btn danger main">See to it</Link></div> : null}
      <LookOnly museum={m.id} />
      {jobs.some(([n]) => n) ? (
        <div className="jobs">
          {jobs.filter(([n]) => n).map(([n, t, slug]) => (
            <Link key={slug} href={href(m.id, slug)} className="job">
              <span className="n num">{n}</span>
              <span>{t}</span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="mute">Nothing waits in this museum.</p>
      )}
      <div className="halves">
        <Latest museum={m.id} />
        <Who museum={m.id} />
        <Yes museum={m.id} />
        {m.ready ? <Ways m={m} /> : null}
      </div>
    </section>
  )
}
/** A heading and a few lines, each leading to where it is worked on. */
function Few({ title, got, none, all, quiet }: { /** Nothing to say: not even the heading. */ quiet?: boolean; title: string; got: { data: unknown; error: ApiError | null }; none: string; all: { key: string; to?: string; what: string; small: string }[] }) {
  if (quiet && !all.length) return null
  return (
    <section aria-label={title} className="few">
      <h3>{title}</h3>
      {got.error && !got.data ? <p className="mute">{got.error.message}</p> : !got.data ? <Wait /> : !all.length ? <p className="mute">{none}</p> : (
        <ul>
          {all.slice(0, 4).map((x) => (
            <li key={x.key}>
              {x.to ? <Link href={x.to} prefetch={false}><span className="t">{x.what}</span><span className="mute small">{x.small}</span></Link> : <><span className="t">{x.what}</span><span className="mute small">{x.small}</span></>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
export function Latest({ museum }: { museum: string }) {
  const got = useGet<Page<LogEntry>>(path(['log'], { museum, limit: 4 }))
  const out = useGet<Page<Batch>>(path(['museums', museum, 'batches'])).data?.items.find((b) => b.live)
  const all = (got.data?.items ?? []).map((e) => ({ at: e.at, key: e.id, what: e.line, small: `${e.agent ? `${e.agent}, for ${e.by || 'nobody named'}, ` : e.by ? e.by + ', ' : ''}${when(e.at)}${e.from === 'studio' ? ', in the museum’s own studio' : ''}` }))
  return <Few title="Latest changes" got={got} none="Nothing has been changed so far." all={[...(out ? [{ at: out.at, key: 'out', to: href(museum, 'publishing'), what: `On show: publication ${out.number}${out.note ? ', ' + out.note : ''}`, small: `${out.by}, ${when(out.at)}` }] : []), ...all].sort((a, b) => Date.parse(b.at ?? '') - Date.parse(a.at ?? '')).map(({ at: _at, ...x }) => x)} />
}
const pc = (n: number, of: number) => (of ? Math.floor((n / of) * 100) : 0)
/** The ways most people take, each with what is known of it. */
export function Ways({ m }: { m: MuseumCard }) {
  const me = useMe()
  const man = useManifest(m.id).data
  const t = man?.types.find((x) => x.many && !x.settingsOnly && x.fields.find((f) => f.path === x.titlePath)?.translations?.languages.length)
  const title = t?.fields.find((f) => f.path === t.titlePath)?.translations
  const langs = title?.languages.filter((l) => l !== 'en').slice(0, 3) ?? []
  return (
    <section aria-label="Go to" className="few">
      <h3>Go to</h3>
      <ul>
        <li>
          <Link href={href(m.id, 'content')}><span className="t">Content</span><span className="mute small">{count(m.counts.records, 'record')}</span></Link>
        </li>
        <li>
          <Link href={href(m.id, 'languages')}><span className="t">Languages</span>{t && title ? <span className="mute small">{t.plural} with a title: {langs.map((l, i) => <Fragment key={l}>{i ? ', ' : ''}<Share museum={m.id} type={t.id} path={inLanguage(title.path, l)} name={man?.languages.find((x) => x.id === l)?.name ?? l} /></Fragment>)}</span> : null}</Link>
        </li>
        {may(me, m.id, 'figures') ? (
          <li>
            <Link href={href(m.id, 'visitors')}><span className="t">Visitors</span><span className="mute small">Who came, and what they stopped at</span></Link>
          </li>
        ) : null}
      </ul>
    </section>
  )
}
function Share({ museum, type, path: p, name }: { museum: string; type: string; path: string; name: string }) {
  const all = useGet<Records>(path(['museums', museum, 'records'], { type, limit: 1 })).data?.total
  const none = useGet<Records>(path(['museums', museum, 'records'], { type, empty: p, limit: 1 })).data?.total
  return <>{name}{all !== undefined && none !== undefined ? ` ${pc(all - none, all)} %` : ''}</>
}
export function Who({ museum, quiet }: { museum: string; quiet?: boolean }) {
  const got = useGet<Page<Task>>(path(['museums', museum, 'tasks']))
  const open = (got.data?.items ?? []).filter((t) => t.who && columnOf(t) < COLUMNS.length - 1)
  return <Few quiet={quiet} title="Who works on what" got={got} none="No open task has a person." all={open.map((t) => ({ key: t.id, to: href(museum, 'tasks'), what: t.title, small: `${t.who}, ${COLUMNS[columnOf(t)].name.toLowerCase()}` }))} />
}
export function Yes({ museum, quiet }: { museum: string; quiet?: boolean }) {
  const works = may(useMe(), museum, 'works')
  const got = useGet<Page<Change>>(path(['museums', museum, 'changes'], { state: 'proposed', limit: 4 }))
  const told = useGet<Page<Story>>(works ? path(['museums', museum, 'stories'], { state: 'shown' }) : null).data?.items ?? []
  const all = [
    ...(got.data?.items ?? []).map((c) => ({ key: 'c' + c.id, to: recordHref(museum, c.type, c.item, c.exhibition), what: `${c.title}: ${c.label}`, small: `${c.agent ?? c.by} proposes, ${when(c.at)}` })),
    ...told.map((s) => ({ key: 's' + s.id, to: href(museum, 'stories'), what: s.title, small: 'Waits for the maker’s yes' })),
  ]
  return <Few quiet={quiet} title="Waits for a yes" got={got} none="Nothing waits for a yes." all={all} />
}
