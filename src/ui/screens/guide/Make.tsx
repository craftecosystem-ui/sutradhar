'use client'
/** Work that a service does for one record or for many: the spoken guide, translations, and what pictures show. The price is said before it begins, and all of it is proposed. */
import Link from 'next/link'
import { useEffect, useState, type ReactNode } from 'react'
import type { Manifest } from '../../../shared/manifest'
import type { Estimate, Job, MakeBody, MakeStart, RecordRef, Services } from '../../../shared/types'
import { Dialog } from '../../controls/Dialog'
import { Tick } from '../../controls/Field'
import { Icon } from '../../controls/icons'
import { Wait } from '../../controls/State'
import { useToast } from '../../controls/Toast'
import { api, path, words } from '../../lib/api'
import { may, useMe } from '../../lib/me'
import { href } from '../../lib/pages'
import { mayMake } from '../../lib/services'
import { hasWords, worded } from '../../lib/translate'
import { refresh, useGet } from '../../lib/useGet'
import { count } from '../../lib/when'
import { useAsking } from '../agents/Askers'
import { useLookOnly } from '../../shell/LookOnly'

export type Kind = 'guide' | 'translate' | 'describe'
const rupees = (n: number) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 })
const useWho = (museum: string, kind: Kind) => useGet<Services>(path(['museums', museum, 'services'])).data?.uses.find((u) => u.use === (kind === 'describe' ? 'pictures' : kind))
const SAYS = {
  guide: { none: 'No voice is chosen for this museum yet.', way: 'Voices', one: 'Have it spoken', many: (n: string) => `Have ${n} spoken`, again: 'Also what has been spoken already', thing: 'sound', nothing: 'There is nothing to speak.', begun: 'It is being spoken. It stands among the jobs, under Agents.', then: 'Each sound says that a machine spoke it. Visitors hear it only after a person has taken it and published.' },
  describe: { none: 'No service describes pictures for you here yet. It needs a key with a limit, the museum’s or one of your own.', way: 'Who does what', one: 'Have the picture described', many: (n: string) => `Have the pictures of ${n} described`, again: 'Also what a machine has described already', thing: 'picture', nothing: 'There is no picture without words.', begun: 'It is being described. You read it under Agents, beside the picture, and take what is right.', then: 'What a person has written always stays. Each description is marked as made by a machine; look at the picture before you take it.' },
  translate: { none: 'No service translates for you here yet. It needs a key with a limit, the museum’s or one of your own.', way: 'Who does what', one: 'Have it translated', many: (n: string) => `Have ${n} translated`, again: 'Also what has a translation already', thing: 'translation', nothing: 'There is nothing to translate.', begun: 'It is being translated. You read it under Agents, and take what is right.', then: 'What visitors see now is translated, not what waits in a draft. Each translation is marked as made by a machine and not read yet; visitors see it only after a person has taken it and published.' },
}
/** Offered only where somebody can do it; else the way there. */
export function MakeButton({ museum, kind, onClick, children, quiet, brief, told, small = true }: { museum: string; kind: Kind; /** Says nothing where nobody can do it. */ quiet?: boolean; /** Among other buttons, where the same is said nearby. */ brief?: boolean; /** Only the sentence for whom nobody has allowed it: there is nothing to press here now. */ told?: boolean; small?: boolean; onClick: () => void; children: string }) {
  const use = useWho(museum, kind), me = useMe(), held = useLookOnly(museum), asks = useAsking(museum)
  // translations are kept beside the museum until they are published, so they may wait even where nothing can be published yet
  if (!use || (kind === 'guide' ? held || !may(me, museum, 'works') : kind === 'describe' ? !may(me, museum, 'works') : !may(me, museum, 'words') && !may(me, museum, 'works'))) return null
  // the museum pays for it: whom no owner has allowed is told who can; who pays with a key of their own needs nobody's yes
  const can = mayMake(use, me.access[museum]?.role === 'translator', !!asks?.may)
  if (can === 'ask') return asks && !brief ? <p className="s wrap" style={{ order: 1, flex: '1 0 100%' }}><b>{children}:</b> {asks.why}</p> : null
  if (told) return null
  if (can === 'go' && (kind !== 'guide' || Object.keys(use.voices).length)) return <button type="button" className={'btn' + (small ? ' small' : '')} onClick={onClick}><Icon name={kind === 'guide' ? 'sound' : kind === 'describe' ? 'picture' : 'languages'} size={18} />{children}</button>
  if (quiet) return null
  return <p className="s">{can === 'why' ? use.why : SAYS[kind].none} <Link className="btn small" href={href(museum, 'connections')}>{SAYS[kind].way}</Link></p>
}
export function Make({ museum, m, kind, records: all, pick, begin = [], head, at, onClose }: { museum: string; m: Manifest; kind: Kind; /** null: they are still being read. */ records: RecordRef[] | null; /** Which of them it is about, for the languages that are ticked. Absent: all. */ pick?: (langs: string[], again: boolean) => RecordRef[]; /** Languages that are ticked at first. */ begin?: string[]; /** What is asked before the languages. */ head?: ReactNode | ((langs: string[], again: boolean) => ReactNode); /** Only the text at this place. */ at?: string; onClose: () => void }) {
  const toast = useToast(), says = SAYS[kind], tongues = kind !== 'describe'
  const use = useWho(museum, kind)
  const has = new Set(hasWords(m).filter((t) => all?.some((r) => r.type === t.id)).flatMap((t) => worded(t).flatMap((f) => f.translations?.languages ?? [])))
  const can = m.languages.filter((l) => (kind === 'guide' ? use?.voices[l.id] : l.id !== 'en' && has.has(l.id)))
  const [picked, setLangs] = useState<string[]>(begin)
  const langs = picked.filter((l) => can.some((x) => x.id === l))
  const [again, setAgain] = useState(false)
  const records = all && pick ? pick(langs, again) : all
  const [seen, setSeen] = useState<{ of: string; e?: Estimate; wrong?: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState('')
  const body: MakeBody = kind === 'describe' ? { kind, records: records ?? [], ...(again ? { again: true } : {}) }  : { kind, records: records ?? [], langs, ...(at && kind === 'guide' ? { path: at } : {}), ...(again ? { again: true } : {}) }, of = JSON.stringify(body), ready = (!tongues || langs.length > 0) && !!records?.length
  useEffect(() => {
    if (!ready) return
    let gone = false
    const t = setTimeout(() => api<Estimate>(path(['museums', museum, 'make', 'estimate']), { method: 'POST', body: JSON.parse(of) as MakeBody }).then((e) => !gone && setSeen({ of, e }), (e: unknown) => !gone && setSeen({ of, wrong: words(e) })), 300)
    return () => { gone = true; clearTimeout(t) }
  }, [of, museum, ready])
  const now = seen?.of === of && ready ? seen : null, e = now?.e, n = e ? (kind === 'guide' ? e.sounds : kind === 'describe' ? e.pictures : e.records) : 0
  const go = async () => {
    if (!e) return
    setBusy(true)
    setFailed('')
    try {
      await api<Job>(path(['museums', museum, 'make']), { method: 'POST', body: { ...body, most: e.rupees } satisfies MakeStart })
      refresh(path(['museums', museum]))
      toast(says.begun)
      onClose()
    } catch (x) {
      setFailed(words(x))
      setBusy(false)
    }
  }
  return (
    <Dialog title={!records || records.length === 1 ? says.one : says.many(records.length ? count(records.length, 'record') : 'records')} fixed={busy} onClose={onClose} foot={<button type="button" className="btn main" disabled={busy || !n || !e?.room} onClick={() => void go()}>{e && n ? `Begin, for at most ${rupees(e.rupees)}` : 'Begin'}</button>}>
      {typeof head === 'function' ? head(langs, again) : head}
      {!records ? <Wait what="Reading the records" /> : !all?.length ? <p role="status">{says.nothing}</p> : (
        <>
          {tongues ? <fieldset className="stack tight">
            <legend className="name">{kind === 'guide' ? 'In which languages' : 'Into which languages'}</legend>
            <div className="ticks">{can.map((l) => <Tick key={l.id} label={l.name} note={kind === 'guide' ? use?.voices[l.id]?.name : undefined} checked={langs.includes(l.id)} onFlip={(on) => setLangs(on ? [...langs, l.id] : langs.filter((x) => x !== l.id))} />)}</div>
          </fieldset> : null}
          {kind === 'guide' && can.length < m.languages.length ? <p className="s">Other languages have no voice yet. An owner chooses them under Connections.</p> : null}
          {kind === 'describe' && all.length === 1 ? null : <Tick label={says.again} checked={again} onFlip={setAgain} />}
          <div role="status">
            {tongues && !langs.length ? <p className="s">Choose a language. The price is said before anything begins.</p> : !records.length ? <p><b>{says.nothing}</b></p> : now?.wrong ? null : !e ? <Wait what="Working out the price" /> : (
              <div className="stack tight">
                <p><b>{n ? `${count(n, says.thing)}, at most ${rupees(e.rupees)} without tax.` : says.nothing}</b></p>
                {e.why ? <p className="bad bold">{e.why}</p> : null}
                {n ? <p className="s">{e.sends}</p> : null}
                {e.skipped.length ? <details><summary>{e.skipped.length} left out</summary><ul>{e.skipped.slice(0, 100).map((s, i) => <li key={i}>{s.title}{s.lang ? `, ${m.languages.find((l) => l.id === s.lang)?.name ?? s.lang}` : ''}: {s.why}</li>)}</ul></details> : null}
              </div>
            )}
          </div>
          <p className="s">{says.then}</p>
        </>
      )}
      <div role="alert" className="bad bold">{failed || now?.wrong}</div>
    </Dialog>
  )
}
