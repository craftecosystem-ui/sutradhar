'use client'
/** One place to find and change any value of a museum. Nothing here is written by hand for a museum: the lines come from its ledger (museums/<id>/control.json). */
import { useRouter, useSearchParams } from 'next/navigation'
import { useMemo, useState } from 'react'
import { AREAS, type Area } from '../../../shared/control'
import type { Manifest } from '../../../shared/manifest'
import type { ControlLine, Controls } from '../../../shared/types'
import type { IconName } from '../../controls/icons'
import { Icon } from '../../controls/icons'
import { Pill } from '../../controls/Select'
import { Loaded, Refused, Wait } from '../../controls/State'
import { Table, type Column } from '../../controls/Table'
import { path } from '../../lib/api'
import { AREA, holds, named, REACH, sayPlace, sayValue } from '../../lib/lines'
import { useDrafts, useOutbox } from '../../lib/me'
import { useManifest, useMuseumId, useMuseums } from '../../lib/museum'
import { useGet, useLate } from '../../lib/useGet'
import { count } from '../../lib/when'
import { Seek } from '../../shell/Seek'
import { Title } from '../../shell/Title'
import { Beginning } from '../content/look'
import { LinePanel } from './LinePanel'
import { PlacePills } from './PlacePills'

const DRAWN: Record<Area, IconName> = { works: 'picture', rooms: 'plan', sky: 'sun', walking: 'walk', quality: 'screen', sound: 'sound', walks: 'play', games: 'check', map: 'museum', home: 'today', bazaar: 'file', visitors: 'visitors', languages: 'languages', search: 'search', look: 'look' }
type Show = '' | 'set' | 'waits' | 'not' | 'all'
const SHOW: { value: Exclude<Show, ''>; label: string }[] = [{ value: 'set', label: 'What was set from here' }, { value: 'waits', label: 'What waits to be published' }, { value: 'not', label: 'What cannot be changed yet' }, { value: 'all', label: 'All there is' }]
const fits = (l: ControlLine, s: Show) => (s === 'all' ? true : s === 'not' ? !l.offered : s === 'waits' ? l.waiting > 0 : s === 'set' ? l.set.length > 0 || l.from === 'record' : l.offered)

export function Everything() {
  const museum = useMuseumId()
  const got = useManifest(museum)
  return <Loaded got={got} what="Reading the museum">{(m) => <Inside key={museum} museum={museum} m={m} />}</Loaded>
}
function Inside({ museum, m }: { museum: string; m: Manifest }) {
  const url = useSearchParams()
  const router = useRouter()
  const set = (p: Record<string, string>) => {
    const next = new URLSearchParams(url)
    for (const [k, v] of Object.entries(p)) if (v) next.set(k, v)
    else next.delete(k)
    router.replace('?' + next.toString(), { scroll: false })
  }
  const scope = url.get('for') || 'museum', area = (AREAS as readonly string[]).includes(url.get('area') ?? '') ? (url.get('area') as Area) : '', show = (url.get('show') ?? '') as Show, id = url.get('id'), beside = url.get('beside') ?? ''
  const [q, setQ] = useState(url.get('q') ?? '')
  const late = useLate(q.trim())
  const { state } = useOutbox(museum)
  const drafts = useDrafts(museum).data?.items
  const all = useGet<Controls>(path(['museums', museum, 'controls'], { at: scope }))
  const found = useGet<Controls>(late ? path(['museums', museum, 'controls'], { at: scope, q: late }) : null)
  const others = (useMuseums().data?.items ?? []).filter((x) => x.id !== museum && x.ready)
  const their = useGet<Controls>(beside ? path(['museums', beside, 'controls']) : null).data
  const theirs = useMemo(() => new Map((their?.items ?? []).map((l) => [l.id, l])), [their])
  const src = late ? found : all
  const lines = (src.data?.items ?? []).filter((l) => (!area || l.area === area) && fits(l, show))
  const open = id ? (all.data?.items.find((l) => l.id === id) ?? null) : null
  const at = open ? lines.findIndex((l) => l.id === open.id) : -1
  const listed = !!late || !!area || !!show
  const columns: Column<ControlLine>[] = [
    { key: 'n', head: 'What', width: open ? '46%' : '30%', cell: (l) => { const [n, whose] = named(l); return <span className="line whatis"><span><span className="t">{n}</span>{whose ? <span className="s">{whose}</span> : null}</span>{l.waiting ? <span className={'state ' + (l.draft ? 'changed' : 'proposed')}>{l.draft ? 'Changed' : 'Proposed'}</span> : null}</span> } },
    { key: 'v', head: scope === 'museum' ? 'Value' : 'Value here', cell: (l) => { const h = holds(l, state.edits, drafts); return <span className={'clip' + (h.own ? ' bold' : '')}>{sayValue(l, h.value)}</span> } },
    ...(beside ? [{ key: 'b', head: others.find((x) => x.id === beside)?.name ?? beside, width: '18%', cell: (l: ControlLine) => { const x = theirs.get(l.id); return <span className="s clip">{!their ? 'One moment' : x ? sayValue(x, x.value) : 'Does not have it'}</span> } }] : []),
    ...(open ? [] : [{ key: 'f', head: 'Comes from', width: '16%', cell: (l: ControlLine) => <span className="s">{!l.offered ? 'Cannot be changed yet' : l.edit ? sayPlace(m, l.from) : 'Each work'}</span> },
    { key: 'r', head: 'Can differ by', width: '16%', cell: (l: ControlLine) => <span className="s">{l.reach.filter((r) => r !== 'museum').map((r) => REACH[r].replace(/^an? /, '')).join(', ') || (l.offered ? 'One for the museum' : '')}</span> }]),
    ...(area || open ? [] : [{ key: 'a', head: 'Part', width: '14%', cell: (l: ControlLine) => <span className="s">{AREA[l.area]}</span> }]),
  ]
  const nothing = show === '' && !late ? (
    <Beginning title="Nothing here can be changed yet" act={<button type="button" className="btn" onClick={() => set({ show: 'all' })}>See what there is</button>}>The museum’s own program holds these values. Each of them says why.</Beginning>
  ) : (
    <Beginning title="Nothing fits" act={<button type="button" className="btn" onClick={() => { setQ(''); set({ show: '', area: '' }) }}>Show all parts</button>}>Another word may.</Beginning>
  )
  return (
    <>
      <Title>Everything{listed && src.data ? <span className="n num" role="status">{lines.length.toLocaleString('en-IN')}<span className="hide"> shown</span></span> : null}</Title>
      <div className="filters">
        <Seek label="Find anything that can be changed" hint="Rain, speed, height of the eye" value={q} onText={(v) => { setQ(v); if (id) set({ id: '' }) }} />
        <Pill label="Part" empty="Every part" value={area} options={AREAS.map((a) => ({ value: a, label: AREA[a] }))} onPick={(v) => set({ area: v, id: '' })} />
        <Pill label="Show" empty="What can be changed" value={show} options={SHOW} onPick={(v) => set({ show: v, id: '' })} />
        <PlacePills m={m} scope={scope} hours={all.data?.hours ?? []} qualities={all.data?.qualities ?? []} onScope={(s) => set({ for: s === 'museum' ? '' : s })} />
        {others.length ? <Pill label="Beside" empty="No other museum" value={beside} options={others.map((x) => ({ value: x.id, label: x.name }))} onPick={(v) => set({ beside: v })} /> : null}
      </div>
      {scope !== 'museum' ? <p role="status" className="s">You see and change what holds in {sayPlace(m, scope)}. What is not set there comes from the next wider place.</p> : null}
      {src.error && !src.data ? <Refused error={src.error} again={src.again} /> : !src.data ? <Wait what="Reading everything that can be changed" /> : listed ? (
        lines.length ? <Table label="Everything" rows={lines} columns={columns} id={(l) => l.id} title={(l) => l.name} minWidth={open ? 420 : 720} onOpen={(l) => set({ id: l.id })} open={open?.id ?? null} /> : nothing
      ) : (
        <Parts items={src.data.items} onPick={(a) => set({ area: a, show: src.data?.items.some((l) => l.area === a && l.offered) ? '' : 'not' })} />
      )}
      {open ? <LinePanel key={open.id} beside={beside && theirs.has(open.id) ? { name: others.find((x) => x.id === beside)?.name ?? beside, line: theirs.get(open.id)! } : null} museum={museum} m={m} l={open} scope={scope} hours={all.data?.hours ?? []} qualities={all.data?.qualities ?? []} onScope={(s) => set({ for: s === 'museum' ? '' : s })} onClose={() => set({ id: '' })} onStep={at >= 0 && lines.length > 1 ? (by) => { const n = lines[at + by]; if (n) set({ id: n.id }) } : undefined} /> : null}
    </>
  )
}
/** The parts of the museum: those with something to change come first. */
function Parts({ items, onPick }: { items: readonly ControlLine[]; onPick: (a: Area) => void }) {
  const all = AREAS.map((a) => { const here = items.filter((l) => l.area === a); return { a, all: here.length, can: here.filter((l) => l.offered).length, mine: here.filter((l) => fits(l, 'set')).length } }).filter((x) => x.all)
  const list = (part: typeof all, label: string) => (
    <ul className="parts" aria-label={label}>
      {part.map(({ a, all: n, can, mine }) => (
        <li key={a}>
          <button type="button" onClick={() => onPick(a)}>
            <Icon name={DRAWN[a]} size={24} />
            <span className="t">{AREA[a]}</span>
            <span className="s">{can ? `${count(can, 'thing')} to change${mine ? `, ${mine} set` : ''}` : `${count(n, 'value')} to look at`}</span>
          </button>
        </li>
      ))}
    </ul>
  )
  const open = all.filter((x) => x.can), shut = all.filter((x) => !x.can)
  return (
    <>
      {open.length ? list(open, 'Parts with something to change') : null}
      {shut.length ? <section className="stack" aria-labelledby="held"><h2 id="held">Held by the museum’s own program</h2>{list(shut, 'Parts that cannot be changed yet')}</section> : null}
    </>
  )
}
