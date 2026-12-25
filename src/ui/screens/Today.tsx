'use client'
/** Where a day in the museum begins: what waits, what one was at, what others did. */
import Link from 'next/link'
import type { MuseumCard, Records } from '../../shared/types'
import { smallPictureOf, typeOf, type ContentType, type Manifest } from '../../shared/manifest'
import { Loaded } from '../controls/State'
import { may, useDrafts, useMe } from '../lib/me'
import { needs } from '../lib/fields'
import { kinds, STATE, useManifest, useMuseumId, useMuseums } from '../lib/museum'
import { href } from '../lib/pages'
import { cssUrl, safeUrl } from '../lib/safeUrl'
import { path } from '../lib/api'
import { useGet } from '../lib/useGet'
import { dayOf, when } from '../lib/when'
import { Icon, type IconName } from '../controls/icons'
import { LookOnly } from '../shell/LookOnly'
import { StateChip } from './content/look'
import { jobsOf, Latest, Who, Yes } from './Museums'

const PICTURE: Record<string, IconName> = { review: 'review', agents: 'agents', publishing: 'publish', stories: 'person', tasks: 'check' }
export function Today() {
  const museum = useMuseumId()
  const all = useMuseums()
  return <Loaded got={all} what="Reading the museum">{({ items }) => { const m = items.find((x) => x.id === museum); return m ? <Inside m={m} /> : null }}</Loaded>
}
/** The works that were changed, or a few of the museum to begin with. */
function Works({ m, man, t }: { m: MuseumCard; man: Manifest; t: ContentType }) {
  const ask = (q: Record<string, string>) => path(['museums', m.id, 'records'], { type: t.id, limit: 6, ...q })
  const changed = useGet<Records>(ask({ state: 'changed' })).data
  const some = useGet<Records>(changed && changed.items.length < 6 ? ask({}) : null).data
  const rows = [...(changed?.items ?? []), ...(some?.items ?? []).filter((r) => !changed?.items.some((c) => c.id === r.id))].slice(0, 6)
  if (!changed || !rows.length) return null
  const all = `${href(m.id, 'content')}?type=${encodeURIComponent(t.id)}`
  return (
    <section aria-label={t.plural} className="today-works">
      <div className="line">
        <h2 className="grow">{t.plural}</h2>
        <Link className="btn quiet" href={all}>All<Icon name="next" size={18} /></Link>
      </div>
      <ul className="pictures">
        {rows.map((r) => {
          const src = safeUrl(r.picture ? smallPictureOf(man, r.picture) : null, 'image', man.address)
          return (
            <li key={`${r.exhibition ?? ''}/${r.id}`} className="work">
              <Link className="cover" prefetch={false} href={`${href(m.id, 'content')}?type=${encodeURIComponent(t.id)}&open=${encodeURIComponent(`${r.exhibition ?? ''}/${r.id}`)}`}>
                <span className="shot">{src ? <img src={src} alt="" loading="lazy" decoding="async" /> : <span className="s">No picture yet</span>}</span>
                <span className="t">{r.title || r.id}</span>
              </Link>
              <StateChip state={r.state} proposals={r.proposals} />
            </li>
          )
        })}
      </ul>
    </section>
  )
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
      {man && first?.picturePath ? <Works m={m} man={man} t={first} /> : null}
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
        <Yes museum={m.id} quiet />
        <Latest museum={m.id} />
        <Who museum={m.id} quiet />
      </div>
    </>
  )
}
