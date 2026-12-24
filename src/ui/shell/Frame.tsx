'use client'
/** Everything inside one museum: the museum and its screens on the left. On a narrow page the list folds away. */
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { SelectField } from '../controls/Field'
import { Refused } from '../controls/State'
import { ApiError } from '../lib/api'
import { may, useMe } from '../lib/me'
import { MuseumProvider, useManifest, useMuseums } from '../lib/museum'
import { href, NAV } from '../lib/pages'
import { empty } from '../lib/settings'
import { rememberMuseum } from './last'
import { pageOf, to } from '../lib/base'

export function Frame({ museum, children }: { museum: string; children: ReactNode }) {
  const me = useMe()
  const at = pageOf(usePathname())
  const router = useRouter()
  const all = useMuseums()
  const m = useManifest(museum in me.access ? museum : null).data
  // open for this address only: another page closes it
  const [openAt, setOpenAt] = useState('')
  const open = openAt === at
  const known = museum in me.access
  useEffect(() => {
    if (known) rememberMuseum(museum)
  }, [known, museum])
  if (!known)
    return (
      <main id="page" className="page" tabIndex={-1}>
        <Refused error={new ApiError(403, 'not_allowed', 'You have no access to a museum with this name. An owner can give it to you.')} />
        <div>
          <Link className="btn" href={to('/') + '?all=1'}>
            To the museums
          </Link>
        </div>
      </main>
    )
  const slug = at.split('/')[3] ?? 'content'
  if (slug === 'edit') return <MuseumProvider id={museum}>{children}</MuseumProvider>
  const list = all.data?.items ?? []
  return (
    <MuseumProvider id={museum}>
      <div className="frame">
        <aside className={'aside' + (open ? ' shown' : '')}>
          <div className="which">
            <SelectField label="Museum" value={museum} options={list.length ? list.map((m) => ({ value: m.id, label: m.name })) : [{ value: museum, label: museum }]} onPick={(v) => router.push(href(v, slug))} />
            <button type="button" className="btn open" aria-expanded={open} aria-controls="screens" onClick={() => setOpenAt(open ? '' : at)}>
              Pages
            </button>
          </div>
          <nav id="screens" aria-label="Museum" className="nav">
            {NAV.map((g) => {
              const s = g.screens.filter((x) => (!x.right || may(me, museum, x.right)) && (x.slug === slug || !empty(m, x.slug)))
              return s.length ? (
                <div key={g.group} className="nav" role="group" aria-label={g.group}>
                  <div className="group">{g.group}</div>
                  {s.map((x) => (
                    <Link key={x.slug} href={href(museum, x.slug)} prefetch={false} aria-current={x.slug === slug ? 'page' : undefined}>
                      {x.name}
                    </Link>
                  ))}
                </div>
              ) : null
            })}
          </nav>
        </aside>
        <main id="page" className="page" tabIndex={-1}>
          {children}
        </main>
      </div>
    </MuseumProvider>
  )
}
