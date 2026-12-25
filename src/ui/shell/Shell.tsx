'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Me } from '../../shared/types'
import { Dialog } from '../controls/Dialog'
import { Refused, Wait } from '../controls/State'
import { Toasts } from '../controls/Toast'
import { MeProvider, useOutbox } from '../lib/me'
import { href, SCREENS } from '../lib/pages'
import { useGet } from '../lib/useGet'
import { applyComfort } from './comfort'
import { lastMuseum } from './last'
import { Logo } from './Logo'
import { Search } from './Search'
import { pageOf, to } from '../lib/base'
import { setAgent, useAgent } from './agent'
import { Head } from './Head'
import { Again } from './Again'

/** They stand on buttons as `aria-keyshortcuts`. Nothing that goes out to visitors has one. */
const LETTERS = [['n', 'A new one, on a page that has a button for it'], ['u', 'Undo the last change'], ['c', 'Check what waits']] as const
const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || t.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, select'))

function Inside({ me, children }: { me: Me; children: ReactNode }) {
  const at = pageOf(usePathname())
  const router = useRouter()
  const [agent] = useAgent()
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
  // a page that changes under a press can leave the next field below the bars at the top; whatever has the focus comes out from there
  useEffect(() => {
    const seen = (e: FocusEvent) => {
      const on = e.target
      if (!(on instanceof HTMLElement) || on.closest('.head-bar, .pages, dialog, .float, .side-place, .agent, .tray, .rail')) return
      const under = Math.max(0, ...[...document.querySelectorAll('.head-bar, .pages')].map((b) => b.getBoundingClientRect().bottom)), box = on.getBoundingClientRect()
      if (box.height && box.top < under && box.bottom > 0 && box.height < window.innerHeight - under) window.scrollBy(0, box.top - under - 28)
    }
    document.addEventListener('focusin', seen)
    return () => document.removeEventListener('focusin', seen)
  }, [])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setFinds(true)
        return
      }
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'j' && museum) {
        e.preventDefault()
        if (here) setAgent(!agent)
        else router.push(href(museum, 'agents'))
        return
      }
      if (!me.prefs.shortcuts || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || typing(e.target) || (e.target instanceof HTMLElement && e.target.closest('[role=grid]')) || document.querySelector('dialog[open], .float')) return
      if (e.key === '/') {
        e.preventDefault()
        setFinds(true)
      } else if (e.key === '?') setKeys(true)
      else if (e.key === 'g') g.current = Date.now()
      else if (Date.now() - g.current < 1200) {
        g.current = 0
        const s = SCREENS.find((x) => x.key === e.key)
        if (s && museum) router.push(href(museum, s.slug))
      } else if (LETTERS.some(([l]) => l === e.key)) {
        // a letter presses the button that names it: what no button does, no key does
        const b = [...document.querySelectorAll<HTMLButtonElement>(`button[aria-keyshortcuts="${e.key}"]:not(:disabled)`)].find((x) => x.checkVisibility())
        if (!b) return
        e.preventDefault()
        b.click()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [me.prefs.shortcuts, museum, router, agent, here])
  // the browser could not keep what was typed: only then is leaving stopped
  useEffect(() => {
    if (state.kept || !state.edits.length) return
    const stay = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', stay)
    return () => window.removeEventListener('beforeunload', stay)
  }, [state])
  const slug = at.split('/')[3] ?? 'content'
  return (
    <>
      <a className="skip" href="#page">
        To the page
      </a>
      <Head me={me} museum={museum} slug={!here || slug === 'edit' ? 'content' : slug} agent={agent && !!here} onFind={() => setFinds(true)} onAgent={here ? () => setAgent(!agent) : undefined} onKeys={() => setKeys(true)} />
      {down ? (
        <div className="line-off" role="status">
          No connection. What you change is kept in this browser and sent when the line is back.
        </div>
      ) : null}
      {children}
      <Again />
      {finds ? <Search museum={museum} inside={!!here} onClose={() => setFinds(false)} /> : null}
      {keys ? (
        <Dialog title="Shortcuts on the keyboard" onClose={() => setKeys(false)}>
          <dl className="stack tight">
            {[['Ctrl K or /', 'Search, or say what to do'], ['Ctrl J', 'The agent beside the page'], ['Up and down', 'The next record, while one is open beside the list'], ['Enter, twice', 'The whole editor of a record'], ['Escape', 'Close what stands beside the page'], ...SCREENS.filter((s) => s.key).map((s) => ['g, then ' + s.key, s.name]), ...LETTERS, ['?', 'This list']].map(([k, t]) => (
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
        <header className="head-bar">
          <Link href={to('/')} className="brand">
            <Logo />
            <span>Sutradhar</span>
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
