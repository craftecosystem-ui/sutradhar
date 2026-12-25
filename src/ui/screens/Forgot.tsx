'use client'
import { useState, type FormEvent } from 'react'
import { isAddress } from '../../shared/address'
import { TextField } from '../controls/Field'
import { Loaded } from '../controls/State'
import { api, words } from '../lib/api'
import { to } from '../lib/base'
import type { Options } from '../lib/door'
import { useGet } from '../lib/useGet'
import { Door } from './SignIn'

/** The answer is the same for every address, so that nobody learns here who has an account. */
export function Forgot() {
  const o = useGet<Options>('/auth/options')
  const [mail, setMail] = useState('')
  const [wrong, setWrong] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState('')
  const send = async (e: FormEvent) => {
    e.preventDefault()
    if (!isAddress(mail.trim())) return setWrong('Write a whole address.')
    setBusy(true)
    setWrong('')
    try {
      await api('/auth/forgot', { method: 'POST', body: { email: mail.trim() } })
      setSent(mail.trim())
    } catch (x) {
      setWrong(words(x))
    }
    setBusy(false)
  }
  const back = (
    <p>
      <a href={to('/signin')}>Back to signing in</a>
    </p>
  )
  if (sent)
    return (
      <Door title="Look at your e-mail">
        <div role="status" className="stack">
          <p>
            If <b>{sent}</b> may come in here, a letter is on its way to it. It holds a link that works once, for half an hour.
          </p>
          <p className="mute">Nothing after a few minutes? Look among the unwanted mail. Then ask an owner of the museum whether they have added this address.</p>
        </div>
        <div>
          <button type="button" className="btn" onClick={() => setSent('')}>
            Use another address
          </button>
        </div>
        {back}
      </Door>
    )
  return (
    <Door title="Forgot your password?">
      <Loaded got={o}>
        {(x) =>
          x.mail === false ? (
            <p>This server sends no e-mail yet, so it cannot send you a link. Sign in with Google, or ask an owner of the museum.</p>
          ) : (
            <form className="stack" onSubmit={(e) => void send(e)}>
              <p>Write your address, and a link to choose a new one is sent to it. This is also the way to a first password.</p>
              <TextField label="E-mail address" type="email" name="email" autoComplete="username" value={mail} onText={setMail} wrong={wrong} />
              <div>
                <button type="submit" className="btn main" disabled={busy || !mail.trim()}>
                  {busy ? 'One moment' : 'Send the link'}
                </button>
              </div>
            </form>
          )
        }
      </Loaded>
      {back}
    </Door>
  )
}
