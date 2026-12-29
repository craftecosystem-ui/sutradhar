'use client'
import { useRouter } from 'next/navigation'
import { useState, type ReactNode } from 'react'
import type { ChangesAnswer, Copies as All, Copy, CopyPlan } from '../../../shared/types'
import { Dialog, Sure } from '../../controls/Dialog'
import { SelectField, Tick } from '../../controls/Field'
import { Loaded } from '../../controls/State'
import { useToast } from '../../controls/Toast'
import { api, path, words } from '../../lib/api'
import { apiAt } from '../../lib/base'
import { may, useMe } from '../../lib/me'
import { href } from '../../lib/pages'
import { ended } from '../../lib/publications'
import { know, refresh, useGet } from '../../lib/useGet'
import { count, size, when } from '../../lib/when'

const WHY: Record<Copy['why'], string> = { hand: 'Made by hand', clock: 'Made by the clock', publishing: 'Before publishing' }
/** The nightly copy did not come: said loudly, with the reason where it is known. */
export function CopiesMissing({ of, children }: { of: All['missing'] | undefined; children?: ReactNode }) {
  return of ? (
    <div className="line-off line" role="alert">
      <span className="grow">
        <b>{of.nights > 1 ? `No copy was made for ${of.nights} nights` : 'Last night no copy was made'}.</b> The last one is of {when(of.since)}. {of.why ? ended(of.why) : ''}
      </span>
      {children}
    </div>
  ) : null
}
export function Copies({ museum }: { museum: string }) {
  const me = useMe()
  const toast = useToast()
  const router = useRouter()
  const key = path(['museums', museum, 'copies'])
  const sees = may(me, museum, 'settings')
  const owner = may(me, museum, 'people')
  const got = useGet<All>(sees ? key : null)
  const [list, setList] = useState(false)
  const [ask, setAsk] = useState<{ what: 'back' | 'delete'; copy: Copy } | null>(null)
  const [busy, setBusy] = useState(false)
  const plan = async (p: Partial<CopyPlan>) => {
    try {
      know(key, await api<All>(key, { method: 'PUT', body: p }))
      toast('Saved.')
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
  }
  const make = async () => {
    setBusy(true)
    try {
      await api<Copy>(key, { method: 'POST', body: {} })
      refresh(key)
      toast('A copy is made.')
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy(false)
  }
  return (
    <section aria-labelledby="cp" className="stack">
      <h2 id="cp">Copies kept safe</h2>
      {!sees ? (
        <p>An owner or an editor sees the copies.</p>
      ) : (
        <Loaded got={got} what="Reading the copies">
          {(c) => (
            <>
              <CopiesMissing of={c.missing} />
              <div className="pair">
                <SelectField label="Made" disabled={!owner} value={c.plan.every} options={[{ value: 'night', label: 'Every night' }, { value: 'hour', label: 'Every hour' }, { value: 'week', label: 'Every week' }, { value: 'off', label: 'Only by hand' }]} onPick={(every) => void plan({ every })} />
                <SelectField label="Kept for" disabled={!owner} value={String(c.plan.keep)} options={[...new Set([7, 30, 90, 365, c.plan.keep])].sort((a, b) => a - b).map((d) => ({ value: String(d), label: count(d, 'day') }))} onPick={(v) => void plan({ keep: Number(v) })} />
              </div>
              <Tick label="A copy before every publication" checked={c.plan.before} disabled={!owner} onFlip={(before) => void plan({ before })} />
              <p className="mute small">
                {c.items[0] ? `The last one: ${when(c.items[0].at)}, ${count(c.items[0].records, 'record')}, ${size(c.items[0].size)}.` : 'There is no copy yet.'} {c.plan.every !== 'off' && !c.checkedAt ? 'The clock that makes them has not run yet.' : ''} {c.items[0] && c.checkedAt && Date.parse(c.checkedAt) - Date.parse(c.items[0].at) > 3600_000 ? `Looked again ${when(c.checkedAt)}: nothing had changed, so no new copy was needed.` : ''} Records are copied; pictures and models are named, not copied.
              </p>
              <div className="line">
                <button type="button" className="btn" disabled={busy} onClick={() => void make()}>
                  {busy ? 'One moment' : 'Make one now'}
                </button>
                <button type="button" className="btn" disabled={!c.items.length} onClick={() => setList(true)}>
                  Go back to a day
                </button>
              </div>
              {list ? (
                <Dialog title="Copies kept safe" wide onClose={() => setList(false)}>
                  <p>Going back changes nothing for visitors at once: what differs comes into the draft, to be looked at and published.</p>
                  <ul className="rows" style={{ listStyle: 'none', padding: 0 }}>
                    {c.items.map((x) => (
                      <li key={x.id} className="line" style={{ padding: '10px 0' }}>
                        <span className="grow">
                          <b>{when(x.at)}</b>
                          <br />
                          <span className="mute small">
                            {WHY[x.why]}
                            {x.by ? `, ${x.by}` : ''}. {count(x.records, 'record')}, {size(x.size)}.
                          </span>
                        </span>
                        {may(me, museum, 'publish') ? (
                          <button type="button" className="btn small" aria-label={'Go back to ' + when(x.at)} onClick={() => setAsk({ what: 'back', copy: x })}>
                            Go back
                          </button>
                        ) : null}
                        <a className="btn small" href={apiAt(path(['museums', museum, 'copies', x.id]))} download aria-label={'Take out the copy of ' + when(x.at)}>
                          Take out
                        </a>
                        {owner ? (
                          <button type="button" className="btn small danger" aria-label={'Delete the copy of ' + when(x.at)} onClick={() => setAsk({ what: 'delete', copy: x })}>
                            Delete
                          </button>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </Dialog>
              ) : null}
              {ask?.what === 'back' ? (
                <Sure title={`Go back to ${when(ask.copy.at)}?`} yes="Put it into the draft" onClose={() => setAsk(null)} onYes={async () => {
                  const a = await api<ChangesAnswer>(path(['museums', museum, 'copies', ask.copy.id, 'back']), { method: 'POST', body: {} })
                  refresh(path(['museums', museum]))
                  refresh('/museums')
                  toast(`${count(a.changes.length, 'change')} in the draft.`)
                  router.push(href(museum, 'publishing'))
                }}>
                  <p>Every record becomes again what it was then, in the draft. Works made since are marked to be taken away. Visitors see it when you publish.</p>
                </Sure>
              ) : null}
              {ask?.what === 'delete' ? (
                <Sure title="Put this copy in the bin?" yes="Put in the bin" danger onClose={() => setAsk(null)} onYes={async () => { await api(path(['museums', museum, 'copies', ask.copy.id]), { method: 'DELETE' }); refresh(key); toast('The copy is in the bin.') }}>
                  <p>{when(ask.copy.at)}. It can be put back from the bin.</p>
                </Sure>
              ) : null}
            </>
          )}
        </Loaded>
      )}
    </section>
  )
}
