'use client'
import Link from 'next/link'
import { useState } from 'react'
import type { Connection, Me, MePatch, Prefs, Role, Session } from '../../shared/types'
import { TextField, Tick } from '../controls/Field'
import { Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, path, words } from '../lib/api'
import { mayAnywhere, useMe, useOutbox } from '../lib/me'
import { useMuseums } from '../lib/museum'
import { href } from '../lib/pages'
import { forget, know, refresh, useGet } from '../lib/useGet'
import { count, dayOf, when } from '../lib/when'
import { AccountPassword } from './AccountPassword'
import { AccountSecond } from './AccountSecond'
import { OwnKeys } from './services/OwnKeys'
import { lastMuseum } from '../shell/last'
import { Title } from '../shell/Title'
import { to } from '../lib/base'
import { useDoor } from '../lib/door'

const MAIL: [keyof Prefs['emails'], string][] = [['waiting', 'Something waits for my yes'], ['agent', 'An agent has finished'], ['visitor', 'A visitor writes or orders'], ['trouble', 'A museum becomes slow or breaks'], ['published', 'Anything is published'], ['named', 'Somebody names me in a remark']]
const COMFORT: ['largerText' | 'contrast' | 'still' | 'shortcuts', string][] = [['largerText', 'Larger text'], ['contrast', 'Stronger contrast'], ['still', 'No movement'], ['shortcuts', 'Shortcuts on the keyboard']]

export function Account() {
  const me = useMe()
  const door = useDoor()
  const toast = useToast()
  const museums = useMuseums()
  const roles = useGet<{ items: Role[] }>('/roles')
  const agents = useGet<{ items: Connection[] }>('/connections')
  const sessions = useGet<{ items: Session[] }>('/me/sessions')
  const { box, state } = useOutbox()
  const [name, setName] = useState(me.person.name)
  const save = async (body: MePatch, said?: string) => {
    try {
      know('/me', await api<Me>('/me', { method: 'PATCH', body }))
      if (said) toast(said)
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
  }
  const out = async () => {
    try {
      await box.flush()
      await api('/auth/signout', { method: 'POST', body: {} })
      forget()
      window.location.assign(to('/signin'))
    } catch (e) {
      toast({ text: words(e), bad: true })
    }
  }
  const museum = lastMuseum(Object.keys(me.access))
  const live = agents.data?.items.filter((c) => !c.revoked) ?? []
  return (
    <main id="page" className="page" tabIndex={-1}>
      <Title right={<button type="button" className="btn" onClick={() => void out()}>Sign out</button>}>Your account</Title>
      {state.edits.length ? <p className="mute">{count(state.edits.length, 'change')} not yet sent stay in this browser for you.</p> : null}
      <div className="cards">
        <section className="stack">
          <h2>You</h2>
          <TextField label="Name shown to others" value={name} maxLength={60} onText={setName} />
          <TextField label="Your address" readOnly value={me.person.email} />
          <p className="mute small">These screens are in English. The museums’ own words are translated on the page Languages.</p>
          <div>
            <button type="button" className="btn main" disabled={!name.trim() || name.trim() === me.person.name} onClick={() => void save({ name: name.trim() }, 'Saved.')}>
              Save
            </button>
          </div>
        </section>
        <section>
          <h2 style={{ paddingBottom: 8 }}>What you may do</h2>
          <Loaded got={museums}>
            {({ items }) => (
              <div className="rows">
                {items.map((m) => (
                  <div key={m.id} className="line" style={{ padding: '13px 0' }}>
                    <span className="grow bold">{m.name}</span>
                    <span>{roles.data?.items.find((r) => r.id === m.access.role)?.name ?? (m.access.role ? m.access.role[0].toUpperCase() + m.access.role.slice(1) : 'Your own rights')}</span>
                  </div>
                ))}
                {!items.length ? <p style={{ padding: '13px 0' }}>No museum yet. An owner can give you one.</p> : null}
              </div>
            )}
          </Loaded>
          {museum && mayAnywhere(me, 'people') ? (
            <div style={{ paddingTop: 10 }}>
              <Link href={href(museum, 'people')} className="btn">
                Add people
              </Link>
            </div>
          ) : null}
        </section>
        {door.mail === false ? null : <section>
          <h2 style={{ paddingBottom: 8 }}>Tell me by email when</h2>
          {MAIL.map(([k, t]) => (
            <Tick key={k} label={t} checked={me.prefs.emails[k]} onFlip={(v) => void save({ prefs: { emails: { [k]: v } } })} />
          ))}
          <p className="mute small">At most one an hour, with everything since the last one.</p>
        </section>}
        <AccountPassword />
        <AccountSecond />
        <section>
          <h2 style={{ paddingBottom: 8 }}>Where you are signed in</h2>
          <Loaded got={sessions}>
            {({ items }) => (
              <div className="rows">
                {items.map((s) => (
                  <div key={s.id} className="line" style={{ padding: '9px 0' }}>
                    <span className="grow">
                      <span className="bold">{s.browser || 'A browser'}{s.here ? ' (this one)' : ''}</span>
                      <br />
                      <span className="mute small">Since {dayOf(s.since)}{s.here ? '' : `, last used ${when(s.seen)}`}</span>
                    </span>
                    <button type="button" className="btn" aria-label={s.here ? 'Sign out this browser' : `Sign out ${s.browser || 'the browser'}, signed in since ${dayOf(s.since)}`} onClick={() => (s.here ? void out() : void api(path(['me', 'sessions', s.id]), { method: 'DELETE' }).then(() => refresh('/me/sessions'), (e: unknown) => toast({ text: words(e), bad: true })))}>
                      Sign out
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Loaded>
        </section>
        <section className="stack">
          <h2>Your agents</h2>
          <Loaded got={agents}>{() => <p>{live.length ? live.map((c) => c.client).join(', ') + (live.length === 1 ? ' is connected.' : ' are connected.') : 'No agent is connected.'}</p>}</Loaded>
          {museum ? (
            <div>
              <Link href={href(museum, 'connections')} className="btn">
                Connections
              </Link>
            </div>
          ) : null}
        </section>
        <section>
          <h2 style={{ paddingBottom: 8 }}>Comfort</h2>
          {COMFORT.map(([k, t]) => (
            <Tick key={k} label={t} checked={me.prefs[k]} onFlip={(v) => void save({ prefs: { [k]: v } })} />
          ))}
        </section>
      </div>
      <OwnKeys />
    </main>
  )
}
