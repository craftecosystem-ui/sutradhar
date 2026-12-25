'use client'
/** The second step of signing in: a code from the authenticator app, or a recovery code. */
import { useState } from 'react'
import type { Me } from '../../shared/types'
import { CodeField } from '../controls/CodeField'
import { TextField } from '../controls/Field'
import { api, ApiError, words } from '../lib/api'

/** `onBack`: with why, when it took too long. */
export function CodeStep({ onIn, onBack }: { onIn: (me: Me) => void; onBack: (why: string) => void }) {
  const [lost, setLost] = useState(false)
  const [code, setCode] = useState('')
  const [wrong, setWrong] = useState('')
  const [busy, setBusy] = useState(false)
  const send = async (code: string) => {
    if (busy) return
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
    <form className="stack" onSubmit={(e) => { e.preventDefault(); void send(code) }}>
      <p role="status">{lost ? 'One of the ten codes you kept when you turned the second step on. Each works once.' : 'One more step. Open the authenticator app on your phone and write the six digits it shows for Sutradhar.'}</p>
      {lost ? <TextField key="lost" label="Recovery code" autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false} autoFocus maxLength={20} value={code} onText={setCode} wrong={wrong} /> : <CodeField key="app" label="Code from your authenticator app" name="one-time-code" autoFocus value={code} onText={setCode} onFull={(v) => void send(v)} wrong={wrong} />}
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
