'use client'
/** What people write to one another on a record, a task or a point. Whoever is named sees it on Today and beside their own letter in the head. */
import { Fragment, useEffect, useId, useState } from 'react'
import type { Named, People, Remark, RemarkBody, RemarkOn } from '../../shared/types'
import { IconButton } from '../controls/Button'
import { Sure } from '../controls/Dialog'
import { LongField } from '../controls/Field'
import { Face } from '../controls/Person'
import { Refused } from '../controls/State'
import { TagsField } from '../controls/TagsField'
import { api, ApiError, path, words } from '../lib/api'
import { may, mayWork, useMe } from '../lib/me'
import { namedIn } from '../lib/remarks'
import { know, useGet } from '../lib/useGet'
import { when } from '../lib/when'

export interface On { kind: RemarkOn; id: string; type?: string; exhibition?: string | null }
const KEPT = 'sutradhar.remark:'
const read = (k: string): string => { try { return localStorage.getItem(k) ?? '' } catch { return '' } }
const keep = (k: string, v: string) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k) } catch { /* for this visit only */ } }

/** A person by name; a press says the address. Without a name the address stands there. */
function Who({ address, name }: { address: string; name: string | null | undefined }) {
  const [all, setAll] = useState(false)
  if (!name) return <>{address}</>
  return <><button type="button" className="word who-is" aria-expanded={all} aria-label={`${name}: ${all ? 'hide' : 'say'} the address`} onClick={() => setAll(!all)}>{name}</button>{all ? ` (${address})` : ''}</>
}
export function Remarks({ museum, on, under = 'h3' }: { museum: string; on: On; /** The rank of its heading in the page. */ under?: 'h2' | 'h3' }) {
  const me = useMe()
  const head = useId(), Heading = under
  const key = path(['museums', museum, 'remarks'], { kind: on.kind, id: on.id, type: on.type, exhibition: on.exhibition })
  const got = useGet<{ items: Remark[] }>(key)
  const mine = useGet<Named>('/me/named').data
  const gives = may(me, museum, 'people')
  const people = useGet<People>(gives ? '/people' : null).data?.people
  const draft = KEPT + key
  const [text, setText] = useState(() => read(draft))
  const [to, setTo] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState<{ field?: string; says: string } | null>(null)
  const [away, setAway] = useState<Remark | null>(null)
  const items = got.data?.items
  // seen here is read
  const fresh = (mine?.items ?? []).filter((n) => !n.read && items?.some((r) => r.id === n.id)).map((n) => n.id).join()
  useEffect(() => {
    if (fresh) void api<Named>('/me/named', { method: 'PATCH', body: { read: fresh.split(',') } }).then((n) => know('/me/named', n), () => undefined)
  }, [fresh])
  const writes = mayWork(me, museum)
  const called = (address: string) => people?.find((p) => p.pattern === address)?.name
  const known = [...new Set([...(items ?? []).flatMap((r) => [r.by, ...r.people.map((p) => p.address)]), ...(people ?? []).map((p) => p.pattern)])].filter((a) => a.includes('@') && !a.startsWith('@') && a !== me.person.email).sort()
  const send = async () => {
    if (!text.trim()) return setWrong({ field: 'text', says: 'Write something first.' })
    setBusy(true)
    setWrong(null)
    try {
      const all = [...new Set([...to.map((x) => x.toLowerCase()), ...namedIn(text)])]
      const r = await api<Remark>(key, { method: 'POST', body: { text: text.trim(), ...(all.length ? { people: all } : {}) } satisfies RemarkBody })
      know(key, { items: [...(items ?? []), r] })
      setText('')
      setTo([])
      keep(draft, '')
    } catch (e) {
      setWrong({ field: e instanceof ApiError ? e.field : undefined, says: words(e) })
    }
    setBusy(false)
  }
  return (
    <section className="stack tight remarks" aria-labelledby={head}>
      <Heading id={head}>Remarks</Heading>
      {got.error && !items ? <Refused error={got.error} again={got.again} /> : !items ? <span className="bone" style={{ height: 40 }} /> : items.length ? (
        <ol className="plain" aria-live="polite">
          {items.map((r) => (
            <li key={r.id}>
              <Face name={called(r.by) || r.by} size={28} />
              <div className="grow">
                <div className="s wrap"><b>{r.mine ? 'You' : <Who address={r.by} name={called(r.by)} />}</b>, {when(r.at)}</div>
                <p className="wrap" dir="auto">{r.text}</p>
                {r.people.length ? <div className="s wrap">For {r.people.map((p, i) => <Fragment key={p.address}>{i ? ', ' : ''}{p.address === me.person.email ? 'you' : <Who address={p.address} name={p.name || called(p.address)} />}</Fragment>)}</div> : null}
              </div>
              {r.mine || gives ? <IconButton icon="bin" size={18} label={`Delete the remark of ${r.mine ? 'your own' : r.by}, ${when(r.at)}`} onClick={() => setAway(r)} /> : null}
            </li>
          ))}
        </ol>
      ) : <p className="s">{writes ? 'No remark yet. What you write here stays among the people of this museum.' : 'No remark yet.'}</p>}
      {writes && items ? (
        <>
          <LongField label="Write a remark" rows={2} maxLength={4000} value={text} onText={(v) => { setText(v); keep(draft, v) }} wrong={wrong?.field === 'text' ? wrong.says : undefined} />
          {/* the rest is asked for once something is written */}
          {text.trim() || to.length ? (
            <>
              <TagsField label="Who should know of it" note="Whole addresses, of people who may see this museum. May stay empty." value={to} onTags={setTo} known={known} most={20} wrong={wrong?.field === 'people' ? wrong.says : undefined} />
              <div className="line"><button type="button" className="btn" disabled={busy || !text.trim()} onClick={() => void send()}>{busy ? 'One moment' : 'Write it'}</button></div>
            </>
          ) : null}
          <div role="alert" className="bad bold">{wrong && wrong.field !== 'text' && wrong.field !== 'people' ? wrong.says : ''}</div>
        </>
      ) : null}
      {away ? (
        <Sure title="Delete this remark?" yes="Delete it" danger onClose={() => setAway(null)} onYes={async () => { await api(path(['museums', museum, 'remarks', away.id]), { method: 'DELETE' }); know(key, { items: (items ?? []).filter((r) => r.id !== away.id) }) }}>
          <p>It goes for good, also for those who are named in it.</p>
        </Sure>
      ) : null}
    </section>
  )
}
