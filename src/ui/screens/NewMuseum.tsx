'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import type { Museum } from '../../shared/types'
import { SelectField, TextField } from '../controls/Field'
import { api, words } from '../lib/api'
import { useMe } from '../lib/me'
import { useMuseums } from '../lib/museum'
import { refresh } from '../lib/useGet'
import { Title } from '../shell/Title'
import { slug } from './content/NewRecord'
import { href } from '../lib/pages'

export function NewMuseum() {
  const me = useMe()
  const router = useRouter()
  const museums = useMuseums()
  const [name, setName] = useState('')
  const [craft, setCraft] = useState('')
  const [own, setOwn] = useState<string | null>(null)
  const [address, setAddress] = useState('')
  const [from, setFrom] = useState<'empty' | 'copy'>('empty')
  const [of, setOf] = useState('')
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const id = own ?? slug(name).slice(0, 60)
  const ready = (museums.data?.items ?? []).filter((m) => m.ready)
  if (!me.everywhere.includes('types'))
    return (
      <main id="page" className="page" tabIndex={-1}>
        <Title>New museum</Title>
        <p>Only an owner of every museum can begin a new one.</p>
      </main>
    )
  const make = async () => {
    if (!name.trim()) return setWrong('Give it a name.')
    if (!/^[a-z0-9][a-z0-9-]{0,59}$/.test(id)) return setWrong('The short name takes small letters without accents, numbers and “-”.')
    if (from === 'copy' && !of) return setWrong('Choose the museum it begins from.')
    setBusy(true)
    setWrong('')
    try {
      const m = await api<Museum>('/museums', { method: 'POST', body: { id, name: name.trim(), craft: craft.trim(), ...(address.trim() ? { address: address.trim() } : {}), start: from === 'copy' ? of : 'empty' } })
      refresh('/museums')
      refresh('/me')
      router.push(href(m.id, from === 'copy' ? 'content' : 'types'))
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  return (
    <main id="page" className="page" tabIndex={-1}>
      <Title>New museum</Title>
      <div className="cols">
        <div className="main stack" style={{ gap: 32 }}>
          <section className="stack" aria-labelledby="na">
            <h2 id="na">Name</h2>
            <TextField label="Name" value={name} maxLength={80} onText={setName} />
            <TextField label="Craft" value={craft} maxLength={60} placeholder="For example: weaving" onText={setCraft} />
            <TextField label="Short name" value={id} spellCheck={false} note="Made from the name. It cannot be changed later." onText={setOwn} />
            <TextField label="Web address" type="url" value={address} placeholder="https://" note="May stay empty until the museum is built." onText={setAddress} />
          </section>
          <section className="stack" aria-labelledby="st">
            <h2 id="st">Start from</h2>
            <div role="group" aria-labelledby="st" className="two">
              {([['empty', 'Empty', 'Nothing in it yet.'], ['copy', 'A museum you have', 'Takes its kinds of content, rooms, stands and languages. Works and settings stay behind.']] as const).map(([v, t, s]) => (
                <button key={v} type="button" className={'side-value' + (from === v ? ' on' : '')} aria-pressed={from === v} style={{ textAlign: 'start', cursor: 'pointer', background: from === v ? 'var(--tint)' : 'var(--paper)', color: 'var(--ink)' }} onClick={() => setFrom(v)}>
                  <b>{t}</b>
                  <br />
                  {s}
                </button>
              ))}
            </div>
            {from === 'copy' ? <SelectField label="Which" value={of} options={ready.map((m) => ({ value: m.id, label: m.name }))} onPick={setOf} /> : null}
            <p className="mute">Beginning from a plan file is not possible yet.</p>
          </section>
        </div>
        <aside aria-label="What will be made" className="side panel stack">
          <h2 className="wrap">{name.trim() || 'No name yet'}</h2>
          <dl className="rows">
            {[['Short name', id || 'Comes from the name'], ['Begins', from === 'copy' ? (ready.find((m) => m.id === of)?.name ?? 'Choose a museum') : 'Empty'], ['Sign-in', 'The same Google sign-in'], ['Storage', 'Its own part of the shared database and files'], ['Visitors', 'See nothing: the museum itself has to be built']].map(([k, v]) => (
              <div key={k} className="line" style={{ padding: '10px 0' }}>
                <dt className="mute" style={{ minWidth: 90 }}>
                  {k}
                </dt>
                <dd className="grow wrap">{v}</dd>
              </div>
            ))}
          </dl>
          <div role="alert" className="bad bold">
            {wrong}
          </div>
          <button type="button" className="btn main" disabled={busy} onClick={() => void make()}>
            {busy ? 'One moment' : 'Create as a draft'}
          </button>
        </aside>
      </div>
    </main>
  )
}
