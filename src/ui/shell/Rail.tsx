'use client'
/** Six places and the settings: at the side of a wide page, at the foot of a phone's. */
import Link from 'next/link'
import { useLayoutEffect, useRef, useState } from 'react'
import type { Manifest } from '../../shared/manifest'
import type { MuseumCard } from '../../shared/types'
import { may, useMe } from '../lib/me'
import { intoLine } from '../lib/intoLine'
import { href } from '../lib/pages'
import { pagesOf, PLACES, placeOf, type Place } from '../lib/places'
import { Drop } from './Head'
import { IconButton } from '../controls/Button'
import { Icon } from '../controls/icons'

const RAIL = 'sutradhar.rail'
function useWide() {
  // CSS has the width from <html data-rail>, set before the first paint; this state is only for the words of the button
  const [wide, setWide] = useState(() => typeof document !== 'undefined' && document.documentElement.dataset.rail === 'open')
  return [wide, () => {
    const d = document.documentElement.dataset
    if (wide) delete d.rail
    else d.rail = 'open'
    try {
      localStorage.setItem(RAIL, wide ? '' : 'open')
    } catch {
      /* for this visit only */
    }
    setWide(!wide)
  }] as const
}
/** What waits in a place, as a small number. */
const waits = (p: Place, c: MuseumCard['counts'] | undefined) => (!c ? 0 : p.id === 'review' ? c.points : p.id === 'agents' ? c.proposals : p.id === 'publish' ? c.drafts : 0)
export function Rail({ museum, m, slug, card }: { museum: string; m: Manifest | undefined; slug: string; card: MuseumCard | undefined }) {
  const me = useMe()
  const [wide, flip] = useWide()
  const has = (r: Parameters<typeof may>[2]) => may(me, museum, r)
  const here = placeOf(slug)
  const all = PLACES.flatMap((p) => { const s = pagesOf(p, m, has); return s.length ? [{ p, to: href(museum, s[0].slug) }] : [] })
  const one = ({ p, to }: (typeof all)[number], more?: () => void) => {
    const n = waits(p, card?.counts)
    return (
      <Link key={p.id} href={to} prefetch={false} className="stop" aria-current={here === p ? 'page' : undefined} onClick={more}>
        <span className="i">
          <Icon name={p.icon} size={22} />
          {n ? <span className="n num" aria-hidden="true">{n > 99 ? '99+' : n}</span> : null}
        </span>
        <span className="t">
          {p.name}
          {n ? <span className="hide">, {n} {n === 1 ? 'waits' : 'wait'}</span> : null}
        </span>
      </Link>
    )
  }
  const FEW = ['today', 'museum', 'review', 'agents', 'publish']
  const rest = all.filter((x) => !FEW.includes(x.p.id))
  return (
    <>
      <nav className="rail" aria-label="Places">
        {all.filter((x) => x.p.id !== 'settings').map((x) => one(x))}
        <span className="push" />
        {all.filter((x) => x.p.id === 'settings').map((x) => one(x))}
        <span className="railfoot"><IconButton icon={wide ? 'back' : 'next'} label={wide ? 'Hide the names' : 'Show names'} onClick={flip} /></span>
      </nav>
      <nav className="foot-bar" aria-label="Places, below">
        {all.filter((x) => FEW.includes(x.p.id)).map((x) => one(x))}
        {rest.length ? (
          <Drop
            label="More places"
            className={'stop' + (rest.some((x) => x.p === here) ? ' on' : '')}
            width={220}
            atEnd
            face={
              <>
                <span className="i"><Icon name="more" size={22} /></span>
                <span className="t">More</span>
              </>
            }
          >
            {(hide) => rest.map((x) => (
              <Link key={x.p.id} href={x.to} className="menurow" aria-current={x.p === here ? 'true' : undefined} onClick={hide}>
                <Icon name={x.p.icon} />
                {x.p.name}
              </Link>
            ))}
          </Drop>
        ) : null}
      </nav>
    </>
  )
}
/** The pages of the place one is in. One page alone needs no tabs. */
export function Pages({ museum, m, slug }: { museum: string; m: Manifest | undefined; slug: string }) {
  const me = useMe()
  const p = placeOf(slug)
  const list = p ? pagesOf(p, m, (r) => may(me, museum, r), slug) : []
  const line = useRef<HTMLElement>(null)
  useLayoutEffect(() => intoLine(line.current, line.current?.querySelector('[aria-current]')), [slug, list.length])
  if (!p || list.length < 2) return null
  return (
    <nav ref={line} className="pages" aria-label={p.name}>
      {list.map((x) => (
        <Link key={x.slug} href={href(museum, x.slug)} prefetch={false} aria-current={x.slug === slug ? 'page' : undefined}>
          {x.tab}
        </Link>
      ))}
    </nav>
  )
}
