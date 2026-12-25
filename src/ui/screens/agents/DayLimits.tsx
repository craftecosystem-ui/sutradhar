'use client'
/** What the museum's own agent is kept to in a day: money, acts, and what it may touch. An owner alone sets it. */
import { useState } from 'react'
import { AREAS, type Area } from '../../../shared/control'
import type { AgentLimits, AgentLimitsBody } from '../../../shared/types'
import { Dialog } from '../../controls/Dialog'
import { NumberField } from '../../controls/NumberField'
import { Refused } from '../../controls/State'
import { useToast } from '../../controls/Toast'
import { api, path, words } from '../../lib/api'
import { AREA } from '../../lib/lines'
import { may, useMe } from '../../lib/me'
import { useManifest } from '../../lib/museum'
import { know, useGet } from '../../lib/useGet'
import { count } from '../../lib/when'
import { Ticks } from '../LimitsPart'

const rupees = (n: number) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 })
export function DayLimits({ museum }: { museum: string }) {
  const key = path(['museums', museum, 'agent', 'limits']), got = useGet<AgentLimits>(key), l = got.data
  const m = useManifest(museum).data
  const owner = may(useMe(), museum, 'people')
  const [open, setOpen] = useState(false)
  if (got.error) return <Refused error={got.error} again={got.again} />
  if (!l || !m) return <span className="bone" style={{ height: 60 }} />
  const types = [...m.types.map((t) => ({ id: t.id, name: t.plural })), { id: 'value', name: 'Values listed under Everything' }]
  const names = (ids: string[], all: { id: string; name: string }[]) => ids.map((i) => all.find((x) => x.id === i)?.name ?? i).join(', ')
  const only = [l.types && `Changes only: ${names(l.types, types)}.`, l.langs && `Only words in ${names(l.langs, m.languages)}.`, l.areas && `Only what Everything lists under ${l.areas.map((a) => AREA[a]).join(', ')}.`].filter(Boolean)
  return (
    <section className="stack tight" aria-labelledby="day-limits">
      <h3 id="day-limits">What the museum’s own agent may do in a day</h3>
      <p>Today: {rupees(l.today.money)}{l.money === null ? '' : ` of ${rupees(l.money)}`}, {count(l.today.acts, 'act')}{l.acts === null ? '' : ` of ${l.acts.toLocaleString('en-IN')}`}. {l.money === null && l.acts === null ? 'The day has no limit of its own.' : ''}</p>
      {only.map((x) => <p key={x as string}>{x}</p>)}
      {owner ? <div className="line"><button type="button" className="btn" onClick={() => setOpen(true)}>Change the limits</button></div> : <p className="s">An owner sets it.</p>}
      {open ? <Set k={key} l={l} types={types} langs={m.languages.filter((x) => x.id !== 'en')} onClose={() => setOpen(false)} /> : null}
    </section>
  )
}
function Set({ k, l, types, langs, onClose }: { k: string; l: AgentLimits; types: { id: string; name: string }[]; langs: { id: string; name: string }[]; onClose: () => void }) {
  const toast = useToast()
  const [v, setV] = useState<Required<AgentLimitsBody>>({ money: l.money, acts: l.acts, types: l.types, langs: l.langs, areas: l.areas })
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const save = async () => {
    setBusy(true)
    setWrong('')
    try {
      know(k, await api<AgentLimits>(k, { method: 'PUT', body: v satisfies AgentLimitsBody }))
      toast('Saved.')
      onClose()
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  return (
    <Dialog title="What the agent may do in a day" fixed={busy} onClose={onClose} foot={<button type="button" className="btn main" disabled={busy} onClick={() => void save()}>{busy ? 'Saving' : 'Save'}</button>}>
      <div className="pair">
        <NumberField label="Money in a day" unit="₹" min={0} value={v.money ?? undefined} onValue={(n) => setV({ ...v, money: n ?? null })} />
        <NumberField label="Acts in a day" min={0} value={v.acts ?? undefined} onValue={(n) => setV({ ...v, acts: n ?? null })} />
      </div>
      <p className="s">Empty: no limit for the day; the limit of the month holds in any case. An act is one change, point or task it writes. A day begins at midnight in India. When the money of a day is used up, a job is paused and can go on the next day.</p>
      <Ticks name="Only these kinds of record" note="It reads the rest, but changes nothing else." all={types} chosen={v.types} busy={busy} onChoose={(t) => setV({ ...v, types: t })} />
      {langs.length ? <Ticks name="Only words in these languages" note="It changes nothing but these translations." all={langs} chosen={v.langs} busy={busy} onChoose={(t) => setV({ ...v, langs: t })} /> : null}
      <Ticks name="Only these parts of the museum" note="It then changes only what Everything lists in them. The fields of the works themselves belong to “Works”." all={AREAS.map((a) => ({ id: a, name: AREA[a] }))} chosen={v.areas} busy={busy} onChoose={(t) => setV({ ...v, areas: t as Area[] | null })} />
      <div role="alert" className="bad bold">{wrong}</div>
    </Dialog>
  )
}
