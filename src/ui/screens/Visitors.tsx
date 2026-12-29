'use client'
import { Beginning } from './content/look'
import { Pill } from '../controls/Select'
import { LookOnly, useLookOnly } from '../shell/LookOnly'
import Link from 'next/link'
import { useState } from 'react'
import { Bin } from './Bin'
import type { Enquiry, Figures, VisitorComment, VisitorPrint } from '../../shared/types'
import type { Manifest } from '../../shared/manifest'
import { Sure } from '../controls/Dialog'
import { LongField, Segments, SelectField } from '../controls/Field'
import { Loaded, Refused, Wait } from '../controls/State'
import { Table } from '../controls/Table'
import { Tabs, tabId } from '../controls/Tabs'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { download, toCsv } from '../lib/csv'
import { may, useMe } from '../lib/me'
import { recordHref, useManifest, useMuseumId, useMuseums } from '../lib/museum'
import { href } from '../lib/pages'
import { cssUrl } from '../lib/safeUrl'
import { useGet } from '../lib/useGet'
import { usePages } from '../lib/usePages'
import { Seek } from '../shell/Seek'
import { useList } from '../lib/useList'
import { NAME, Order, TIME, Usual } from '../shell/Order'
import { count, stay, when } from '../lib/when'
import { Title } from '../shell/Title'
import { boxOf, outlineOf } from './RoomPlan'

const PANEL = 'visitors'
type Part = 'figures' | 'comments' | 'prints' | 'enquiries'
export function Visitors() {
  const museum = useMuseumId()
  const me = useMe()
  const sees = may(me, museum, 'figures')
  const shop = may(me, museum, 'shop')
  const tabs = [...(sees ? [{ value: 'figures' as Part, label: 'Figures' }, { value: 'comments' as Part, label: 'Comments' }, { value: 'prints' as Part, label: 'Their prints' }] : []), ...(shop ? [{ value: 'enquiries' as Part, label: 'Orders and enquiries' }] : [])]
  const [part, setPart] = useState<Part>(tabs[0]?.value ?? 'figures')
  const [turn, setTurn] = useState(0)
  if (!tabs.length)
    return (
      <>
        <Title>Visitors</Title>
        <LookOnly museum={museum} />
        <p>Your role does not include the visitors’ figures. An owner can change that.</p>
      </>
    )
  return (
    <>
      <Title right={<Bin museum={museum} kinds={['comment', 'print', 'enquiry']} onBack={() => setTurn((n) => n + 1)} />}>Visitors</Title>
      <LookOnly museum={museum} />
      <Tabs label="What" panelId={PANEL} tabs={tabs} value={part} onPick={setPart} />
      <div id={PANEL} role="tabpanel" aria-labelledby={tabId(PANEL, part)} className="stack" key={museum + part + turn}>
        {part === 'figures' ? <Numbers museum={museum} /> : part === 'comments' ? <Comments museum={museum} /> : part === 'prints' ? <Prints museum={museum} /> : <Enquiries museum={museum} />}
      </div>
    </>
  )
}
function Numbers({ museum }: { museum: string }) {
  const [days, setDays] = useState('30')
  const [other, setOther] = useState('')
  const me = useMe()
  const museums = useMuseums()
  const m = useManifest(museum).data
  const got = useGet<Figures>(path(['museums', museum, 'figures'], { days }))
  const than = useGet<Figures>(other ? path(['museums', other, 'figures'], { days }) : null)
  const [on, setOn] = useState('')
  const name = (id: string) => museums.data?.items.find((x) => x.id === id)?.name ?? id
  const save = (f: Figures) => download(`${museum}-visitors-${days}-days.csv`, toCsv([['what', 'id', 'name', 'visits or times opened', 'seconds'], ['museum', museum, name(museum), String(f.visits), String(f.usualStay)], ...f.days.map((d) => ['day', d.day, d.day, String(d.visits), '']), ...f.rooms.map((r) => ['room', r.id, r.name, String(r.visits), String(r.stay)]), ...f.works.map((w) => [w.type, w.id, w.title, String(w.opened), String(w.looked)])]))
  return (
    <>
      <div className="filters">
        <Segments label="Time" value={days} options={[{ value: '7', label: '7 days' }, { value: '30', label: '30 days' }, { value: '90', label: '90 days' }, { value: '365', label: 'Year' }]} onPick={setDays} />
        <Pill label="Beside" value={other} empty="No other museum" options={(museums.data?.items ?? []).filter((x) => x.id !== museum && x.ready && may(me, x.id, 'figures')).map((x) => ({ value: x.id, label: x.name }))} onPick={setOther} />
        <button type="button" className="btn" disabled={!got.data} onClick={() => got.data && save(got.data)}>
          Export the figures
        </button>
      </div>
      <Loaded got={got} what="Counting the visits">
        {(f) => {
          const room = f.rooms.find((r) => r.id === on)
          return (
            <>
              <p style={{ fontSize: '1.125rem' }}>
                <b>{count(f.visits, 'visit')}</b>
                {f.visits ? `, usually ${stay(f.usualStay)} long` : ' were counted in this time'}.
                {than.data ? ` ${name(other)}: ${count(than.data.visits, 'visit')}${than.data.visits ? `, usually ${stay(than.data.usualStay)}` : ''}.` : than.error ? ` ${name(other)}: ${than.error.message}` : ''}
              </p>
              {f.visits ? (
                <>
                  <Days f={f} />
                  <div className="cols">
                    {m?.rooms.length ? <Heat m={m} f={f} on={on} /> : null}
                    <section aria-label="Rooms" className="side stack" style={{ maxWidth: 520 }}>
                      <Table label="Rooms" rows={f.rooms} id={(r) => r.id} title={(r) => r.name} minWidth={300} tight columns={[{ key: 'r', head: 'Room', cell: (r) => <button type="button" className="word" aria-pressed={r.id === on} onClick={() => setOn(r.id === on ? '' : r.id)}>{r.name}</button> }, { key: 'v', head: 'Visits', number: true, cell: (r) => r.visits }, { key: 's', head: 'Usual stay', number: true, cell: (r) => (r.stay ? stay(r.stay) : 'Not measured') }]} />
                      <div role="status">{room ? `${room.name}: ${count(room.visits, 'visit')}, that is ${Math.round((room.visits / f.visits) * 100)} of 100 visitors.` : ''}</div>
                      {room && m?.rooms.some((r) => r.id === room.id) ? (
                        <div>
                          <Link className="btn" href={`${href(museum, 'plan')}?room=${encodeURIComponent(room.id)}`}>
                            Open this room
                          </Link>
                        </div>
                      ) : null}
                    </section>
                  </div>
                  {f.works.length ? (
                    <section aria-labelledby="wk" className="stack">
                      <h2 id="wk">Works looked at longest</h2>
                      <Table label="Works" rows={f.works} id={(w) => w.type + '/' + w.id} title={(w) => w.title} tight columns={[{ key: 'w', head: 'Work', cell: (w) => (m?.types.some((t) => t.id === w.type) ? <Link className="rowlink" prefetch={false} href={recordHref(museum, w.type, w.id)}>{w.title}</Link> : w.title) }, { key: 'o', head: 'Opened', number: true, cell: (w) => w.opened }, { key: 'l', head: 'Looked at, all together', number: true, cell: (w) => stay(w.looked) }]} />
                    </section>
                  ) : null}
                </>
              ) : null}
              <p className="mute small">Only visitors who agreed to be counted are in these figures.</p>
            </>
          )
        }}
      </Loaded>
    </>
  )
}
/** Visits by day: thin bars from one line, the largest and the last named; the table beside it says every number. */
function Days({ f }: { f: Figures }) {
  const most = Math.max(1, ...f.days.map((d) => d.visits))
  const best = f.days.find((d) => d.visits === most)
  const w = 100 / f.days.length
  return (
    <figure style={{ margin: 0 }} className="stack tight">
      <svg viewBox="0 0 100 24" preserveAspectRatio="none" role="img" aria-label={`Visits by day, from ${f.days[0]?.day} to ${f.days.at(-1)?.day}. Most: ${most} on ${best?.day}.`} style={{ width: '100%', height: 120 }}>
        {f.days.map((d, i) => (
          <rect key={d.day} x={i * w + w * 0.12} y={24 - (d.visits / most) * 23} width={w * 0.76} height={(d.visits / most) * 23} fill="var(--accent)">
            <title>{`${d.day}: ${d.visits}`}</title>
          </rect>
        ))}
        <rect x={0} y={23.85} width={100} height={0.15} fill="var(--edge)" />
      </svg>
      <figcaption className="mute small line" style={{ justifyContent: 'space-between' }}>
        <span>{f.days[0]?.day}</span>
        <span>
          Most: {most} on {best?.day}
        </span>
        <span>{f.days.at(-1)?.day}</span>
      </figcaption>
      <details>
        <summary>Every day in numbers</summary>
        <div className="tablebox" style={{ maxHeight: 280, overflow: 'auto' }} role="region" aria-label="Visits by day" tabIndex={0}>
          <table className="table tight">
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col" className="n">Visits</th>
              </tr>
            </thead>
            <tbody>
              {f.days.map((d) => (
                <tr key={d.day}>
                  <th scope="row">{d.day}</th>
                  <td className="n">{d.visits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  )
}
/** The rooms, the darker the more visits. */
function Heat({ m, f, on }: { m: Manifest; f: Figures; on: string }) {
  const [x0, z0, x1, z1] = boxOf(m.rooms)
  const most = Math.max(1, ...f.rooms.map((r) => r.visits))
  const s = Math.max(x1 - x0, z1 - z0) / 100
  return (
    <figure className="main stack tight" style={{ margin: 0 }}>
      <svg viewBox={`${x0} ${z0} ${x1 - x0} ${z1 - z0}`} role="img" aria-label="Plan of the rooms. The darker a room, the more visits. The table says the numbers." style={{ width: '100%', maxHeight: '64dvh', background: 'var(--soft)', borderRadius: 8 }}>
        {m.rooms.map((r) => {
          const v = f.rooms.find((x) => x.id === r.id)?.visits ?? 0
          return (
            <path key={r.id} d={outlineOf(r)} fill="#2340b8" fillOpacity={v ? 0.12 + (v / most) * 0.68 : 0} stroke={r.id === on ? '#b45309' : '#565c68'} strokeWidth={s * (r.id === on ? 0.8 : 0.25)}>
              <title>{`${r.name}: ${v}`}</title>
            </path>
          )
        })}
      </svg>
      <figcaption className="mute small">The darker a room, the more visits.</figcaption>
    </figure>
  )
}

/** Something of a visitor: changed at once, not with the next publication. */
function useActs(again: () => void) {
  const toast = useToast()
  const [busy, setBusy] = useState('')
  return {
    busy,
    act: async (id: string, f: () => Promise<unknown>, said: string) => {
      setBusy(id)
      try {
        await f()
        toast(said)
        again()
      } catch (e) {
        toast({ text: words(e), bad: true })
      }
      setBusy('')
    },
  }
}
const Foot = ({ l, none }: { l: { data: unknown[] | undefined; next: string | null; busy: boolean; more: () => void; error: import('../lib/api').ApiError | null; again: () => void }; none: string }) => (
  <>
    {l.error ? <Refused error={l.error} again={l.again} /> : !l.data ? <Wait /> : !l.data.length ? <Beginning title={none.replace(/\.$/, '')}>What visitors leave stands here as soon as it comes.</Beginning> : null}
    {l.next ? (
      <div>
        <button type="button" className="btn" disabled={l.busy} onClick={l.more}>
          Show more
        </button>
      </div>
    ) : null}
  </>
)
function Comments({ museum }: { museum: string }) {
  const me = useMe()
  const list = useList('comments.' + museum, 'hidden', 'comments'), { q = '', hidden = '', sort = '', down = '' } = list.said
  const l = usePages<VisitorComment>(path(['museums', museum, 'comments'], { hidden, q, sort, down }))
  const { busy, act } = useActs(l.again)
  const [ask, setAsk] = useState<VisitorComment | null>(null)
  const look = useLookOnly(museum)
  const decides = may(me, museum, 'publish') && !look
  const at = (c: VisitorComment) => path(['museums', museum, 'comments', c.id])
  return (
    <>
      <div className="filters">
        <Seek label="Find a comment" hint="Name, or words of it" value={list.text} onText={list.type} />
        <Pill label="Show" value={hidden} empty="All comments" options={[{ value: '0', label: 'Seen by visitors' }, { value: '1', label: 'Hidden' }]} onPick={(v) => list.put({ hidden: v })} />
        <Order ways={[{ key: 'made', name: 'Written', ...TIME }, { key: 'name', name: 'Name', ...NAME }]} begin="made.down" list={list} />
        <Usual list={list} />
      </div>
      <div className="rows">
        {l.data?.map((c) => (
          <article key={c.id} className="line" style={{ padding: '14px 0', alignItems: 'flex-start' }}>
            <div className="grow" style={{ flexBasis: 280 }}>
              <div className="wrap" style={{ whiteSpace: 'pre-wrap' }}>{c.text}</div>
              <div className="mute small wrap">
                {c.name}
                {c.email ? `, ${c.email}` : ''}, {when(c.at)}. {c.about ? `About ${c.about.id}.` : 'In the guestbook.'} {c.hidden ? 'Hidden.' : ''}
              </div>
            </div>
            {decides ? (
              <>
                <button type="button" className="btn small" disabled={busy === c.id} aria-label={`${c.hidden ? 'Show' : 'Hide'} the comment by ${c.name}`} onClick={() => void act(c.id, () => api(at(c), { method: 'PATCH', body: { hidden: !c.hidden } }), c.hidden ? 'Visitors see it again.' : 'Hidden from visitors at once.')}>
                  {c.hidden ? 'Show' : 'Hide'}
                </button>
                <button type="button" className="btn small danger" disabled={busy === c.id} aria-label={'Delete the comment by ' + c.name} onClick={() => setAsk(c)}>
                  Delete
                </button>
              </>
            ) : null}
          </article>
        ))}
      </div>
      <Foot l={l} none={q || hidden ? 'No comment fits.' : 'No comments.'} />
      {ask ? <Sure title={`Put the comment by ${ask.name} in the bin?`} yes="Put in the bin" danger onClose={() => setAsk(null)} onYes={async () => { await api(at(ask), { method: 'DELETE' }); l.again() }}><p>Visitors no longer see it. It can be put back from the bin.</p></Sure> : null}
    </>
  )
}
const PRINT = { pending: 'Waits', approved: 'On the wall', rejected: 'Not shown' }
function Prints({ museum }: { museum: string }) {
  const me = useMe()
  // those that wait are shown first; “all” is what was chosen instead
  const list = useList('prints.' + museum, 'status', 'prints'), { q = '', status = 'pending', sort = '', down = '' } = list.said, which = status === 'all' ? '' : status
  const l = usePages<VisitorPrint>(path(['museums', museum, 'prints'], { status: which, q, sort, down }))
  const { busy, act } = useActs(l.again)
  const [ask, setAsk] = useState<VisitorPrint | null>(null)
  const look = useLookOnly(museum)
  const decides = may(me, museum, 'publish') && !look
  const at = (p: VisitorPrint) => path(['museums', museum, 'prints', p.id])
  const set = (p: VisitorPrint, status: VisitorPrint['status'], said: string) => act(p.id, () => api(at(p), { method: 'PATCH', body: { status } }), said)
  return (
    <>
      <div className="filters">
        <Seek label="Find a print" hint="Name or motif" value={list.text} onText={list.type} />
        <Pill label="Show" value={which} empty="All prints" options={Object.entries(PRINT).map(([value, label]) => ({ value, label }))} onPick={(v) => list.put({ status: v === 'pending' ? '' : v || 'all' })} />
        <Order ways={[{ key: 'made', name: 'Sent', ...TIME }, { key: 'name', name: 'Name', ...NAME }, { key: 'kind', name: 'Motif', ...NAME }]} begin="made.down" list={list} />
        <Usual list={list} />
      </div>
      <div className="cards" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))', gap: 24 }}>
        {l.data?.map((p) => (
          <article key={p.id} className="stack tight">
            <div className="pic" role="img" aria-label={`A print${p.name ? ' by ' + p.name : ''}${p.motif ? ', ' + p.motif : ''}`} style={{ aspectRatio: '1', backgroundImage: cssUrl(p.url), backgroundSize: 'contain', backgroundRepeat: 'no-repeat' }} />
            <div className="bold wrap">{p.name || 'No name'}</div>
            <div className="mute small wrap">
              {p.motif ? p.motif + ', ' : ''}
              {when(p.at)}. {PRINT[p.status]}
              {p.reviewedBy ? ` (${p.reviewedBy})` : ''}
            </div>
            {decides ? (
              <div className="line">
                {p.status !== 'approved' ? <button type="button" className="btn small main" disabled={busy === p.id} aria-label={`Put the print by ${p.name || 'nobody named'} on the wall`} onClick={() => void set(p, 'approved', 'It hangs on the wall now.')}>Put on the wall</button> : null}
                {p.status !== 'rejected' ? <button type="button" className="btn small" disabled={busy === p.id} aria-label={`Do not show the print by ${p.name || 'nobody named'}`} onClick={() => void set(p, 'rejected', 'It is not shown.')}>Do not show</button> : null}
                <button type="button" className="btn small danger" disabled={busy === p.id} aria-label={`Delete the print by ${p.name || 'nobody named'}`} onClick={() => setAsk(p)}>Delete</button>
              </div>
            ) : null}
          </article>
        ))}
      </div>
      <Foot l={l} none={q ? 'No print fits.' : which === 'pending' ? 'No print waits.' : 'No prints.'} />
      {ask ? <Sure title="Put this print in the bin?" yes="Put in the bin" danger onClose={() => setAsk(null)} onYes={async () => { await api(at(ask), { method: 'DELETE' }); l.again() }}><p>It can be put back from the bin.</p></Sure> : null}
    </>
  )
}
const ENQUIRY = { new: 'New', answered: 'Answered', closed: 'Closed' }
function Enquiries({ museum }: { museum: string }) {
  const list = useList('enquiries.' + museum, 'state', 'enquiries'), { q = '', state = '', sort = '', down = '' } = list.said
  const l = usePages<Enquiry>(path(['museums', museum, 'enquiries'], { state, q, sort, down }))
  return (
    <>
      <div className="filters">
        <Seek label="Find an order or enquiry" hint="Name, number or words" value={list.text} onText={list.type} />
        <Pill label="Show" value={state} empty="All" options={Object.entries(ENQUIRY).map(([value, label]) => ({ value, label }))} onPick={(v) => list.put({ state: v })} />
        <Order ways={[{ key: 'made', name: 'Sent', ...TIME }, { key: 'changed', name: 'Last changed', ...TIME }, { key: 'name', name: 'Name', ...NAME }]} begin="made.down" list={list} />
        <Usual list={list} />
      </div>
      {l.data?.map((e) => <OneEnquiry key={e.id + e.updatedAt} museum={museum} e={e} again={l.again} />)}
      <Foot l={l} none={q || state ? 'No order and no enquiry fits.' : 'No orders and no enquiries.'} />
    </>
  )
}
function OneEnquiry({ museum, e, again }: { museum: string; e: Enquiry; again: () => void }) {
  const { busy, act } = useActs(again)
  const look = useLookOnly(museum)
  const [note, setNote] = useState(e.note)
  const [sure, setSure] = useState(false)
  const at = path(['museums', museum, 'enquiries', e.id])
  const patch = (body: Partial<Enquiry>, said: string) => act(e.id, () => api(at, { method: 'PATCH', body: { ...body, updatedAt: e.updatedAt } }), said)
  const things = Array.isArray(e.items) ? e.items : []
  return (
    <details className="entry">
      <summary>
        <span className="grow wrap">
          {e.ref}: {e.name}
        </span>
        <span className="mute small">
          {ENQUIRY[e.state]}, {when(e.at)}
        </span>
      </summary>
      <div className="stack">
        <p className="wrap" style={{ whiteSpace: 'pre-wrap' }}>{e.message || 'No message.'}</p>
        <p className="wrap">
          {e.purpose}. <a className="btn small" href={'mailto:' + encodeURIComponent(e.email)}>{e.email}</a>
          {e.phone ? `, ${e.phone}` : ''}
        </p>
        {things.length ? (
          <ul>
            {things.map((t, i) => {
              const o = (typeof t === 'object' && t !== null && !Array.isArray(t) ? t : {}) as Record<string, unknown>
              return (
                <li key={i} className="wrap">
                  {String(o.title ?? o.name ?? o.id ?? 'A piece')}
                  {o.qty !== undefined || o.quantity !== undefined ? `, ${String(o.qty ?? o.quantity)}` : ''}
                </li>
              )
            })}
          </ul>
        ) : null}
        <LongField label="Note for the team" value={note} maxLength={4000} readOnly={!!look} onText={setNote} />
        {look ? null : <div className="line end">
          <SelectField label="State" value={e.state} options={Object.entries(ENQUIRY).map(([value, label]) => ({ value: value as Enquiry['state'], label }))} onPick={(state) => void patch({ state }, 'Kept.')} />
          <button type="button" className="btn" disabled={busy === e.id || note === e.note} onClick={() => void patch({ note }, 'The note is kept.')}>
            Keep the note
          </button>
          <button type="button" className="btn danger" onClick={() => setSure(true)}>
            Delete
          </button>
        </div>}
        {sure ? <Sure title={`Put ${e.ref} in the bin?`} yes="Put in the bin" danger onClose={() => setSure(false)} onYes={async () => { await api(at, { method: 'DELETE' }); again() }}><p>The visitor’s name, address and message stay with it in the bin. To erase what one person left, use Visitors’ data on System.</p></Sure> : null}
      </div>
    </details>
  )
}
