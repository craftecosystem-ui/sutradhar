'use client'
/** A record beside its list: seen, read and changed without leaving. The arrows go to the next one; the whole editor is one press away. */
import Link from 'next/link'
import { useId, useState, type ReactNode } from 'react'
import { type Language, GROUPS, type ContentType, type Field, type Manifest } from '../../../shared/manifest'
import type { Records, Version } from '../../../shared/types'
import { Refused } from '../../controls/State'
import { FieldControl } from '../../fields/FieldControl'
import { useRecord, type OneRecord } from '../../fields/useRecord'
import { useSayAbout } from '../../lib/about'
import { sayClash } from '../../lib/clash'
import { StepButtons } from '../../fields/StepButtons'
import { path } from '../../lib/api'
import { needs } from '../../lib/fields'
import { sayMade } from '../../lib/made'
import { Remarks } from '../Remarks'
import { HeldBy, TakeOver } from './TakeOver'
import { may, useMe } from '../../lib/me'
import { recordHref, roomName } from '../../lib/museum'
import { href } from '../../lib/pages'
import { safeUrl } from '../../lib/safeUrl'
import { useGet } from '../../lib/useGet'
import { applies, at, say } from '../../lib/value'
import { when } from '../../lib/when'
import { setAgent, useAgent } from '../../shell/agent'
import { Icon } from '../../controls/icons'
import { useToast } from '../../controls/Toast'
import { inOther, PickBeside, Two, useBeside } from '../../fields/Beside'
import { FilePicker } from '../../fields/FilePicker'
import { SidePanel, useNarrow } from '../../controls/SidePanel'
import { useSide } from '../../shell/side'
import { altFields } from '../../lib/describe'
import { DescribePart, Pictured } from '../guide/Described'
import { GuidePart, spoken } from '../guide/GuidePart'
import { History } from '../editor-parts'
import { PublishThis } from './PublishThis'
import { StateChip } from './look'

const FIRST = 5
const plain = (f: Field) => !f.path.includes('[]') && !f.path.includes('*') && f.path !== 'id'
/** What people change most: the title, the text beside the work, what must be there, then the first of the label; who made the model only below. */
export function firstFields(t: ContentType, item: unknown): Field[] {
  const all = t.fields.filter((f) => plain(f) && applies(f, item))
  const credit = (f: Field) => /^credit/i.test(f.label)
  const early = [...all.filter((f) => f.path === t.titlePath), ...[...all.filter((f) => f.group === 'Words' && f.control === 'longtext'), ...all.filter((f) => f.group === 'Words' && f.control === 'text' && f.path !== t.titlePath)].slice(0, 1), ...all.filter((f) => f.required && f.path !== t.picturePath), ...all.filter((f) => f.group === 'Label' && !credit(f) && f.path !== t.picturePath && ['text', 'longtext', 'choice', 'number', 'room', 'item'].includes(f.control))]
  return [...new Set(early)].slice(0, FIRST)
}
export function RecordPanel({ museum, m, t, id, exhibition, place, twin, alone, onStep, onClose, onChanged }: { museum: string; m: Manifest; t: ContentType; id: string; exhibition: string | null; /** Its place in the list: "3 of 41". */ place?: { at: number; of: number }; twin?: { at: number; of: number }; /** It is not in the list beside it. */ alone?: boolean; onStep?: (by: 1 | -1) => void; onClose: () => void; onChanged: () => void }) {
  const r = useRecord(museum, m, t, id, exhibition)
  const title = r.rec ? r.title : ''
  useSayAbout(r.rec ? { museum, type: t.id, id, title, exhibition } : null)
  const whole = recordHref(museum, t.id, id, exhibition)
  const drafts = r.rec?.changes.filter((c) => c.state === 'draft') ?? [], changed = !!r.rec && r.edits.length + drafts.length > 0
  // the part of the editor in which the last change was made is open beside the museum
  const field = r.edits.at(-1)?.path || drafts.reduce((a, c) => (c.id > a.id ? c : a), { id: 0, path: '' }).path
  const into = useSide()
  const phone = useNarrow()
  const [agent] = useAgent()
  // on a telephone the agent takes the whole page; the sheet comes back when it goes
  if (phone && agent) return null
  return (
    <SidePanel
      into={into}
      title={<>{t.name}{place ? <span className="s num"> {place.at} of {place.of}</span> : null}</>}
      onClose={onClose}
      onStep={onStep && place ? onStep : undefined}
      acts={<Link href={whole} className="btn quiet small"><Icon name="expand" size={16} />Open whole</Link>}
      foot={changed ? <>{m.address && m.links.some((l) => l.opens === t.id || (l.opens === 'room' && (t.standPath || t.roomPath))) ? <Link className="btn" href={whole + (whole.includes('?') ? '&' : '?') + 'see=museum' + (field ? '&field=' + encodeURIComponent(field) : '')}>See it in the museum</Link> : null}<PublishThis museum={museum} type={t.id} id={id} exhibition={exhibition} main={phone} /></> : undefined}
    >
      {r.rec ? <Body key={`${exhibition}/${id}`} museum={museum} m={m} t={t} r={r} id={id} exhibition={exhibition} twin={twin} alone={alone} onChanged={onChanged} /> : r.got.error ? <Refused error={r.got.error} again={r.got.again} /> : <Bones />}
    </SidePanel>
  )
}
const Bones = () => (
  <div className="side-body" role="status" aria-label="Reading the record">
    <span className="bone" style={{ aspectRatio: '4 / 3' }} />
    <span className="bone" style={{ height: 28, width: '70%' }} />
    {[0, 1, 2].map((i) => <span key={i} className="bone" style={{ height: 56 }} />)}
  </div>
)
function Body({ museum, m, t, r, id, exhibition, twin: told, alone, onChanged }: { twin?: { at: number; of: number }; alone?: boolean; museum: string; m: Manifest; t: ContentType; r: OneRecord; id: string; exhibition: string | null; onChanged: () => void }) {
  const me = useMe()
  const rec = r.rec!
  // the first fields stay the same while one types, though a choice may bring others
  const [first] = useState(() => firstFields(t, r.item).map((f) => f.path))
  const [touched, setTouched] = useState<ReadonlySet<string>>(new Set())
  const [old, setOld] = useState(false)
  const [picks, setPicks] = useState(false)
  const beside = useBeside(museum, m, t)
  // the list has not come to it, so its number among those of the same name is asked for
  const mine = useGet<Records>(alone && t.many ? path(['museums', museum, 'records'], { type: t.id, q: id, exhibition, limit: 50 }) : null).data, twin = told ?? mine?.items.find((x) => x.id === id)?.twin
  const toast = useToast()
  const all = t.fields.filter((f) => plain(f) && applies(f, r.item))
  const writes = may(me, museum, needs(m, t))
  const pic = t.picturePath ? safeUrl(at(r.item, t.picturePath), 'image', m.address) : undefined
  const picture = writes ? t.fields.find((f) => f.path === t.picturePath && f.accept === 'image') : undefined, change = picture && r.of(picture)
  const stand = t.standPath ? m.stands.find((s) => s.id === at(r.item, t.standPath as string)) : undefined
  const room = stand?.room ?? (t.roomPath ? String(at(r.item, t.roomPath) ?? '') : '')
  const clash = r.edits.some((e) => e.state === 'conflict') || rec.conflicts.length > 0
  const one = (f: Field) => { const o = inOther(f, beside.lang); return <Two key={f.path} other={o ? field(o, beside.lang) : null}>{field(f)}</Two> }
  const field = (f: Field, lang?: Language) => {
    const p = r.of(f)
    if (!p) return null
    const edit = r.edits.find((e) => e.path === f.path)
    const said = edit?.state === 'refused' || edit?.state === 'conflict' ? '' : edit ? 'Saving' : touched.has(f.path) ? 'Saved' : ''
    return (
      <div key={f.path} className="kept-field">
        <FieldControl {...p} lang={lang} onValue={(v) => { setTouched((s) => new Set(s).add(f.path)); p.onValue(v) }} />
        <span className={'kept' + (said === 'Saved' ? ' done' : '')} role="status">{said === 'Saved' ? <Icon name="save" size={14} /> : null}{said}</span>
      </div>
    )
  }
  return (
    <div className="side-body" data-steps="">
      {pic && change && !change.readOnly ? <button type="button" className="side-pic" aria-label="Change the picture" onClick={() => setPicks(true)}><img src={pic} alt="" /><span className="btn small"><Icon name="picture" size={18} />Change</span></button> : pic ? <Link className="side-pic" href={recordHref(museum, t.id, id, exhibition)} tabIndex={-1} aria-hidden="true"><img src={pic} alt="" /></Link> : null}
      <div>
        <h3 className="big">{r.title}{twin ? <span className="s num"> {twin.at} of {twin.of}</span> : null}</h3>
        <div className="line under">
          <StateChip state={rec.state} always />
          {rec.built ? <span className="s">From the museum’s build</span> : null}
          {writes || may(me, museum, 'words') ? <StepButtons {...r.steps} /> : null}
          {room ? <span className="s">{roomName(m, room)}{stand ? `, ${stand.name ?? 'stand ' + stand.id}` : ''}</span> : null}
        </div>
      </div>
      {clash ? <div className="notice" role="alert"><span className="grow">{sayClash(r.edits.find((e) => e.state === 'conflict')?.theirs ?? rec.conflicts)}. Choose between both.</span><Link className="btn small" href={recordHref(museum, t.id, id, exhibition)}>Look at both</Link></div> : null}
      <HeldBy {...{ museum, id, exhibition }} type={t.id} hold={rec.hold} />
      {rec.state === 'leaving' ? <div className="notice" role="status">This will be taken away when you publish. “Undo” below keeps it.</div> : null}
      {r.offers.length ? (
        <section className="offers" aria-label="Proposed">
          {r.offers.map((c) => {
            const f = t.fields.find((x) => x.path === c.path)
            return (
              <div key={c.id} className="offer">
                <div className="s">{c.agent ?? c.by} proposes: {c.label || 'the whole record'}</div>
                {c.before !== null && c.before !== undefined && c.path ? <del>{say(c.before, f)}</del> : null}
                <ins>{c.path ? say(c.after, f) : 'See it in the whole editor'}</ins>
                <Pictured museum={museum} m={m} c={c} />
                {c.made ? <p className="s">{sayMade(c.made)}</p> : null}
                {c.why ? <p className="s">{c.why}</p> : null}
                {writes ? (
                  <div className="line">
                    <button type="button" className="btn small" aria-label={'Take: ' + (c.label || 'the whole record')} onClick={() => void r.decide([c], true).then(onChanged)}>Take</button>
                    <button type="button" className="btn quiet" aria-label={'Refuse: ' + (c.label || 'the whole record')} onClick={() => void r.decide([c], false).then(onChanged)}>Refuse</button>
                  </div>
                ) : null}
              </div>
            )
          })}
        </section>
      ) : null}
      {writes || may(me, museum, 'words') ? <PickBeside {...beside} /> : null}
      <div className="side-fields">{all.filter((f) => first.includes(f.path)).sort((a, b) => first.indexOf(a.path) - first.indexOf(b.path)).map(one)}</div>
      <div className="folds">
        {GROUPS.map((g) => {
          const rest = all.filter((f) => f.group === g && !first.includes(f.path))
          return rest.length ? <Fold key={g} name={g === 'Label' && first.length ? 'More of the label' : g} keep={`${t.id}:${g}`} more={named(rest)}><div className="side-fields">{rest.map(one)}{rest.some((f) => altFields(t).includes(f)) ? <DescribePart {...{ museum, m, t, id, exhibition }} item={r.item} /> : null}</div></Fold> : null
        })}
        {spoken(t) && m.source ? <Fold name="Spoken guide" keep={`${t.id}:guide`}><GuidePart museum={museum} m={m} type={t.id} id={id} exhibition={exhibition} /></Fold> : null}
        <Remarks key={id} museum={museum} on={{ kind: 'record', id, type: t.id, exhibition }} />
        <Fold name="History" keep={`${t.id}:history`} more={rec.updatedAt ? when(rec.updatedAt) : undefined}>
          <Few museum={museum} type={t.id} id={id} exhibition={exhibition} />
          <button type="button" className="btn small" onClick={() => setOld(true)}>All versions</button>
        </Fold>
      </div>
      <div className="side-acts">
        <button type="button" className="btn quiet" onClick={() => setAgent(true)}><Icon name="agents" />Ask the agent</button>
        <TakeOver {...{ museum, id, exhibition }} type={t.id} hold={rec.hold} />
        {t.fields.some((f) => f.translations) ? <Link className="btn quiet" href={`${href(museum, 'languages')}?type=${encodeURIComponent(t.id)}&id=${encodeURIComponent(id)}${exhibition ? '&exhibition=' + encodeURIComponent(exhibition) : ''}`}><Icon name="languages" />Languages</Link> : null}
        {t.many && writes && rec.state !== 'leaving' ? <button type="button" className="btn quiet danger" onClick={() => void r.away(onChanged)}><Icon name="bin" />Take away</button> : null}
      </div>
      {picks && change ? <FilePicker museum={museum} kind="image" onClose={() => setPicks(false)} onPick={(f) => { setPicks(false); change.onValue(f.url); toast('The new picture is in your draft. Visitors see it when you publish.') }} /> : null}
      {old ? <History museum={museum} type={t.id} id={id} exhibition={exhibition} base={rec.base} mayWrite={writes} onClose={() => setOld(false)} onBack={() => { r.got.again(); onChanged() }} /> : null}
    </div>
  )
}
const named = (l: Field[]) => l.slice(0, 3).map((f) => f.label).join(', ') + (l.length > 3 ? ' and more' : '')
const KEY = 'sutradhar.folds'
const readFolds = (): string[] => {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}
/** A group that remembers whether it was open. What it holds is made only then. */
export function Fold({ name, more, keep, children }: { name: string; more?: string; keep: string; children: ReactNode }) {
  const [open, setOpen] = useState(() => readFolds().includes(keep))
  const id = useId()
  const flip = () => {
    setOpen(!open)
    try {
      const all = readFolds().filter((x) => x !== keep)
      localStorage.setItem(KEY, JSON.stringify(open ? all : [...all, keep].slice(-60)))
    } catch {
      /* for this visit only */
    }
  }
  return (
    <section className={'fold' + (open ? ' open' : '')}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={flip}>
          <span className="grow">{name}{more && !open ? <span className="s">{more}</span> : null}</span>
          <Icon name="down" size={18} />
        </button>
      </h3>
      <div id={id} hidden={!open}>{open ? children : null}</div>
    </section>
  )
}
const DID: Record<string, string> = { create: 'Made', update: 'Changed', delete: 'Taken away', restore: 'Put back', before: 'As it was before Sutradhar' }
function Few({ museum, type, id, exhibition }: { museum: string; type: string; id: string; exhibition: string | null }) {
  const got = useGet<{ items: Version[] }>(path(['museums', museum, 'history'], { type, id, exhibition }))
  if (got.error) return <p className="s">{got.error.message}</p>
  if (!got.data) return <span className="bone" style={{ height: 40 }} />
  if (!got.data.items.length) return <p className="s">Nothing has been published of it from here.</p>
  return (
    <ol className="past">
      {got.data.items.slice(0, 4).map((v) => (
        <li key={v.rev}>
          <b>{DID[v.op] ?? v.op}{v.changed.filter((c) => c.path).length ? ': ' + v.changed.filter((c) => c.path).slice(0, 3).map((c) => c.label).join(', ') : ''}</b>
          <span className="s">{when(v.at)}{v.by ? ', ' + v.by : ''}</span>
        </li>
      ))}
    </ol>
  )
}
