'use client'
import type { ReactNode } from 'react'
import { BASE } from '../../shared/base'
import { to as page } from '../lib/base'
import { useDoor } from '../lib/door'
import { useRefused } from '../lib/refused'
import { forget } from '../lib/useGet'
import { Logo } from '../shell/Logo'
import { SignForm } from '../shell/SignForm'

/** Only a page of Sutradhar: on a museum's site everything else there is the museum's; "//elsewhere" and "/\\elsewhere" are not ours at all. */
export function inside(to: string, origin: string): string {
  try {
    const u = new URL(to, origin)
    const ours = u.pathname === BASE || u.pathname.startsWith(BASE + '/')
    return to.startsWith('/') && u.origin === origin && ours && !u.pathname.startsWith(page('/signin')) && !u.pathname.startsWith(page('/api')) ? u.pathname + u.search : BASE
  } catch {
    return BASE
  }
}
/** The picture of the museum whose door it is, and a card beside it. */
export function Door({ title, children }: { title: string; children: ReactNode }) {
  const door = useDoor()
  return (
    <div className="door">
      <header className="side-pic">
        <span aria-hidden="true" style={{ backgroundImage: `url("${page('/museums/' + encodeURIComponent(door.museum ?? 'stone') + '.jpg')}")` }} />
        <span className="line logo bold">
          <Logo />
          Sutradhar
        </span>
      </header>
      <main id="page">
        <div className="card">
          <h1>{title}</h1>
          {children}
          {door.museum ? <p><a href="/">Back to the museum</a></p> : null}
        </div>
      </main>
    </div>
  )
}
export function SignIn({ to }: { to: string }) {
  const refused = useRefused()
  return (
    <Door title={!refused ? 'Sign in' : refused.standing === 'waiting' ? 'Your request is waiting' : refused.standing ? 'You cannot come in now' : 'You are not on the list'}>
      {refused ? null : <p>With the address your museum was given. Only people an owner has added can come in.</p>}
      <SignForm
        onIn={() => {
          forget()
          window.location.assign(inside(to, window.location.origin))
        }}
      />
    </Door>
  )
}
