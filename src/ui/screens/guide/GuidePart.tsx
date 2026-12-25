'use client'
/** The spoken guide of a record, or of many: what there is, in which languages, and what a new one costs before it begins. */
import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { ContentType, Manifest } from '../../../shared/manifest'
import type { Estimate, Guide, Job, MakeBody, MakeStart, RecordRef, Services } from '../../../shared/types'
import { Dialog } from '../../controls/Dialog'
import { Tick } from '../../controls/Field'
import { Icon } from '../../controls/icons'
import { Sound } from '../../controls/Sound'
import { Refused, Wait } from '../../controls/State'
import { useToast } from '../../controls/Toast'
import { api, path, words } from '../../lib/api'
import { may, useMe } from '../../lib/me'
import { href } from '../../lib/pages'
import { refresh, useGet } from '../../lib/useGet'
import { count } from '../../lib/when'
import { useLookOnly } from '../../shell/LookOnly'

const rupees = (n: number) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 })
/** Whether there is something of this kind that could be spoken: the server takes the first long text for visitors. */
export const spoken = (t: ContentType) => t.fields.some((f) => f.control === 'longtext' && !f.staffOnly && !/(^|\.)(alt|props)(\.|$)/.test(f.path))
const useVoices = (museum: string) => useGet<Services>(path(['museums', museum, 'services'])).data?.uses.find((u) => u.use === 'guide')

export function GuidePart({ museum, m, type, id, exhibition }: { museum: string; m: Manifest; type: string; id: string; exhibition: string | null }) {
  const got = useGet<{ items: Guide[] }>(path(['museums', museum, 'guide'], { type, id, exhibition }))
  const [make, setMake] = useState(false)
  const name = (l: string) => m.languages.find((x) => x.id === l)?.name ?? l
  return (
    <div className="stack tight">
      {got.error ? <Refused error={got.error} again={got.again} /> : !got.data ? <Wait what="Reading the guide" /> : got.data.items.map((g) => (
        <div key={g.file} className="stack tight spoken">
          <div className="line"><b className="grow">{name(g.lang)}</b>{g.old ? <span className="state changed">The text has changed since</span> : null}</div>
          <Sound src={g.url} label={`Spoken in ${name(g.lang)}`} />
          <p className="s">Spoken by a machine{g.made.voice ? `, ${g.made.voice}` : ''}. {g.read ? '' : 'It lies in the files; the museum has no place that plays it by itself.'}</p>
        </div>
      ))}
      {got.data && !got.data.items.length ? <p className="s">Nothing is spoken yet.</p> : null}
      <MakeButton museum={museum} onClick={() => setMake(true)}>Have it spoken</MakeButton>
      {make ? <MakeGuide museum={museum} m={m} records={[{ type, id, exhibition }]} onClose={() => setMake(false)} /> : null}
    </div>
  )
}
/** Offered only where a voice is chosen; else the way to one. */
export function MakeButton({ museum, onClick, children, quiet }: { museum: string; /** Says nothing where there is no voice. */ quiet?: boolean; onClick: () => void; children: string }) {
  const use = useVoices(museum), me = useMe(), held = useLookOnly(museum)
  if (!use || held || !may(me, museum, 'works')) return null
  if (use.usable && Object.keys(use.voices).length) return <div><button type="button" className="btn small" onClick={onClick}><Icon name="sound" size={18} />{children}</button></div>
  if (quiet) return null
  return <p className="s">No voice is chosen for this museum yet. <Link className="btn small" href={href(museum, 'connections')}>Voices</Link></p>
}
export function MakeGuide({ museum, m, records, onClose }: { museum: string; m: Manifest; records: RecordRef[]; onClose: () => void }) {
  const toast = useToast()
  const use = useVoices(museum)
  const can = m.languages.filter((l) => use?.voices[l.id])
  const [langs, setLangs] = useState<string[]>([])
  const [again, setAgain] = useState(false)
  const [seen, setSeen] = useState<{ of: string; e: Estimate } | null>(null)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const body: MakeBody = { kind: 'guide', records, langs, ...(again ? { again: true } : {}) }, of = JSON.stringify(body)
  useEffect(() => {
    if (!langs.length) return
    let gone = false
    const t = setTimeout(() => api<Estimate>(path(['museums', museum, 'make', 'estimate']), { method: 'POST', body: JSON.parse(of) as MakeBody }).then((e) => !gone && (setSeen({ of, e }), setWrong('')), (e: unknown) => !gone && setWrong(words(e))), 300)
    return () => { gone = true; clearTimeout(t) }
  }, [of, museum, langs.length])
  const e = seen?.of === of && langs.length ? seen.e : null
  const go = async () => {
    if (!e) return
    setBusy(true)
    try {
      await api<Job>(path(['museums', museum, 'make']), { method: 'POST', body: { ...body, most: e.rupees } satisfies MakeStart })
      refresh(path(['museums', museum]))
      toast('It is being spoken. It stands among the jobs, under Agents.')
      onClose()
    } catch (x) {
      setWrong(words(x))
      setBusy(false)
    }
  }
  return (
    <Dialog title={records.length === 1 ? 'Have it spoken' : `Have ${count(records.length, 'record')} spoken`} fixed={busy} onClose={onClose} foot={<button type="button" className="btn main" disabled={busy || !e?.sounds || !e.room} onClick={() => void go()}>{e?.sounds ? `Begin, for at most ${rupees(e.rupees)}` : 'Begin'}</button>}>
      <fieldset className="stack tight">
        <legend className="name">In which languages</legend>
        <div className="ticks">{can.map((l) => <Tick key={l.id} label={l.name} note={use!.voices[l.id].name} checked={langs.includes(l.id)} onFlip={(on) => setLangs((p) => (on ? [...p, l.id] : p.filter((x) => x !== l.id)))} />)}</div>
      </fieldset>
      {can.length < m.languages.length ? <p className="s">Other languages have no voice yet. An owner chooses them under Connections.</p> : null}
      <Tick label="Also what has been spoken already" checked={again} onFlip={setAgain} />
      <div role="status">
        {!langs.length ? <p className="s">Choose a language. The price is said before anything begins.</p> : wrong ? null : !e ? <Wait what="Working out the price" /> : (
          <div className="stack tight">
            <p><b>{e.sounds ? `${count(e.sounds, 'sound')}, at most ${rupees(e.rupees)} without tax.` : 'There is nothing to speak.'}</b></p>
            {e.why ? <p className="bad bold">{e.why}</p> : null}
            {e.sounds ? <p className="s">{e.sends}</p> : null}
            {e.skipped.length ? <details><summary>{e.skipped.length} left out</summary><ul>{e.skipped.slice(0, 100).map((s, i) => <li key={i}>{s.title}{s.lang ? `, ${m.languages.find((l) => l.id === s.lang)?.name ?? s.lang}` : ''}: {s.why}</li>)}</ul></details> : null}
          </div>
        )}
      </div>
      <p className="s">Each sound says that a machine spoke it. Visitors hear it only after a person has taken it and published.</p>
      <div role="alert" className="bad bold">{wrong}</div>
    </Dialog>
  )
}
