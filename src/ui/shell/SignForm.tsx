'use client'
/** Google's button, address and password, and on a computer for work a plain address. For the page "Sign in" and for signing in again. */
import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Me } from '../../shared/types'
import { TextField } from '../controls/Field'
import { PasswordField } from '../controls/PasswordField'
import { Loaded } from '../controls/State'
import { api, ApiError, words } from '../lib/api'
import type { Options } from '../lib/door'
import { to } from '../lib/base'
import { refuse, useRefused, type Refused } from '../lib/refused'
import { useGet } from '../lib/useGet'
import { CodeStep } from './CodeStep'

interface GoogleId {
  initialize(o: { client_id: string; callback: (r: { credential?: string }) => void }): void
  disableAutoSelect?(): void
  renderButton(el: HTMLElement, o: Record<string, string | number>): void
}
const google = () => (window as unknown as { google?: { accounts?: { id?: GoogleId } } }).google?.accounts?.id
const SCRIPT = 'https://accounts.google.com/gsi/client'

function GoogleButton({ client, onToken, onWrong }: { client: string; onToken: (t: string) => void; onWrong: (m: string) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const live = useRef({ onToken, onWrong })
  useEffect(() => {
    live.current = { onToken, onWrong }
  })
  useEffect(() => {
    let gone = false
    const draw = () => {
      const id = google()
      if (gone || !box.current || !id) return
      id.initialize({ client_id: client, callback: (r) => r.credential && live.current.onToken(r.credential) })
      box.current.replaceChildren()
      id.renderButton(box.current, { theme: 'outline', size: 'large', text: 'continue_with', width: Math.min(380, box.current.clientWidth) })
    }
    if (google()) draw()
    else {
      const s = document.createElement('script')
      s.src = SCRIPT
      s.async = true
      s.onload = draw
      s.onerror = () => !gone && live.current.onWrong('Google could not be reached. Check the connection, or whether something in this browser blocks it, and load the page again.')
      document.head.append(s)
    }
    return () => {
      gone = true
    }
  }, [client])
  return <div ref={box} style={{ minHeight: 44 }} />
}
const STANDS = {
  waiting: 'You have asked for access. An owner has not answered yet.',
  refused: 'An owner did not give access to this address. They can tell you why.',
  suspended: 'An owner has suspended the access of this address. They can tell you why.',
  ended: 'The access of this address was for a time, and that time is over.',
}
/** Who was turned away: which address it was, how it stands, another account, and asking for access where that makes sense. */
function TurnedAway({ who }: { who: Refused }) {
  const [why, setWhy] = useState('')
  const [wrong, setWrong] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const other = () => {
    google()?.disableAutoSelect?.()
    refuse(null)
  }
  const send = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setWrong('')
    try {
      await api('/auth/ask', { method: 'POST', body: { ask: who.ask, why } })
      setSent(true)
      refuse({ address: who.address, standing: 'waiting' })
    } catch (x) {
      // the word is used up or too old: signing in once more gives another
      if (x instanceof ApiError && x.status === 410) refuse({ address: who.address, standing: who.standing })
      setWrong(words(x))
    }
    setBusy(false)
  }
  return (
    <div className="stack">
      <div role="alert" className="stack">
        <p>
          You used <b>{who.address}</b>. {sent ? 'Your request was sent.' : who.standing ? STANDS[who.standing] : 'This address is not on the list of people who may come in, so you are not signed in.'}
        </p>
        {sent ? <p>An owner of the museum will look at it. When they have said yes, sign in again with this address.</p> : null}
        {wrong ? <p className="bad bold">{wrong}</p> : null}
      </div>
      <form className="stack" onSubmit={(e) => void send(e)}>
        {who.ask ? <TextField label="Who are you, and what for? In one line" maxLength={300} value={why} onText={setWhy} /> : null}
        <div className="line">
          {who.ask ? (
            <button type="submit" className="btn main" disabled={busy}>
              {busy ? 'One moment' : 'Ask for access'}
            </button>
          ) : null}
          <button type="button" className={'btn' + (who.ask ? '' : ' main')} disabled={busy} onClick={other}>
            Use another account
          </button>
        </div>
      </form>
    </div>
  )
}
export function SignForm({ onIn }: { onIn: (me: Me) => void }) {
  const o = useGet<Options>('/auth/options')
  const [mail, setMail] = useState('')
  const [password, setPassword] = useState('')
  const [dev, setDev] = useState('')
  const [wrong, setWrong] = useState('')
  const [busy, setBusy] = useState(false)
  const [second, setSecond] = useState(false)
  const refused = useRefused()
  const go = async (way: 'google' | 'password' | 'dev', body: Record<string, string>) => {
    setBusy(true)
    setWrong('')
    try {
      onIn(await api<Me>('/auth/' + way, { method: 'POST', body }))
    } catch (e) {
      setPassword('')
      if (e instanceof ApiError && e.code === 'second_step') setSecond(true)
      else if (!(e instanceof ApiError && e.code === 'not_on_list')) setWrong(words(e))
      setBusy(false)
    }
  }
  if (refused) return <TurnedAway who={refused} />
  if (second)
    return (
      <CodeStep
        onIn={onIn}
        onBack={(why) => {
          setSecond(false)
          setWrong(why)
        }}
      />
    )
  return (
    <>
      <Loaded got={o}>
        {(x) => (
          <>
            {x.google ? (
              <>
                <GoogleButton client={x.google} onToken={(credential) => void go('google', { credential })} onWrong={setWrong} />
                <div className="or">or</div>
              </>
            ) : null}
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault()
                void go('password', { email: mail.trim(), password })
              }}
            >
              <TextField label="E-mail address" type="email" name="email" autoComplete="username" value={mail} onText={setMail} />
              <PasswordField label="Password" name="password" autoComplete="current-password" value={password} onText={setPassword} />
              <div className="line">
                <button type="submit" className="btn main" disabled={busy || !mail.trim() || !password}>
                  Sign in
                </button>
                <a href={to('/forgot')} style={{ minHeight: 44, display: 'inline-flex', alignItems: 'center' }}>
                  Forgot password?
                </a>
              </div>
            </form>
            {x.dev ? (
              <form
                className="stack panel"
                onSubmit={(e) => {
                  e.preventDefault()
                  void go('dev', { email: dev.trim() })
                }}
              >
                <TextField label="Work on this computer: sign in as" type="email" autoComplete="off" value={dev} onText={setDev} />
                <button type="submit" className="btn" disabled={busy}>
                  Sign in without a password
                </button>
              </form>
            ) : null}
          </>
        )}
      </Loaded>
      <div role="alert" className="bad bold">
        {wrong}
      </div>
      {busy ? <div role="status">One moment</div> : null}
    </>
  )
}
