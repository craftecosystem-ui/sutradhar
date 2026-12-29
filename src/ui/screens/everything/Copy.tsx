'use client'
/** Many values at once: from one place to others, from another museum, from a preset; one value for several museums. It is counted first, and all of it ends in the draft. */
import { useEffect, useState } from 'react'
import { AREAS, type Area } from '../../../shared/control'
import type { Manifest } from '../../../shared/manifest'
import type { ControlLine, FillAllAnswer, FillAllBody, FillAnswer, FillBody, Json, MuseumCard, Preset, PresetBody } from '../../../shared/types'
import { Dialog, Sure } from '../../controls/Dialog'
import { SelectField, TextField, Tick } from '../../controls/Field'
import { Icon } from '../../controls/icons'
import { Refused, Wait } from '../../controls/State'
import { useToast } from '../../controls/Toast'
import { api, path, words } from '../../lib/api'
import { AREA, sayPlace, sayValue } from '../../lib/lines'
import { may, useMe } from '../../lib/me'
import { refresh, useGet } from '../../lib/useGet'
import { capital, count, when } from '../../lib/when'

const again = (museum: string) => { refresh(path(['museums', museum])); refresh('/museums') }
type Skipped = FillAnswer['skipped']
/** What is left out is never silent. */
function Left({ list, m, names }: { list: Skipped; m: Manifest; names: (id: string) => string }) {
  if (!list.length) return null
  return (
    <details>
      <summary>{count(list.length, 'value')} left out</summary>
      <ul className="plain rows">{list.slice(0, 100).map((s) => <li key={s.id + s.at} className="line"><span className="grow wrap"><b>{names(s.id)}</b>, {sayPlace(m, s.at)}: {s.why}</span></li>)}</ul>
      {list.length > 100 ? <p className="s">And {list.length - 100} more.</p> : null}
    </details>
  )
}
/** `preset`: where the values come from is settled already. */
export function CopyValues({ museum, m, scope, others, preset, names, onClose }: { museum: string; m: Manifest; scope: string; others: MuseumCard[]; preset?: Preset; names: (id: string) => string; onClose: () => void }) {
  const toast = useToast()
  const places = [{ value: 'museum', label: 'The whole museum' }, ...(m.exhibitions.length > 1 ? m.exhibitions.map((e) => ({ value: 'exhibition:' + e.id, label: e.title })) : []), ...m.rooms.map((r) => ({ value: 'room:' + r.id, label: r.name }))]
  const [src, setSrc] = useState(scope.includes(';') || !places.some((p) => p.value === scope) ? 'museum' : scope)
  const [area, setArea] = useState<Area | ''>('')
  const [to, setTo] = useState<string[]>([])
  const [seen, setSeen] = useState<{ of: string; a: FillAnswer } | null>(null)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const other = src.startsWith('other:') ? src.slice(6) : ''
  const body: FillBody = { ...(preset ? { preset: { id: preset.id } } : { from: other ? { at: 'museum', museum: other } : { at: src } }), to, ...(area ? { area } : {}) }
  const of = JSON.stringify(body)
  // counted as soon as it is clear what is meant
  useEffect(() => {
    if (!to.length) return
    let gone = false
    const t = setTimeout(() => api<FillAnswer>(path(['museums', museum, 'controls', 'fill']), { method: 'POST', body: { ...(JSON.parse(of) as FillBody), dryRun: true } }).then((a) => !gone && (setSeen({ of, a }), setWrong('')), (e: unknown) => !gone && setWrong(words(e))), 300)
    return () => { gone = true; clearTimeout(t) }
  }, [of, museum, to.length])
  const a = seen?.of === of && to.length ? seen.a : null
  const go = async () => {
    setBusy(true)
    try {
      const r = await api<FillAnswer>(path(['museums', museum, 'controls', 'fill']), { method: 'POST', body })
      again(museum)
      toast(`${count(r.changes.length, 'value')} in your draft.`)
      onClose()
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  return (
    <Dialog title={preset ? `Use “${preset.name}”` : 'Copy values'} wide fixed={busy} onClose={onClose} foot={<button type="button" className="btn main" disabled={busy || !a?.changes.length} onClick={() => void go()}>{a?.changes.length ? `Copy ${count(a.changes.length, 'value')}` : 'Copy'}</button>}>
      {preset ? null : <SelectField label="From" value={src} options={[...places, ...others.map((x) => ({ value: 'other:' + x.id, label: x.name, more: 'Another museum' }))]} onPick={(v) => { setSrc(v || 'museum'); setTo((l) => l.filter((x) => x !== v)) }} />}
      <SelectField label="Part" empty="Every part" value={area} options={AREAS.map((x) => ({ value: x, label: AREA[x] }))} onPick={setArea} />
      <fieldset className="stack tight">
        <legend className="name">To</legend>
        <div className="ticks">{places.filter((p) => preset || p.value !== src).map((p) => <Tick key={p.value} label={p.label} checked={to.includes(p.value)} onFlip={(on) => setTo((l) => (on ? [...l, p.value] : l.filter((x) => x !== p.value)))} />)}</div>
      </fieldset>
      <div role="status">
        {!to.length ? <p className="s">Choose where to. It is counted before anything is written.</p> : wrong ? null : !a ? <Wait what="Counting" /> : <p><b>{a.changes.length ? `${count(a.changes.length, 'value')} would change.` : 'Nothing would change: these values are the same there, or none is set.'}</b> They wait in your draft until you publish.</p>}
      </div>
      {a ? <Left list={a.skipped} m={m} names={names} /> : null}
      <div role="alert" className="bad bold">{wrong}</div>
    </Dialog>
  )
}
/** Values kept under a name. They change nothing by themselves. */
export function Presets({ museum, m, scope, names, onUse, onClose }: { museum: string; m: Manifest; scope: string; names: (id: string) => string; onUse: (p: Preset) => void; onClose: () => void }) {
  const toast = useToast()
  const key = path(['museums', museum, 'presets'])
  const got = useGet<{ items: Preset[] }>(key)
  const writes = may(useMe(), museum, 'settings')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const [end, setEnd] = useState<Preset | null>(null)
  const list = got.data?.items ?? []
  const keep = async () => {
    setBusy(true)
    setWrong('')
    try {
      const plain = name.trim().normalize('NFD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'preset'
      let id = plain
      for (let i = 2; list.some((p) => p.id === id); i++) id = `${plain}-${i}`
      const p = await api<Preset>(path(['museums', museum, 'presets', id]), { method: 'PUT', body: { name: name.trim(), from: scope } satisfies PresetBody })
      refresh(key)
      setName('')
      toast(`“${p.name}” keeps ${count(Object.keys(p.values).length, 'value')}.`)
    } catch (e) {
      setWrong(words(e))
    }
    setBusy(false)
  }
  if (end) return <Sure title={`Take the preset “${end.name}” away?`} yes="Take it away" danger onClose={() => setEnd(null)} onYes={async () => { await api(path(['museums', museum, 'presets', end.id]), { method: 'DELETE' }); refresh(key); toast('The preset is gone.') }}><p>What was set with it stays as it is.</p></Sure>
  return (
    <Dialog title="Presets" wide onClose={onClose}>
      <p>Values under a name, such as an evening with lamps. Use them in any room; they change nothing by themselves.</p>
      {got.error ? <Refused error={got.error} again={got.again} /> : !got.data ? <Wait what="Reading the presets" /> : list.length ? (
        <ul className="plain rows" aria-label="Presets">
          {list.map((p) => (
            <li key={p.id} className="line">
              <span className="grow wrap"><b>{p.name}</b><br /><span className="s">{count(Object.keys(p.values).length, 'value')}: {Object.keys(p.values).slice(0, 3).map(names).join(', ')}{Object.keys(p.values).length > 3 ? ' and more' : ''}. {capital(when(p.at))}</span></span>
              <button type="button" className="btn small" aria-label={`Use: ${p.name}`} onClick={() => onUse(p)}>Use</button>
              {writes ? <button type="button" className="btn small quiet danger" aria-label={`Take away: ${p.name}`} onClick={() => setEnd(p)}><Icon name="bin" size={18} />Take away</button> : null}
            </li>
          ))}
        </ul>
      ) : <p className="s">There is none yet.</p>}
      {writes ? (
        <form className="line end" onSubmit={(e) => { e.preventDefault(); if (name.trim()) void keep() }}>
          <div className="grow"><TextField label={`Keep what is set for ${sayPlace(m, scope)} as`} value={name} maxLength={120} placeholder="For example: Evening with lamps" wrong={wrong || undefined} onText={setName} /></div>
          <button type="submit" className="btn main" disabled={busy || !name.trim()}>Keep</button>
        </form>
      ) : null}
    </Dialog>
  )
}
/** One value in several museums: a draft in each of them. */
export function InMuseums({ museum, l, value, others, onClose }: { museum: string; l: ControlLine; value: Json; others: MuseumCard[]; onClose: () => void }) {
  const toast = useToast()
  const [to, setTo] = useState<string[]>([])
  const [got, setGot] = useState<FillAllAnswer | null>(null)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const name = (id: string) => others.find((x) => x.id === id)?.name ?? id
  const go = async () => {
    setBusy(true)
    setWrong('')
    try {
      const a = await api<FillAllAnswer>(path(['controls', 'fill']), { method: 'POST', body: { values: { [l.id]: value }, museums: to } satisfies FillAllBody })
      for (const x of a.items) again(x.museum)
      if (a.items.every((x) => x.changes.length && !x.problem)) { toast(`In the draft of ${count(a.items.length, 'museum')}. Each is published in its own museum.`); return onClose() }
      setGot(a)
    } catch (e) {
      setWrong(words(e))
    }
    setBusy(false)
  }
  return (
    <Dialog title="The same in other museums" fixed={busy} onClose={onClose} foot={got ? <button type="button" className="btn main" onClick={onClose}>Close</button> : <button type="button" className="btn main" disabled={busy || !to.length} onClick={() => void go()}>{busy ? 'One moment' : 'Put it in their drafts'}</button>}>
      <p><b>{l.name}: {sayValue(l, value)}</b></p>
      {got ? (
        <ul className="plain rows" role="status">{got.items.map((x) => <li key={x.museum} className="wrap"><b>{name(x.museum)}:</b> {x.problem ?? x.skipped[0]?.why ?? (x.changes.length ? 'in the draft.' : 'it is so already.')}</li>)}</ul>
      ) : (
        <>
          <fieldset className="stack tight"><legend className="name">In which museums</legend>{others.filter((x) => x.id !== museum).map((x) => <Tick key={x.id} label={x.name} checked={to.includes(x.id)} onFlip={(on) => setTo((p) => (on ? [...p, x.id] : p.filter((y) => y !== x.id)))} />)}</fieldset>
          <p className="s">It becomes a draft for each whole museum, and is published in each museum by itself. A museum that has no such value says so.</p>
        </>
      )}
      <div role="alert" className="bad bold">{wrong}</div>
    </Dialog>
  )
}
