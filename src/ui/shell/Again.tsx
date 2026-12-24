'use client'
import { useEffect, useRef, useState } from 'react'
import { Dialog } from '../controls/Dialog'
import { onAgain } from '../lib/again'
import { useMe } from '../lib/me'
import { SignForm } from './SignForm'

export function Again() {
  const me = useMe()
  const done = useRef<((ok: boolean) => void) | null>(null)
  const [open, setOpen] = useState(false)
  const [other, setOther] = useState('')
  useEffect(
    () =>
      onAgain(
        () =>
          new Promise<boolean>((ok) => {
            done.current = ok
            setOther('')
            setOpen(true)
          }),
      ),
    [],
  )
  const end = (ok: boolean) => {
    setOpen(false)
    done.current?.(ok)
    done.current = null
  }
  if (!open) return null
  return (
    <Dialog title="Sign in once more" onClose={() => (other ? window.location.reload() : end(false))}>
      {other ? (
        <>
          <p role="alert">You are now signed in as {other}. What you asked for was not done.</p>
          <div>
            <button type="button" className="btn main" onClick={() => window.location.reload()}>
              Go on as {other}
            </button>
          </div>
        </>
      ) : (
        <>
          <p>Changing who has access, or a key, needs a sign-in of the last 12 hours. What you asked for is done right afterwards.</p>
          <p className="mute">Use the same address: {me.person.email}</p>
          <SignForm onIn={(now) => (now.person.id === me.person.id ? end(true) : setOther(now.person.email))} />
        </>
      )}
    </Dialog>
  )
}
