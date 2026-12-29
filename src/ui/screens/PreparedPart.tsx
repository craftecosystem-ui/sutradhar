'use client'
/** What an agent or a person has made ready: it waits here until a person opens it, looks, and presses. */
import { useState } from 'react'
import type { Prepared, PreparedNow } from '../../shared/types'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { may, useMe } from '../lib/me'
import { refresh, useGet } from '../lib/useGet'
import { count, when } from '../lib/when'

export const endPrepared = (museum: string, id: string, state: 'done' | 'set_aside') => api<Prepared>(path(['museums', museum, 'prepared', id]), { method: 'PATCH', body: { state } }).finally(() => refresh(path(['museums', museum, 'prepared'])))

/** `onOpen`: takes it over into the screen, where the usual button is. `names`: how the rules are called. */
export function PreparedPart({ museum, kind, onOpen, names, opens }: { museum: string; kind: Prepared['kind']; onOpen: (p: PreparedNow) => void; names?: (id: string) => string; /** What the button that takes it over is called; null: this person may only look. */ opens: string | null }) {
  const me = useMe()
  const toast = useToast()
  const got = useGet<{ items: Prepared[] }>(path(['museums', museum, 'prepared']))
  const [seen, setSeen] = useState<PreparedNow | null>(null)
  const [busy, setBusy] = useState('')
  const list = got.data?.items.filter((p) => p.kind === kind && p.state === 'waiting') ?? []
  if (!list.length) return null
  const run = async (id: string, f: () => Promise<void>) => {
    setBusy(id)
    try {
      await f()
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
    setBusy('')
  }
  const called = (ids: string[]) => ids.map((x) => names?.(x) ?? x).join('; ')
  return (
    <section aria-labelledby={`ready-${kind}`} className="stack">
      <h2 id={`ready-${kind}`}>{kind === 'rules' ? 'Other rules are wished for' : kind === 'house' ? 'Another way of writing is wished for' : 'Made ready, waiting for a person'}</h2>
      {list.map((p) => {
        const now = seen?.id === p.id ? seen : null
        return (
          <div key={p.id} className="stack tight" style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
            <div className="line">
              <span className="grow wrap" style={{ flexBasis: 260 }}>
                <b>{p.note || (kind === 'rules' ? 'Rules before publishing' : kind === 'house' ? 'Its manner and its words' : count(p.waiting, 'change'))}</b>
                <br />
                <span className="mute small">
                  {[p.agent ? `${p.agent}, for ${p.by}` : p.by, when(p.at), p.wished ? `wished for ${when(p.wished)}` : ''].filter(Boolean).join(' · ')}
                </span>
              </span>
              <button type="button" className="btn" disabled={!!busy} onClick={() => void run(p.id, async () => setSeen(now ? null : await api<PreparedNow>(path(['museums', museum, 'prepared', p.id]))))}>
                {busy === p.id ? 'Checking' : now ? 'Close' : 'Look at it'}
              </button>
              {p.by === me.person.email || may(me, museum, kind === 'rules' ? 'people' : kind === 'house' ? 'words' : 'publish') ? (
                <button type="button" className="btn" disabled={!!busy} onClick={() => void run(p.id, async () => void (await endPrepared(museum, p.id, 'set_aside')))}>
                  Set aside
                </button>
              ) : null}
            </div>
            {now ? (
              <>
                <p className="wrap">In the words of who made it: “{now.why}”</p>
                {now.adds.length ? <p>Would be asked from now on: {called(now.adds)}.</p> : null}
                {now.takesAway.length ? <p className="bad bold">Would no longer be asked: {called(now.takesAway)}.</p> : null}
                {now.changed.length ? (
                  <div>
                    <b>Not as it was when it was made ready:</b>
                    <ul>
                      {now.changed.map((x, i) => (
                        <li key={i}>{x.message}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {now.untaken ? <p className="bad">{count(now.untaken, 'change')} of these nobody has taken yet. Take or refuse them under “Walk and review” first.</p> : null}
                {opens ? <div>
                  <button type="button" className="btn main" onClick={() => (onOpen(now), setSeen(null))}>
                    {opens}
                  </button>
                </div> : null}
              </>
            ) : null}
          </div>
        )
      })}
    </section>
  )
}
