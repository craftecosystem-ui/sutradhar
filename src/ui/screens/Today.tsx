'use client'
/** Where a day in the museum begins: what waits, what one was at, what others did. */
import Link from 'next/link'
import type { MuseumCard } from '../../shared/types'
import { typeOf } from '../../shared/manifest'
import { Loaded } from '../controls/State'
import { may, useDrafts, useMe } from '../lib/me'
import { needs } from '../lib/fields'
import { kinds, STATE, useManifest, useMuseumId, useMuseums } from '../lib/museum'
import { href } from '../lib/pages'
import { cssUrl, safeUrl } from '../lib/safeUrl'
import { dayOf, when } from '../lib/when'
import { Icon, type IconName } from '../controls/icons'
import { LookOnly } from '../shell/LookOnly'
import { jobsOf, Latest, Ways, Who, Yes } from './Museums'

const PICTURE: Record<string, IconName> = { review: 'review', agents: 'agents', publishing: 'publish', stories: 'person', tasks: 'check' }
export function Today() {
  const museum = useMuseumId()
  const all = useMuseums()
  return <Loaded got={all} what="Reading the museum">{({ items }) => { const m = items.find((x) => x.id === museum); return m ? <Inside m={m} /> : null }}</Loaded>
}
function Inside({ m }: { m: MuseumCard }) {
  const me = useMe()
  const man = useManifest(m.id).data
  const drafts = useDrafts(m.id)
  const address = safeUrl(m.address, 'link')
  const jobs = jobsOf(m.counts).filter(([n]) => n)
  const mine = [...Map.groupBy([...(drafts.data?.items ?? [])].filter((c) => c.by === me.person.email).sort((a, b) => b.id - a.id), (c) => `${c.type}/${c.exhibition ?? ''}/${c.item}`).values()].slice(0, 5)
  const first = man && kinds(man).find((t) => t.many && may(me, m.id, needs(man, t)))
  const waits = m.counts.drafts > 0
  return (
    <>
      <header className="today-head" style={{ backgroundImage: cssUrl(m.picture) }}>
        <div>
          <h1>{m.name}</h1>
          <p>{[dayOf(new Date().toISOString()), m.craft, STATE[m.state]].filter(Boolean).join(', ')}</p>
          <div className="line">
            {first ? <Link className={'btn' + (waits ? '' : ' main')} href={`${href(m.id, 'content')}?type=${encodeURIComponent(first.id)}&do=new`}><Icon name="plus" size={18} />New {first.name.toLowerCase()}</Link> : null}
            <Link className="btn" href={href(m.id, 'review')}><Icon name="walk" size={18} />Walk and review</Link>
            {address ? <a className="btn" href={address} target="_blank" rel="noreferrer">Open the museum<Icon name="out" size={18} /></a> : null}
          </div>
        </div>
      </header>
      <LookOnly museum={m.id} />
      {m.why ? <p className="s">{m.why}</p> : null}
      {jobs.length ? (
        <ul className="waits" aria-label="What waits">
          {jobs.map(([n, t, slug]) => (
            <li key={slug}>
              <Link href={href(m.id, slug)}>
                <Icon name={PICTURE[slug]} />
                <b className="num">{n.toLocaleString('en-IN')}</b>
                <span>{t}</span>
                <Icon name="next" size={18} />
              </Link>
            </li>
          ))}
        </ul>
      ) : <p className="s">Nothing waits for you.</p>}
      <div className="today-cols">
        {mine.length ? (
          <section aria-label="Go on where you were" className="few">
            <h2>Go on where you were</h2>
            <ul>
              {mine.map((g) => (
                <li key={g[0].id}>
                  <Link prefetch={false} href={man && typeOf(man, g[0].type)?.settingsOnly ? href(m.id, 'settings') : `${href(m.id, 'content')}?type=${encodeURIComponent(g[0].type)}&open=${encodeURIComponent(`${g[0].exhibition ?? ''}/${g[0].item}`)}`}>
                    <span className="t">{g[0].title || g[0].item}</span>
                    <span className="s">{[...new Set(g.map((c) => c.label || 'the whole record'))].slice(0, 3).join(', ')}, {when(g[0].at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <Yes museum={m.id} />
        <Latest museum={m.id} />
        <Who museum={m.id} />
        {m.ready ? <Ways m={m} /> : null}
      </div>
    </>
  )
}
