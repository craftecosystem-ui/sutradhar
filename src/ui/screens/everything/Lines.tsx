'use client'
/** The lines under headings, folded while there are many. A number, a switch or a choice is changed in its line; a press anywhere else opens the panel with the rest. */
import Link from 'next/link'
import { useState } from 'react'
import { AREAS, type Area } from '../../../shared/control'
import type { Manifest } from '../../../shared/manifest'
import type { Change, ControlLine } from '../../../shared/types'
import { LongField, TextField, Tick } from '../../controls/Field'
import { Icon } from '../../controls/icons'
import { NumberField } from '../../controls/NumberField'
import { Select } from '../../controls/Select'
import { headingOf, placeOf } from '../../lib/headings'
import { AREA, eachOwn, holds, named, reaches, sayPlace, sayValue, soon, targetOf, word } from '../../lib/lines'
import { useKeep } from '../../lib/me'
import type { Kept } from '../../lib/outbox'
import { href } from '../../lib/pages'
import { editOf } from '../../lib/record'
import { count } from '../../lib/when'
import type { Json } from '../../../shared/types'

/** Up to so many lines nothing is folded. */
const FEW = 30
/** Under one heading at first, and with each press on “Show more”: a museum can have more than a thousand texts. */
const PAGE = 100
/** How many of `n` lines are shown: always the open one too. */
export const upTo = (pages: number, n: number, open: number) => Math.min(n, Math.max(pages, Math.ceil((open + 1) / PAGE)) * PAGE)
/** Said only when it is not the ordinary case: elsewhere, or at an hour, another value holds. */
const varies = (l: ControlLine) => { const n = l.set.filter((s) => s.scope !== 'museum' && !s.scope.startsWith('*')); return !n.length ? '' : n.every((s) => s.scope.includes('hour:')) ? 'Differs by hour' : `Differs in ${count(n.length, 'place')}` }
type Way = { museum: string; m: Manifest; scope: string; edits: readonly Kept[]; drafts: readonly Change[] | undefined; beside: { name: string; lines: Map<string, ControlLine> | null } | null; open: string | null; onOpen: (id: string) => void }
export function Lines({ lines, area, ...p }: Way & { lines: readonly ControlLine[]; area: Area | '' }) {
  const [turned, setTurned] = useState<ReadonlySet<string>>(new Set())
  const [pages, setPages] = useState<Readonly<Record<string, number>>>({})
  const groups = new Map<string, ControlLine[]>()
  for (const l of lines) { const k = area ? headingOf(l) : l.area; const g = groups.get(k); if (g) g.push(l); else groups.set(k, [l]) }
  // beside another museum the parts in which something can be changed come first
  const first = (k: string) => Number(!!p.beside && groups.get(k)!.some((l) => l.offered))
  const keys = [...groups.keys()].sort((a, b) => first(b) - first(a) || (area ? placeOf(area, a) - placeOf(area, b) : AREAS.indexOf(a as Area) - AREAS.indexOf(b as Area)))
  const all = lines.length <= FEW || keys.length === 1
  return (
    <div className="vlist">
      {keys.map((k) => {
        const list = groups.get(k)!, name = area ? k : AREA[k as Area]
        const far = upTo(pages[k] ?? 1, list.length, list.findIndex((l) => l.id === p.open))
        const shown = (all || list.some((l) => l.id === p.open)) !== turned.has(k)
        return (
          <section key={k} aria-label={name}>
            <h2>
              <button type="button" className="foundrow vhead" aria-expanded={shown} onClick={() => setTurned((s) => new Set(s.has(k) ? [...s].filter((x) => x !== k) : [...s, k]))}>
                <Icon name="next" size={18} />
                <span className="grow">{name}</span>
                <span className="num s">{list.length.toLocaleString('en-IN')}</span>
              </button>
            </h2>
            {shown ? <ul className="plain">{list.slice(0, far).map((l) => <Line key={l.id} l={l} whose={!area} {...p} />)}</ul> : null}
            {shown && far < list.length ? <button type="button" className="btn more" onClick={() => setPages((s) => ({ ...s, [k]: far / PAGE + 1 }))}>Show more<span className="hide"> of {name}</span></button> : null}
          </section>
        )
      })}
    </div>
  )
}
function Line({ l, whose, museum, m, scope, edits, drafts, beside, open, onOpen }: Way & { l: ControlLine; whose: boolean }) {
  const [n, of] = named(l), h = holds(l, edits, drafts), each = eachOwn(m, l), there = beside?.lines?.get(l.id)
  return (
    <li className="vrow" data-open={l.id === open || undefined}>
      <button type="button" className="cover vname" aria-current={l.id === open || undefined} onClick={() => onOpen(l.id)}>
        <span className="t">{n}</span>
        {whose && of ? <span className="s"><span className="hide">, </span>{word(of)}</span> : null}
      </button>
      <div className="vval">
        {each ? <Link className="btn small" prefetch={false} aria-label={`In the table: ${n} of all ${each.type.plural.toLowerCase()}`} href={`${href(museum, 'content')}?type=${encodeURIComponent(each.type.id)}&col=${encodeURIComponent(each.path)}`}><Icon name="table" size={18} />In the table</Link> : <Value l={l} name={n} museum={museum} m={m} scope={scope} h={h} />}
      </div>
      {beside ? <span className="s vthere"><span className="vtag">{beside.name}: </span>{!beside.lines ? 'One moment' : there ? (each ? '' : sayValue(there, there.value)) : 'Does not have it'}</span> : null}
      <span className="s vfrom">
        {l.waiting || h.typed ? <span className={'state ' + (l.draft || h.typed ? 'changed' : 'proposed')}>{l.draft || h.typed ? 'Changed' : 'Proposed'}</span> : each ? `Each ${each.type.name.toLowerCase()} its own` : !l.offered ? (soon(l) ? 'With the next version' : 'Fixed') : h.own ? (scope === 'museum' ? varies(l) : 'Set here') : `From ${sayPlace(m, l.from)}`}
      </span>
      <Icon name="next" size={18} />
    </li>
  )
}
function Value({ l, name, museum, m, scope, h }: { l: ControlLine; name: string; museum: string; m: Manifest; scope: string; h: ReturnType<typeof holds> }) {
  const keep = useKeep(museum)
  const to = targetOf(m, l, scope), f = l.form
  // settled once: a field that changes its kind while one types would lose the focus
  const [long] = useState(typeof h.value === 'string' && (h.value.length > 60 || h.value.includes('\n')))
  const put = (v: Json | undefined) => { if (to && l.base !== null) keep({ ...to, base: l.base, ...editOf(v) }) }
  const wrong = h.typed?.state === 'refused' ? h.typed.message : undefined
  if (to && f && l.can && l.offered && l.base !== null && reaches(l, scope)) {
    if (f.control === 'number' || f.control === 'slider') { const v = typeof h.value === 'number' ? h.value : undefined; return <div className="vedit"><NumberField label={name} value={h.own ? v : undefined} usual={v} min={f.min} max={f.max} step={f.step} unit={f.unit} wrong={wrong} onValue={put} /></div> }
    if (f.control === 'switch') return <div className="vedit"><Tick swing label={<span className="hide">{name}</span>} checked={h.value === true} onFlip={put} />{wrong ? <div className="bad small" role="alert">{wrong}</div> : null}</div>
    // what has a form of its own is written in the panel; a long text shows three lines here, and is whole there
    if (f.control === 'longtext' || (f.control === 'text' && long)) { const v = typeof h.value === 'string' ? h.value : ''; return <div className="vedit"><LongField className={h.own ? undefined : 'notown'} label={name} rows={3} value={v} maxLength={f.maxLength} wrong={wrong} onText={(t) => put(t)} /></div> }
    if (f.control === 'text' && (h.value === null || typeof h.value === 'string')) return <div className="vedit"><TextField label={name} value={h.own && typeof h.value === 'string' ? h.value : ''} placeholder={!h.own && h.value ? String(h.value) : undefined} maxLength={f.maxLength} wrong={wrong} onText={(v) => put(v)} /></div>
    if (f.control === 'choice' && f.options) return <div className="vedit"><Select aria-label={name} value={h.value === null ? '' : JSON.stringify(h.value)} options={f.options.map((o) => ({ value: JSON.stringify(o.value), label: o.label }))} onPick={(v) => put(v ? (JSON.parse(v) as Json) : undefined)} />{wrong ? <div className="bad small" role="alert">{wrong}</div> : null}</div>
  }
  return <span className={'clip' + (h.own ? ' bold' : '')}>{f?.control === 'colour' && typeof h.value === 'string' ? <i className="dab" style={{ background: h.value }} /> : null}{sayValue(l, h.value)}</span>
}
