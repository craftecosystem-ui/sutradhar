'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Me } from '../../shared/types'
import { Dialog } from '../controls/Dialog'
import { Refused, Wait } from '../controls/State'
import { Toasts } from '../controls/Toast'
import { MeProvider, mayAnywhere, useOutbox } from '../lib/me'
import { href, SCREENS } from '../lib/pages'
import { useGet } from '../lib/useGet'
import { applyComfort } from './comfort'
import { lastMuseum } from './last'
import { Logo } from './Logo'
import { Search } from './Search'
import { pageOf, to } from '../lib/base'
import { useDoor } from '../lib/door'
import { useMuseums } from '../lib/museum'
import { Again } from './Again'

const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || t.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, select'))

function Inside({ me, children }: { me: Me; children: ReactNode }) {
  const at = pageOf(usePathname())
  const router = useRouter()
  const door = useDoor()
  const site = useMuseums().data?.items.find((m) => m.id === door.museum)
  const [finds, setFinds] = useState(false)
  const [keys, setKeys] = useState(false)
  const [down, setDown] = useState(false)
  const g = useRef(0)
  const { state } = useOutbox()
  const here = /^\/m\/([^/]+)/.exec(at)?.[1]
  const museum = here ? decodeURIComponent(here) : lastMuseum(Object.keys(me.access))
  useEffect(() => applyComfort(me.prefs), [me.prefs])
  useEffect(() => {
    const line = () => setDown(!navigator.onLine)
    line()
    window.addEventListener('online', line)
    window.addEventListener('offline', line)
    return () => {
      window.removeEventListener('online', line)
      window.removeEventListener('offline', line)
    }
  }, [])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setFinds(true)
        return
      }
      if (!me.prefs.shortcuts || e.ctrlKey || e.metaKey || e.altKey || typing(e.target) || document.querySelector('dialog[open], .float')) return
      if (e.key === '/') {
        e.preventDefault()
        setFinds(true)
      } else if (e.key === '?') setKeys(true)
      else if (e.key === 'g') g.current = Date.now()
      else if (Date.now() - g.current < 1200) {
        g.current = 0
        const s = SCREENS.find((x) => x.key === e.key)
        if (s && museum) router.push(href(museum, s.slug))
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [me.prefs.shortcuts, museum, router])
  // the browser could not keep what was typed: only then is leaving stopped
  useEffect(() => {
    if (state.kept || !state.edits.length) return
    const stay = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', stay)
    return () => window.removeEventListener('beforeunload', stay)
  }, [state])
  const editor = /^\/m\/[^/]+\/edit\//.test(at)
  return (
    <>
      <a className="skip" href="#page">
        To the page
      </a>
      {editor ? null : (
        <header className="top">
          {/* through a museum's door "/" is that museum; the list is asked for by name */}
          <Link href={to('/') + '?all=1'} className="logo">
            <Logo />
            Sutradhar
          </Link>
          {door.museum ? (
            <span className="site">
              {site ? <b>{site.name}</b> : null}
              <a href="/">Back to the museum</a>
            </span>
          ) : null}
          <button type="button" className="find" onClick={() => setFinds(true)}>
            Search every museum, or press Ctrl K
          </button>
          {museum ? (
            <Link href={href(museum, 'agents')} className="ask">
              Ask an agent
            </Link>
          ) : null}
          {museum && mayAnywhere(me, 'people') ? <Link href={href(museum, 'people')}>Add people</Link> : null}
          <Link href={to('/account')} aria-label={'You, ' + (me.person.name || me.person.email) + ': your account'}>
            <span className="face" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 20 20">
                <circle cx="10" cy="7" r="3.4" fill="#fff" />
                <path d="M3.5 17c.6-4 3.2-5.6 6.5-5.6s5.9 1.6 6.5 5.6z" fill="#fff" />
              </svg>
            </span>
            You
          </Link>
        </header>
      )}
      {down ? (
        <div className="line-off" role="status">
          No connection. What you change is kept in this browser and sent when the line is back.
        </div>
      ) : null}
      {children}
      <Again />
      {finds ? <Search museum={museum} onClose={() => setFinds(false)} /> : null}
      {keys ? (
        <Dialog title="Shortcuts on the keyboard" onClose={() => setKeys(false)}>
          <dl className="stack tight">
            {[['Ctrl K or /', 'Search'], ...SCREENS.filter((s) => s.key).map((s) => ['g, then ' + s.key, s.name]), ['?', 'This list']].map(([k, t]) => (
              <div key={k} className="line">
                <dt className="bold" style={{ minWidth: 120 }}>
                  {k}
                </dt>
                <dd>{t}</dd>
              </div>
            ))}
          </dl>
          <p className="mute">Switch them off on Your account.</p>
        </Dialog>
      ) : null}
    </>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const me = useGet<Me>('/me')
  const router = useRouter()
  const at = usePathname()
  const out = me.error?.status === 401
  useEffect(() => {
    if (out) router.replace(to('/signin') + '?to=' + encodeURIComponent(at + window.location.search))
  }, [out, router, at])
  if (!me.data)
    return (
      <>
        <header className="top">
          <Link href={to('/')} className="logo">
            <Logo />
            Sutradhar
          </Link>
        </header>
        <main className="page" id="page">
          {me.error && !out ? <Refused error={me.error} again={me.again} /> : <Wait what={out ? 'To the sign-in' : 'Loading'} />}
        </main>
      </>
    )
  return (
    <MeProvider me={me.data}>
      <Toasts>
        <Inside me={me.data}>{children}</Inside>
      </Toasts>
    </MeProvider>
  )
}
