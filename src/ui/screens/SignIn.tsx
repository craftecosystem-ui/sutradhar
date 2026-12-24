'use client'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Me, SignInOptions } from '../../shared/types'
import { TextField } from '../controls/Field'
import { Loaded } from '../controls/State'
import { api, words } from '../lib/api'
import { forget, useGet } from '../lib/useGet'
import { Logo } from '../shell/Logo'

interface GoogleId {
  initialize(o: { client_id: string; callback: (r: { credential?: string }) => void }): void
  renderButton(el: HTMLElement, o: Record<string, string | number>): void
}
const google = () => (window as unknown as { google?: { accounts?: { id?: GoogleId } } }).google?.accounts?.id
const SCRIPT = 'https://accounts.google.com/gsi/client'

/** Only an address of this site; "//elsewhere" and "/\elsewhere" are not. */
export function inside(to: string, origin: string): string {
  try {
    const u = new URL(to, origin)
    return to.startsWith('/') && u.origin === origin && !u.pathname.startsWith('/signin') ? u.pathname + u.search : '/'
  } catch {
    return '/'
  }
}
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
export function SignIn({ to }: { to: string }) {
  const o = useGet<SignInOptions>('/auth/options')
  const [mail, setMail] = useState('')
  const [wrong, setWrong] = useState('')
  const [busy, setBusy] = useState(false)
  const go = async (way: 'google' | 'dev', body: Record<string, string>) => {
    setBusy(true)
    setWrong('')
    try {
      await api<Me>('/auth/' + way, { method: 'POST', body })
      forget()
      window.location.assign(inside(to, window.location.origin))
    } catch (e) {
      setWrong(words(e))
      setBusy(false)
    }
  }
  const dev = (e: FormEvent) => {
    e.preventDefault()
    void go('dev', { email: mail.trim() })
  }
  return (
    <div className="door">
      <header className="top">
        <span className="line logo bold">
          <Logo />
          Sutradhar
        </span>
      </header>
      <main id="page">
        <div className="card">
          <h1>Sign in</h1>
          <p>With the Google address your museum was given. An owner of the museum adds people.</p>
          <Loaded got={o}>
            {(x) => (
              <>
                {x.google ? <GoogleButton client={x.google} onToken={(credential) => void go('google', { credential })} onWrong={setWrong} /> : <p className="mute">The sign-in with Google is not set up here yet.</p>}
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
        </div>
      </main>
    </div>
  )
}
