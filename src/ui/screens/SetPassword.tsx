'use client'
/** Opened by a link in a letter. The word that opens it stands after the "#", which no browser sends; it goes to the server only in a body. */
import { useEffect, useState, type FormEvent } from 'react'
import { strengthOf } from '../../shared/password'
import type { LinkSeen, Me } from '../../shared/types'
import { TextField } from '../controls/Field'
import { PasswordField } from '../controls/PasswordField'
import { Wait } from '../controls/State'
import { api, ApiError, words } from '../lib/api'
import { to } from '../lib/base'
import { refuse } from '../lib/refused'
import { forget } from '../lib/useGet'
import { when } from '../lib/when'
import { CodeStep } from '../shell/CodeStep'
import { Door } from './SignIn'

export function SetPassword() {
  const [link, setLink] = useState<{ token: string; seen: LinkSeen } | null>(null)
  const [over, setOver] = useState('')
  const [password, setPassword] = useState('')
  const [wrong, setWrong] = useState('')
  const [busy, setBusy] = useState(false)
  const [second, setSecond] = useState(false)
  useEffect(() => {
    let gone = false
    const look = () => {
      const token = window.location.hash.slice(1)
      api<LinkSeen>('/auth/link', { method: 'POST', body: { token } }).then(
        (seen) => {
          if (gone) return
          setLink({ token, seen })
          setOver('')
        },
        (e: unknown) => gone || setOver(words(e)),
      )
    }
    look()
    window.addEventListener('hashchange', look)
    return () => {
      gone = true
      window.removeEventListener('hashchange', look)
    }
  }, [])
  const come = () => {
    refuse(null)
    forget()
    // the link leaves this browser's list of pages too
    window.location.replace(to('/'))
  }
  const set = async (e: FormEvent) => {
    e.preventDefault()
    if (!link) return
    const s = strengthOf(password, [link.seen.address, link.seen.name ?? ''])
    if (!s.ok) return setWrong(s.words)
    setBusy(true)
    setWrong('')
    try {
      await api<Me>('/auth/link/password', { method: 'POST', body: { token: link.token, password } })
      come()
    } catch (x) {
      if (x instanceof ApiError && x.code === 'second_step') return setSecond(true)
      if (x instanceof ApiError && x.code === 'not_on_list') return window.location.replace(to('/signin'))
      if (x instanceof ApiError && x.status === 410) {
        setLink(null)
        setOver(x.message)
      } else setWrong(words(x))
      setBusy(false)
    }
  }
  if (second)
    return (
      <Door title="Your password was changed">
        <CodeStep onIn={come} onBack={() => window.location.replace(to('/signin'))} />
      </Door>
    )
  if (over)
    return (
      <Door title="This link does not work any more">
        <p role="alert">{over}</p>
        <div className="line">
          <a className="btn main" href={to('/forgot')}>
            Ask for a new link
          </a>
          <a className="btn" href={to('/signin')}>
            Sign in
          </a>
        </div>
      </Door>
    )
  return (
    <Door title={link?.seen.kind === 'invite' ? 'Welcome. Choose a password' : 'Choose a new password'}>
      {link ? (
        <form className="stack" onSubmit={(e) => void set(e)}>
          <TextField label="For the address" type="email" name="email" autoComplete="username" readOnly value={link.seen.address} />
          <PasswordField label="New password" name="new-password" autoComplete="new-password" strength={strengthOf(password, [link.seen.address, link.seen.name ?? ''])} value={password} onText={setPassword} wrong={wrong} />
          <p className="mute small">The same password then opens the museums, too. Whoever is signed in with this address is signed out everywhere. This link works until {when(link.seen.until)}.</p>
          <div>
            <button type="submit" className="btn main" disabled={busy || !password}>
              {busy ? 'One moment' : 'Keep it and come in'}
            </button>
          </div>
        </form>
      ) : (
        <Wait what="Looking at the link" />
      )}
    </Door>
  )
}
