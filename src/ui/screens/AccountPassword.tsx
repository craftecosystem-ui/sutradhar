'use client'
import { useState, type FormEvent } from 'react'
import { strengthOf } from '../../shared/password'
import { PasswordField } from '../controls/PasswordField'
import { Loaded } from '../controls/State'
import { useToast } from '../controls/Toast'
import { api, ApiError, words } from '../lib/api'
import { to } from '../lib/base'
import { useMe } from '../lib/me'
import { refresh, useGet } from '../lib/useGet'

/** The button that opened it is gone: the focus goes to the first field. */
const first = (f: HTMLFormElement | null) => f?.querySelector<HTMLElement>('input:not([hidden])')?.focus()
/** The first password, or another one. */
export function AccountPassword() {
  const me = useMe(), toast = useToast()
  const got = useGet<{ password: boolean; google: boolean }>('/me/ways')
  const [open, setOpen] = useState(false)
  const [now, setNow] = useState('')
  const [next, setNext] = useState('')
  const [wrong, setWrong] = useState<{ at: string; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const about = [me.person.email, me.person.name]
  const save = async (e: FormEvent) => {
    e.preventDefault()
    const s = strengthOf(next, about)
    if (!s.ok) return setWrong({ at: 'password', text: s.words })
    setBusy(true)
    setWrong(null)
    try {
      await api('/me/password', { method: 'PUT', body: { password: next, ...(got.data?.password ? { now } : {}) } })
      setOpen(false)
      setNow('')
      setNext('')
      toast('Your password was changed. All your other browsers and the museums are signed out.')
      refresh('/me/ways')
      refresh('/me/sessions')
    } catch (x) {
      setWrong({ at: (x instanceof ApiError && x.field) || '', text: words(x) })
    }
    setBusy(false)
  }
  return (
    <section className="stack">
      <h2>Password</h2>
      <Loaded got={got}>
        {(w) =>
          open ? (
            <form className="stack" ref={first} onSubmit={(e) => void save(e)}>
              <input type="email" name="email" autoComplete="username" readOnly hidden value={me.person.email} />
              {w.password ? <PasswordField label="Your password now" name="password" autoComplete="current-password" value={now} onText={setNow} wrong={wrong?.at === 'now' ? wrong.text : ''} /> : null}
              <PasswordField label="New password" name="new-password" autoComplete="new-password" strength={strengthOf(next, about)} value={next} onText={setNext} wrong={wrong && wrong.at !== 'now' ? wrong.text : ''} />
              <p className="mute small">The museums know the same password. After the change you stay signed in only here.</p>
              <div className="line">
                <button type="submit" className="btn main" disabled={busy || !next || (w.password && !now)}>
                  {busy ? 'One moment' : w.password ? 'Change it' : 'Keep it'}
                </button>
                <button type="button" className="btn" disabled={busy} onClick={() => setOpen(false)}>
                  Leave it
                </button>
              </div>
              {w.password ? <p><a href={to('/forgot')}>Forgot password?</a></p> : null}
            </form>
          ) : (
            <>
              <p>{w.password ? (w.google ? 'You can sign in with Google or with your password.' : 'You sign in with your password. With a Google account of the same address you can use Google as well.') : 'You sign in with Google. A password of your own is a second way.'}</p>
              <div>
                <button type="button" className="btn" onClick={() => setOpen(true)}>
                  {w.password ? 'Change password' : 'Choose a password'}
                </button>
              </div>
            </>
          )
        }
      </Loaded>
    </section>
  )
}
