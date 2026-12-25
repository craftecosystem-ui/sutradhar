'use client'
/** The bar above everything: the museum one is in, the one field to find and do, the agent, and oneself. */
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Me, Named } from '../../shared/types'
import { useFloat } from '../controls/float'
import { api } from '../lib/api'
import { to } from '../lib/base'
import { useDoor } from '../lib/door'
import { mayAnywhere, useOutbox } from '../lib/me'
import { STATE, useMuseums } from '../lib/museum'
import { href } from '../lib/pages'
import { cssUrl } from '../lib/safeUrl'
import { placeOf } from '../lib/remarks'
import { forget, useGet } from '../lib/useGet'
import { when } from '../lib/when'
import { Icon } from '../controls/icons'
import { Logo } from './Logo'
import { setTheme, useTheme, type Theme } from './theme'

/** A press opens it, Escape and a press elsewhere close it; the arrows go through what can be pressed in it. */
export function Drop({ label, className, face, width, atEnd, children }: { label: string; className: string; face: ReactNode; width: number; atEnd?: boolean; children: (hide: () => void) => ReactNode }) {
  const from = useRef<HTMLButtonElement>(null)
  const id = useId()
  const f = useFloat(from, { width, atEnd, want: 620 })
  useEffect(() => {
    if (f.open) f.panel.current?.querySelector<HTMLElement>('[data-first], [aria-current=true], a, button')?.focus()
  }, [f.open, f.panel])
  return (
    <>
      <button ref={from} type="button" className={className} aria-label={label} aria-haspopup="dialog" aria-expanded={f.open} aria-controls={f.open ? id : undefined} onClick={() => (f.open ? f.hide() : f.show())}>
        {face}
      </button>
      {f.place
        ? createPortal(
            <div
              ref={f.panel}
              id={id}
              role="dialog"
              aria-label={label}
              className="float drop"
              style={f.place.style}
              onKeyDown={(e) => {
                if (e.key === 'Tab') {
                  // the end of the list is the way out
                  const all = [...e.currentTarget.querySelectorAll<HTMLElement>('a, button:not(:disabled), input')]
                  if (document.activeElement === (e.shiftKey ? all[0] : all.at(-1))) {
                    f.hide()
                    from.current?.focus()
                  }
                  return
                }
                if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
                e.preventDefault()
                const all = [...e.currentTarget.querySelectorAll<HTMLElement>('a, button:not(:disabled), input')], i = all.indexOf(document.activeElement as HTMLElement)
                all[(i + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length]?.focus()
              }}
            >
              {children(f.hide)}
            </div>,
            f.place.into,
          )
        : null}
    </>
  )
}

function Switcher({ museum, slug }: { museum: string | null; slug: string }) {
  const all = useMuseums().data?.items ?? []
  const [q, setQ] = useState('')
  const on = all.find((m) => m.id === museum)
  const w = q.trim().toLowerCase()
  return (
    <Drop
      label={on ? `Museum: ${on.name}. Choose another` : 'Choose a museum'}
      className="switcher"
      width={340}
      face={
        <>
          <span className="pic" aria-hidden="true" style={{ backgroundImage: cssUrl(on?.picture) }} />
          <span className="t">{on?.name ?? 'Museums'}</span>
          <Icon name="down" size={16} />
        </>
      }
    >
      {(hide) => (
        <>
          {all.length > 7 ? <input data-first className="in" type="search" aria-label="Find a museum" placeholder="Find a museum" value={q} onChange={(e) => setQ(e.target.value)} /> : null}
          <div className="list">
            {all.filter((m) => `${m.name} ${m.craft}`.toLowerCase().includes(w)).map((m) => (
              <Link key={m.id} href={href(m.id, slug)} prefetch={false} className="menurow place" aria-current={m.id === museum ? 'true' : undefined} onClick={hide}>
                <span className="pic" aria-hidden="true" style={{ backgroundImage: cssUrl(m.picture) }} />
                <span className="grow">
                  <span className="t">{m.name}</span>
                  <span className="s">{[m.craft, STATE[m.state]].filter(Boolean).join(', ')}</span>
                </span>
                {m.id === museum ? <Icon name="tick" /> : null}
              </Link>
            ))}
          </div>
          <Link href={to('/') + '?all=1'} className="menurow foot" onClick={hide}>
            <Icon name="museum" />
            All museums
          </Link>
        </>
      )}
    </Drop>
  )
}
const THEMES: { id: Theme; name: string; icon: 'sun' | 'moon' | 'screen' }[] = [{ id: 'light', name: 'Light', icon: 'sun' }, { id: 'dark', name: 'Dark', icon: 'moon' }, { id: 'auto', name: 'As the computer', icon: 'screen' }]
function You({ me, museum, onKeys }: { me: Me; museum: string | null; onKeys: () => void }) {
  const theme = useTheme()
  const { box } = useOutbox()
  const name = me.person.name || me.person.email
  const [wrong, setWrong] = useState('')
  const out = async () => {
    try {
      await box.flush()
      await api('/auth/signout', { method: 'POST', body: {} })
      forget()
      window.location.assign(to('/signin'))
    } catch (e) {
      setWrong(e instanceof Error ? e.message : 'This did not work.')
    }
  }
  const named = useGet<Named>('/me/named').data, n = named?.unread ?? 0
  return (
    <Drop label={`You: ${name}${n ? `, ${n} ${n === 1 ? 'remark' : 'remarks'} for you` : ''}`} className="you" width={288} atEnd face={<><span aria-hidden="true">{[...name.replace(/@.*/, '')][0]?.toUpperCase()}</span>{n ? <b className="num" aria-hidden="true">{n > 99 ? '99+' : n}</b> : null}</>}>
      {(hide) => (
        <>
          <div className="who">
            <b className="wrap">{name}</b>
            {me.person.name ? <span className="s wrap">{me.person.email}</span> : null}
          </div>
          <div role="group" aria-label="Light or dark" className="three">
            {THEMES.map((t) => (
              <button key={t.id} type="button" aria-pressed={theme === t.id} onClick={() => setTheme(t.id)}>
                <Icon name={t.icon} />
                {t.name}
              </button>
            ))}
          </div>
          {(named?.items ?? []).filter((x) => !x.read).slice(0, 5).map((x) => (
            <Link key={x.id} href={placeOf(x)} prefetch={false} className="menurow place" onClick={hide}>
              <Icon name="person" />
              <span className="grow"><span className="t">{x.title}</span><span className="s">A remark for you, {when(x.at)}</span></span>
            </Link>
          ))}
          <Link href={to('/account')} className="menurow" onClick={hide}>
            <Icon name="person" />
            Your account
          </Link>
          {museum && mayAnywhere(me, 'people') ? (
            <Link href={href(museum, 'people')} className="menurow" onClick={hide}>
              <Icon name="visitors" />
              Add people
            </Link>
          ) : null}
          <button type="button" className="menurow" onClick={() => (hide(), onKeys())}>
            <Icon name="rows" />
            Shortcuts on the keyboard
          </button>
          <button type="button" className="menurow" onClick={() => void out()}>
            <Icon name="out" />
            Sign out
          </button>
          {wrong ? <div role="alert" className="floatnote bad">{wrong}</div> : null}
        </>
      )}
    </Drop>
  )
}
export function Head({ me, museum, slug, onFind, onAgent, agent, onKeys }: { me: Me; museum: string | null; slug: string; onFind: () => void; onAgent?: () => void; agent: boolean; onKeys: () => void }) {
  const door = useDoor()
  const router = useRouter()
  return (
    <header className="head-bar">
      {/* through a museum's door "/" is that museum; the list is asked for by name */}
      <Link href={museum ? href(museum, 'today') : to('/') + '?all=1'} className="brand" aria-label="Sutradhar">
        <Logo />
        <span>Sutradhar</span>
      </Link>
      <Switcher museum={museum} slug={slug} />
      {door.museum ? (
        <a className="hb site" href="/">Back to the museum</a>
      ) : null}
      <button type="button" className="seek" onClick={onFind} aria-keyshortcuts="Control+K">
        <Icon name="search" />
        <span>Search, or say what to do</span>
        <kbd aria-hidden="true">Ctrl K</kbd>
      </button>
      {museum ? (
        <button type="button" className="hb ask" aria-pressed={agent} aria-keyshortcuts="Control+J" onClick={onAgent ?? (() => router.push(href(museum, 'agents')))}>
          <Icon name="agents" />
          <span>Agent</span>
        </button>
      ) : null}
      <You me={me} museum={museum} onKeys={onKeys} />
    </header>
  )
}
