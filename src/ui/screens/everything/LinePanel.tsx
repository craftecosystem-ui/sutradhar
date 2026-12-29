'use client'
/** One value: what holds, where it comes from, its limits, the places it is set for, and the way back to the inherited one. */
import { useState } from 'react'
import { typeOf, type Field, type Manifest } from '../../../shared/manifest'
import { readScope } from '../../../shared/reach'
import type { ControlLine, MuseumCard, Task } from '../../../shared/types'
import { IconButton } from '../../controls/Button'
import { SelectField } from '../../controls/Field'
import { Icon } from '../../controls/icons'
import { SidePanel } from '../../controls/SidePanel'
import { useToast } from '../../controls/Toast'
import { FieldControl, ItemField } from '../../fields/FieldControl'
import { sayClash } from '../../lib/clash'
import { api, path, words } from '../../lib/api'
import { AREA, holds, named, REACH, reaches, sayLimits, sayPlace, sayValue, soon, targetOf, word } from '../../lib/lines'
import { may, useDrafts, useKeep, useMe, useOutbox } from '../../lib/me'
import { recordHref } from '../../lib/museum'
import { href } from '../../lib/pages'
import { editOf } from '../../lib/record'
import { refresh } from '../../lib/useGet'
import { useSide } from '../../shell/side'
import { GuidePart } from '../guide/GuidePart'
import { Make, MakeButton } from '../guide/Make'
import { InMuseums } from './Copy'
import { Effect } from './Effect'
import { PlacePills } from './PlacePills'
import Link from 'next/link'

type Way = { /** The other museums one may see. */ others: MuseumCard[]; museum: string; m: Manifest; l: ControlLine; scope: string; hours: readonly string[]; qualities: readonly string[]; onScope: (s: string) => void; /** The same line in the museum it is compared with. */ beside: { name: string; line: ControlLine } | null }
export function LinePanel({ onClose, onStep, ...p }: Way & { onClose: () => void; onStep?: (by: 1 | -1) => void }) {
  return (
    <SidePanel into={useSide()} title={AREA[p.l.area]} onClose={onClose} onStep={onStep}>
      <div className="side-body">
        <Body {...p} />
      </div>
    </SidePanel>
  )
}
/** The field of the manifest where the value is one of a record; otherwise what the ledger says of its form. */
function fieldOf(m: Manifest, l: ControlLine): Field | null {
  if (!l.form) return null
  const own = l.by === 'record' && l.edit ? typeOf(m, l.edit.type)?.fields.find((f) => f.path === l.edit!.path) : undefined
  const { notBelow: _, whole: __, ...form } = l.form
  return own ?? ({ ...form, path: 'value', label: l.name, group: 'Rules' } as Field)
}
function Body({ others, museum, m, l, scope, hours, qualities, onScope, beside }: Way) {
  const keep = useKeep(museum)
  const { state } = useOutbox(museum)
  const f = fieldOf(m, l)
  const { value, own, typed } = holds(l, state.edits, useDrafts(museum).data?.items)
  const right = reaches(l, scope)
  const writes = l.can && !!l.edit && l.base !== null && right
  const at = readScope(scope)
  const where = targetOf(m, l, scope)
  // of each work its own: which one has to be said first
  const which = l.offered && l.can !== false && !l.edit && l.reach.includes('work') && !at?.work
  const back = l.inherited ? sayPlace(m, l.inherited.from) : sayPlace(m, l.from)
  const limits = sayLimits(l.form)
  const me = useMe(), [spread, setSpread] = useState(false)
  const mine = others.filter((x) => x.ready && (me.everywhere.includes('settings') || may(me, x.id, 'settings') || may(me, x.id, 'works')))
  return (
    <>
      <div>
        <h3 className="big">{named(l)[0]}</h3>
        {named(l)[1] ? <p className="s">{word(named(l)[1])}</p> : null}
        {l.help ? <p className="s under">{l.help}</p> : null}
      </div>
      {!l.offered ? <Fixed museum={museum} l={l} /> : null}
      {l.offered && (l.reach.length > 1 || (l.reach.length === 1 && l.reach[0] !== 'museum')) ? (
        <div className="stack tight">
          <span className="name">It holds for</span>
          <div className="line" style={{ gap: 8 }}>
            <PlacePills m={m} scope={scope} hours={hours} qualities={qualities} onScope={onScope} only={l.reach} />
            {at?.work && at.work.type !== 'files' ? <Link className="btn small" prefetch={false} href={recordHref(museum, at.work.type, at.work.id)}>Open the work</Link> : null}
          </div>
        </div>
      ) : null}
      {which ? <Which museum={museum} m={m} l={l} onScope={onScope} /> : null}
      {l.offered && !right && !which ? <div className="notice">The museum reads this only by {l.reach.map((r) => REACH[r]).join(', ')}. Choose one of these.</div> : null}
      {f && l.offered && l.edit && right ? (
        <div className="stack tight">
          <FieldControl
            key={l.edit.path}
            field={{ ...f, label: f.label, help: undefined }} museum={museum} manifest={m} record={{}} value={value ?? (l.form?.whole ? l.form.options?.map((o) => o.value) : undefined)} readOnly={!writes}
            wrong={typed?.state === 'refused' ? typed.message : typed?.state === 'conflict' ? sayClash(typed.theirs) + '. What you typed is kept; type it once more to put it over the other.' : undefined}
            source={{ from: back, own, usual: own && l.inherited ? sayValue(l, l.inherited.value) : undefined, onBack: writes && where ? () => keep({ ...where, op: 'unset', base: l.base as string }) : undefined }}
            onValue={(v) => where && keep({ ...where, base: l.base as string, ...editOf(v) })}
          />
          {limits ? <span className="s">{limits}</span> : null}
          {typed && typed.state !== 'refused' && typed.state !== 'conflict' ? <span className="s" role="status">Saving</span> : l.draft ? <span className="s" role="status">In your draft. Visitors still have: {sayValue(l, l.value)}.</span> : null}
        </div>
      ) : null}
      {l.id === 'rooms.spoken' && l.offered ? <section aria-label="Spoken guide" className="stack tight"><h4>Spoken guide</h4>{at?.room ? <GuidePart museum={museum} m={m} type="value" id="rooms.about" exhibition={null} at={`room:${at.room}`} /> : <AllRooms museum={museum} m={m} />}</section> : null}
      {l.by === 'value' && l.offered && right ? <Effect museum={museum} m={m} scope={scope} name={named(l)[0]} newer={JSON.stringify(l.draft?.value ?? null)} /> : null}
      {writes && l.by === 'value' && value !== null && mine.length ? <div><button type="button" className="btn" onClick={() => setSpread(true)}><Icon name="museum" size={18} />The same in other museums</button></div> : null}
      {spread ? <InMuseums museum={museum} l={l} value={value} others={mine} onClose={() => setSpread(false)} /> : null}
      {beside ? (
        <div className="stack tight">
          <span className="name">In {beside.name}</span>
          <div className="line">
            <b className="grow">{sayValue(beside.line, beside.line.value)}</b>
            {writes && where && takes(l, beside.line, value) ? <button type="button" className="btn small" onClick={() => keep({ ...where, base: l.base as string, op: 'set', value: beside.line.value })}>Use it here</button> : null}
          </div>
        </div>
      ) : null}
      {!l.edit && l.offered && !which && l.says ? <p>{l.says}</p> : null}
      {l.set.length ? (
        <section aria-label="Where it is set" className="stack tight">
          <h4>Where it is set</h4>
          <ul className="plain rows">
            {l.set.map((s) => (
              <li key={s.scope} className="line setat">
                {s.scope.startsWith('*') ? <span className="grow">{s.says}</span> : <button type="button" className="rowbtn grow" aria-current={s.scope === scope || undefined} onClick={() => onScope(s.scope)}>{s.says}{s.holds ? null : <span className="bad small">Passed over: outside today’s limits or places</span>}</button>}
                <b className="num">{sayValue(l, s.value)}</b>
                {l.can && l.by === 'value' && l.base !== null && !s.scope.startsWith('*') && l.edit ? <IconButton icon="undo" size={18} label={`Take the value for ${s.says} away`} onClick={() => keep({ type: l.edit!.type, id: l.edit!.id, path: s.scope, op: 'unset', base: l.base as string })} /> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {l.wants.length ? <p className="s">Wished for, and not read by the museum yet: a value of its own for {l.wants.map((r) => REACH[r]).join(', ')}.</p> : null}
      {l.instead ? <p className="s">{l.instead}</p> : null}
      {l.people ? <p className="s">Only a person changes this, never an agent.</p> : null}
    </>
  )
}
function AllRooms({ museum, m }: { museum: string; m: Manifest }) {
  const [make, setMake] = useState(false)
  return (
    <div>
      <MakeButton museum={museum} kind="guide" onClick={() => setMake(true)}>Have them spoken</MakeButton>
      {make ? <Make museum={museum} m={m} kind="guide" records={[{ type: 'value', id: 'rooms.about' }]} onClose={() => setMake(false)} /> : null}
    </div>
  )
}
/** Only what means the same in both museums: not a room, a file or a record of the other one. */
const PLAIN: readonly string[] = ['text', 'longtext', 'number', 'slider', 'switch', 'choice', 'date', 'colour', 'lines']
const takes = (l: ControlLine, x: ControlLine, now: unknown) =>
  !!l.form && l.form.control === x.form?.control && PLAIN.includes(l.form.control) && x.value !== null && JSON.stringify(x.value) !== JSON.stringify(now) && (!l.form.options || l.form.options.some((o) => o.value === x.value))
function Which({ museum, m, l, onScope }: { museum: string; m: Manifest; l: ControlLine; onScope: (s: string) => void }) {
  const named = typeOf(m, l.id.split('.')[0]), all = named?.many ? [named] : m.types.filter((t) => t.many && !t.settingsOnly)
  const [type, setType] = useState(all[0]?.id ?? '')
  const t = all.find((x) => x.id === type)
  if (l.form?.control === 'spot') return <div className="stack"><p>Each picture has its own. Choose the file to change.</p><Link className="btn" href={href(museum, 'files')}>To the files<Icon name="next" size={18} /></Link></div>
  if (!t) return null
  return (
    <div className="stack">
      <p>Each work has its own. Choose the one to change.</p>
      {all.length > 1 ? <SelectField label="Kind" value={type} options={all.map((x) => ({ value: x.id, label: x.name }))} onPick={setType} /> : null}
      <ItemField key={type} label={t.name} museum={museum} type={type} value="" onPick={(id) => id && onScope(`work:${type}/${id}`)} />
      <Link className="btn" href={`${href(museum, 'content')}?type=${encodeURIComponent(type)}`}>All {t.plural.toLowerCase()}<Icon name="next" size={18} /></Link>
    </div>
  )
}
/** It lies in the museum's program: why, and the way to ask for it. */
function Fixed({ museum, l }: { museum: string; l: ControlLine }) {
  const toast = useToast()
  const works = may(useMe(), museum, 'works')
  const [busy, setBusy] = useState(false)
  const ask = async () => {
    setBusy(true)
    try {
      await api<Task>(path(['museums', museum, 'tasks']), { method: 'POST', body: { title: `Change: ${l.name}`.slice(0, 200) } })
      refresh(path(['museums', museum, 'tasks']))
      refresh('/museums')
      toast('It is on the list of tasks.')
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy(false)
  }
  return (
    <>
      <div>
        <span className="s">Now</span>
        <p className="big">{sayValue(l, l.value)}</p>
      </div>
      <p>{soon(l) ? 'It can be changed here with the museum’s next version.' : (l.why ?? 'It is fixed in the museum’s own program.')}</p>
      {works && !soon(l) ? <div><button type="button" className="btn" disabled={busy} onClick={() => void ask()}><Icon name="plus" size={18} />Make a task of it</button></div> : null}
    </>
  )
}
