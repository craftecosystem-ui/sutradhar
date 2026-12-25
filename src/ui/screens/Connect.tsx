'use client'
/** An agent’s program asks to be connected. The person sees who asks and where the answer goes, and chooses how much it may do. */
import { useState } from 'react'
import type { AgentScope, ConnectAsk, ConnectionLimits } from '../../shared/types'
import { Loaded } from '../controls/State'
import { api, path, words } from '../lib/api'
import { levels } from '../lib/connect'
import { useMe } from '../lib/me'
import { safeUrl } from '../lib/safeUrl'
import { useGet } from '../lib/useGet'
import { when } from '../lib/when'
import { Title } from '../shell/Title'
import { ALL, LimitsPart } from './LimitsPart'

export function Connect({ id }: { id: string }) {
  const got = useGet<ConnectAsk>(path(['connect', id]))
  return (
    <main id="page" className="page" tabIndex={-1}>
      <Loaded got={got} what="Reading what is asked">
        {(a) => <Ask key={a.id} a={a} />}
      </Loaded>
    </main>
  )
}
function Ask({ a }: { a: ConnectAsk }) {
  const me = useMe()
  const can = levels(a.scopes)
  // the widest one is never chosen for the person
  const [level, setLevel] = useState<AgentScope>(can.some((l) => l.id === 'propose') ? 'propose' : 'read')
  const [limits, setLimits] = useState<ConnectionLimits>(ALL)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const where = a.here ? 'a program on this computer' : a.host
  const answer = async (allow: boolean) => {
    setBusy(true)
    setWrong('')
    try {
      const { to } = await api<{ to: string }>(path(['connect', a.id]), { method: 'POST', body: allow ? { allow, scopes: can.find((l) => l.id === level)?.scopes ?? ['read'], limits } : { allow } })
      const url = safeUrl(to, 'link')
      if (!url) throw new Error('The program gave no address to return to. Nothing more happens here; close this page.')
      window.location.assign(url)
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  return (
    <div className="stack" style={{ maxWidth: 620, gap: 24 }}>
      <Title>Connect an agent?</Title>
      <dl className="rows">
        {[['It calls itself', a.client], ['The answer goes to', where], ['It works as', me.person.email]].map(([k, v]) => (
          <div key={k} className="line" style={{ padding: '10px 0' }}>
            <dt className="mute" style={{ minWidth: 150 }}>
              {k}
            </dt>
            <dd className="grow wrap bold">{v}</dd>
          </div>
        ))}
      </dl>
      <p>Anybody can choose the name. Go on only if you have just asked for this yourself{a.here ? ', in a program on this computer' : ` and know ${a.host}`}.</p>
      <fieldset className="stack tight">
        <legend className="name">What may it do in your museums?</legend>
        {can.map((l) => (
          <label key={l.id} className="tick">
            <input type="radio" name="level" value={l.id} checked={level === l.id} disabled={busy} onChange={() => setLevel(l.id)} />
            <span>
              <b>{l.name}</b>
              <br />
              <span className="mute">{l.note}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <details>
        <summary>Keep it to less: some museums, records or languages</summary>
        <div className="stack" style={{ paddingTop: 12 }}>
          <LimitsPart choices={a.choices} value={limits} busy={busy} onChange={setLimits} />
        </div>
      </details>
      <p>
        <b>Always left to a person:</b> publishing, deleting for good, money, and who has access. It never gets more than your own role allows.
      </p>
      <div role="alert" className="bad bold">
        {wrong}
      </div>
      <div className="line">
        <button type="button" className="btn main" disabled={busy} onClick={() => void answer(true)}>
          {busy ? 'One moment' : 'Connect'}
        </button>
        <button type="button" className="btn" disabled={busy} onClick={() => void answer(false)}>
          Do not connect
        </button>
      </div>
      <p className="mute small">This question ends {when(a.until)}. You can disconnect the agent at any time under “Connections”.</p>
    </div>
  )
}
