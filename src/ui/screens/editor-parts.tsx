'use client'
/** History of one record, from the museum's own books; putting an older version back is a draft. */
import { useState } from 'react'
import type { Version } from '../../shared/types'
import { Dialog } from '../controls/Dialog'
import { Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { path, words } from '../lib/api'
import { sayClash } from '../lib/clash'
import { change, takeBack } from '../lib/edits'
import { useGet } from '../lib/useGet'
import { typeOf, type Field } from '../../shared/manifest'
import { Icon } from '../controls/icons'
import { SelectField } from '../controls/Field'
import { differences } from '../lib/fields'
import { useManifest } from '../lib/museum'
import { at, hasGone, isGone, same, say } from '../lib/value'
import { when } from '../lib/when'

const OP: Record<string, string> = { create: 'Made', update: 'Changed', delete: 'Taken away', restore: 'Put back', before: 'As it was before Sutradhar' }
export function History({ museum, type, id, exhibition, base, mayWrite, onClose, onBack }: { museum: string; type: string; id: string; exhibition: string | null; base: string; mayWrite: boolean; onClose: () => void; onBack: () => void }) {
  const got = useGet<{ items: Version[] }>(path(['museums', museum, 'history'], { type, id, exhibition }))
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const back = async (rev: number) => {
    setBusy(true)
    try {
      const o = await change(museum, [{ type, id, op: 'restore', path: '', value: rev, base, ...(exhibition ? { exhibition } : {}) }])
      if (!o.kept.length) throw new Error(o.refused[0]?.message ?? sayClash(o.conflicts) + '. Load the page again.')
      toast({ text: 'The older version is in your draft. Visitors see it when you publish.', undo: () => void takeBack(museum, o.kept).then(onBack, (e: unknown) => toast({ text: words(e), bad: true })) })
      onBack()
      onClose()
    } catch (e) {
      toast({ text: words(e), bad: true })
      setBusy(false)
    }
  }
  return (
    <Dialog title="Earlier versions" wide onClose={onClose}>
      <Loaded got={got}>
        {({ items }) =>
          items.length ? (
            <>
            {items.filter((v) => v.item).length > 1 ? <Beside museum={museum} type={type} items={items.filter((v) => v.item)} /> : null}
            <ol className="rows" style={{ listStyle: 'none', padding: 0 }}>
              {items.map((v, i) => (
                <li key={v.rev} className="stack tight" style={{ padding: '14px 0' }}>
                  <div className="line">
                    <span className="grow">
                      <b>{OP[v.op] ?? v.op}</b> {when(v.at)}
                      {v.by ? `, ${v.by}` : ''}
                    </span>
                    {/* a version with a maker’s words that were taken back is only to be read */}
                    {i > 0 && v.item && mayWrite && !hasGone(v.item) ? (
                      <button type="button" className="btn small" disabled={busy} aria-label={`Put back the version of ${when(v.at)}`} onClick={() => void back(v.rev)}>
                        Put back
                      </button>
                    ) : null}
                  </div>
                  {v.changed.filter((c) => c.path === '').length ? <div className="mute">The whole record as it was then{v.item ? '' : ', before it was taken away'}.</div> : null}
                  {v.changed.filter((c) => c.path !== '').map((c) => (
                    <div key={c.path} className="wrap">
                      {c.label}: <span className="mute"><Was v={c.before} /></span> became <Was v={c.after} />
                    </div>
                  ))}
                </li>
              ))}
            </ol>
            </>
          ) : (
            <p>There are no earlier versions.</p>
          )
        }
      </Loaded>
    </Dialog>
  )
}
/** A value of an older version. Where a maker took their words back there is only a note that they stood here, and nothing to copy. */
function Was({ v, f }: { v: unknown; f?: Field }) {
  return isGone(v) ? <em className="gone"><Icon name="lock" size={14} /> {v}</em> : <>{say(v, f)}</>
}
/** Two versions side by side: only the fields that differ. */
function Beside({ museum, type, items }: { museum: string; type: string; items: Version[] }) {
  const m = useManifest(museum).data
  const [open, setOpen] = useState(false)
  const [a, setA] = useState(String(items[1].rev)), [b, setB] = useState(String(items[0].rev))
  if (!open) return <div><button type="button" className="btn" onClick={() => setOpen(true)}>Compare two versions</button></div>
  const t = m && typeOf(m, type), one = items.find((v) => String(v.rev) === a), two = items.find((v) => String(v.rev) === b)
  const options = items.map((v) => ({ value: String(v.rev), label: `${when(v.at)}${v.by ? ', ' + v.by : ''}` }))
  const differ = t ? differences(t.fields, one?.item, two?.item) : []
  return (
    <section className="stack beside" aria-label="Compare two versions">
      <div className="pair">
        <SelectField label="This version" value={a} options={options} onPick={(v) => setA(v || a)} />
        <SelectField label="Beside this one" value={b} options={options} onPick={(v) => setB(v || b)} />
      </div>
      {!t ? null : !differ.length ? <p role="status">{a === b ? 'Choose two different versions.' : same(one?.item, two?.item) ? 'Both are the same.' : 'They differ only in something this page has no field for.'}</p> : differ.map((f) => (
        <div key={f.path} className="stack tight">
          <span className="name">{f.label}</span>
          <div className="pair"><div className="wrap side-value"><Was v={at(one?.item, f.path)} f={f.field} /></div><div className="wrap side-value"><Was v={at(two?.item, f.path)} f={f.field} /></div></div>
        </div>
      ))}
    </section>
  )
}
