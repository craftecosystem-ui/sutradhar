'use client'
/** The second step of signing in: a code from the authenticator app, or a recovery code. */
import { useState, type FormEvent } from 'react'
import type { Me } from '../../shared/types'
import { TextField } from '../controls/Field'
import { api, ApiError, words } from '../lib/api'

export function CodeInput({ value, onText, wrong, label = 'Code from your authenticator app' }: { value: string; onText: (v: string) => void; wrong?: string; label?: string }) {
  return <TextField label={label} name="one-time-code" autoComplete="one-time-code" inputMode="numeric" autoCorrect="off" spellCheck={false} maxLength={9} value={value} onText={onText} wrong={wrong} />
}
/** `onBack`: with why, when it took too long. */
export function CodeStep({ onIn, onBack }: { onIn: (me: Me) => void; onBack: (why: string) => void }) {
  const [lost, setLost] = useState(false)
  const [code, setCode] = useState('')
  const [wrong, setWrong] = useState('')
  const [busy, setBusy] = useState(false)
  const send = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setWrong('')
    try {
      onIn(await api<Me>('/auth/code', { method: 'POST', body: { code } }))
    } catch (x) {
      if (x instanceof ApiError && (x.code === 'step_over' || x.code === 'not_on_list')) return onBack(x.code === 'step_over' ? x.message : '')
      setCode('')
      setWrong(words(x))
      setBusy(false)
    }
  }
  return (
    <form className="stack" onSubmit={(e) => void send(e)}>
      <p role="status">{lost ? 'One of the ten codes you kept when you turned the second step on. Each works once.' : 'One more step. Open the authenticator app on your phone and write the six digits it shows for Sutradhar.'}</p>
      {lost ? <TextField key="lost" label="Recovery code" autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false} autoFocus maxLength={20} value={code} onText={setCode} wrong={wrong} /> : <CodeInput key="app" value={code} onText={setCode} wrong={wrong} />}
      <div className="line">
        <button type="submit" className="btn main" disabled={busy || !code.trim()}>
          {busy ? 'One moment' : 'Come in'}
        </button>
        <button
          type="button"
          className="btn"
          disabled={busy}
          onClick={() => {
            setLost(!lost)
            setCode('')
            setWrong('')
          }}
        >
          {lost ? 'Use the app' : 'Use a recovery code'}
        </button>
        <button type="button" className="btn" disabled={busy} onClick={() => onBack('')}>
          Go back
        </button>
      </div>
      <p className="mute small">Phone and codes both lost? Another owner of the museums can take the second step away.</p>
    </form>
  )
}
