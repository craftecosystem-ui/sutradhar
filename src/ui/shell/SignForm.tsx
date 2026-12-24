'use client'
/** Google's button, and on a computer for work a plain address. For the page "Sign in" and for signing in again. */
import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Me } from '../../shared/types'
import { TextField } from '../controls/Field'
import { Loaded } from '../controls/State'
import { api, ApiError, words } from '../lib/api'
import type { Options } from '../lib/door'
import { refuse, useRefused } from '../lib/refused'
import { useGet } from '../lib/useGet'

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
export function SignForm({ onIn }: { onIn: (me: Me) => void }) {
  const o = useGet<Options>('/auth/options')
  const [mail, setMail] = useState('')
  const [wrong, setWrong] = useState('')
  const [busy, setBusy] = useState(false)
  const refused = useRefused()
  const go = async (way: 'google' | 'dev', body: Record<string, string>) => {
    setBusy(true)
    setWrong('')
    try {
      onIn(await api<Me>('/auth/' + way, { method: 'POST', body }))
    } catch (e) {
      if (!(e instanceof ApiError && e.code === 'not_on_list')) setWrong(words(e))
      setBusy(false)
    }
  }
  const dev = (e: FormEvent) => {
    e.preventDefault()
    void go('dev', { email: mail.trim() })
  }
  if (refused)
    return (
      <div className="stack" role="alert">
        <p>
          You used <b>{refused}</b>. This address is not on the list of people who may come in, so you are not signed in.
        </p>
        <p>An owner of the museum adds people, under “People and access”. Ask them to add this address, or use the one they were given.</p>
        <div>
          <button
            type="button"
            className="btn main"
            onClick={() => {
              google()?.disableAutoSelect?.()
              refuse(null)
            }}
          >
            Use another account
          </button>
        </div>
      </div>
    )
  return (
    <>
      <Loaded got={o}>
        {(x) => (
          <>
            {x.google ? <GoogleButton client={x.google} onToken={(credential) => void go('google', { credential })} onWrong={setWrong} /> : x.dev ? null : <p>Nobody can sign in here: the server has no Google sign-in (GOOGLE_CLIENT_ID).</p>}
            {x.dev ? (
              <form className="stack panel" onSubmit={dev}>
                <TextField label="Work on this computer: sign in as" type="email" autoComplete="email" value={mail} onText={setMail} />
                <button type="submit" className="btn main" disabled={busy}>
                  Sign in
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
