'use client'
/** Where a day in the museum begins: what waits, what one was at, what others did. */
import Link from 'next/link'
import type { Batches, Copies, MuseumCard, Named, Prepared, Records } from '../../shared/types'
import { smallPictureOf, typeOf, type ContentType, type Manifest } from '../../shared/manifest'
import { Loaded } from '../controls/State'
import { may, useDrafts, useMe } from '../lib/me'
import { needs } from '../lib/fields'
import { kinds, STATE, useManifest, useMuseumId, useMuseums } from '../lib/museum'
import { href } from '../lib/pages'
import { cssUrl, safeUrl } from '../lib/safeUrl'
import { api, path } from '../lib/api'
import { know, refresh, useGet } from '../lib/useGet'
import { placeOf } from '../lib/remarks'
import { lastCheck } from '../lib/lastCheck'
import { inLanguage } from '../lib/value'
import { count, dayOf, when } from '../lib/when'
import { Icon, type IconName } from '../controls/icons'
import { LookOnly } from '../shell/LookOnly'
import { StateChip } from './content/look'
import { CopiesMissing } from './system/Copies'
import { TakeOff } from './stories/TakeOff'
import { jobsOf, Latest, Who, Yes } from './Museums'
import { to } from '../lib/base'

const PICTURE: Record<string, IconName> = { agents: 'agents', stories: 'person', tasks: 'check' }
export function Today() {
  const museum = useMuseumId()
  const all = useMuseums()
  return <Loaded got={all} what="Reading the museum">{({ items }) => { const m = items.find((x) => x.id === museum); return m ? <Inside m={m} /> : null }}</Loaded>
}
function Card({ icon, to, n, what, small }: { icon: IconName; to: string; /** Left out: nothing waits, and the words say so. */ n?: number; what: string; small?: string }) {
  return (
    <li>
      <Link href={to} data-waits={n ? true : undefined}>
        <Icon name={icon} />
        <span className="says">
          <span className="t">{n ? <b className="num">{n.toLocaleString('en-IN')}</b> : null} {what}</span>
          {small ? <span className="s">{small}</span> : null}
        </span>
        <Icon name="next" size={18} />
      </Link>
    </li>
  )
}
function ToPublish({ m }: { m: MuseumCard }) {
  const out = (useGet<Batches>(path(['museums', m.id, 'batches'])).data?.items ?? []).filter((b) => b.state === 'published' && b.at).sort((a, b) => (b.at as string).localeCompare(a.at as string))[0]
  const n = m.counts.drafts
  return <Card icon="publish" to={href(m.id, 'publishing')} n={n} what={n ? (n === 1 ? 'change to publish' : 'changes to publish') : 'Everything is published'} small={out ? `Last published ${when(out.at as string)}` : 'Nothing published from here yet'} />
}
/** Titles without their translation, in the first languages of the museum. */
function Missing({ m, man, t }: { m: MuseumCard; man: Manifest; t: ContentType }) {
  const title = t.fields.find((f) => f.path === t.titlePath)?.translations
  const [a, b, c] = title?.languages.filter((l) => l !== 'en') ?? []
  const ask = (l: string | undefined) => (l && title ? path(['museums', m.id, 'records'], { type: t.id, empty: inLanguage(title.path, l), limit: 1 }) : null)
  const got = [useGet<Records>(ask(a)).data?.total, useGet<Records>(ask(b)).data?.total, useGet<Records>(ask(c)).data?.total]
  const langs = [a, b, c].filter((l) => l !== undefined)
  if (!langs.length) return null
  const names = langs.map((l) => man.languages.find((x) => x.id === l)?.name ?? l), known = langs.every((_, i) => got[i] !== undefined)
  const n = got.reduce<number>((s, x) => s + (x ?? 0), 0), worst = langs[got.indexOf(Math.max(...got.map((x) => x ?? 0)))] ?? langs[0]
  return <Card icon="languages" to={`${href(m.id, 'languages')}?type=${encodeURIComponent(t.id)}&lang=${encodeURIComponent(worst)}`} n={known ? n : 0} what={!known ? 'Languages' : n ? (n === 1 ? 'title to translate' : 'titles to translate') : 'Every title is translated'} small={names.join(', ')} />
}
function Checked({ m }: { m: MuseumCard }) {
  const c = lastCheck(m.id)
  return <Card icon="check" to={href(m.id, 'checks') + '?do=run'} n={c?.kinds} what={c ? (c.kinds ? `${c.kinds === 1 ? 'kind' : 'kinds'} of things to look at` : 'The check found nothing') : 'Check the museum'} small={c ? `You checked ${when(c.at)}${c.stops ? `, ${count(c.stops, 'kind')} ${c.stops === 1 ? 'stops' : 'stop'} publishing` : ''}` : 'Not checked from this computer yet'} />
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
/** Remarks in which somebody names me. */
function YouNamed({ museum }: { museum: string }) {
  const got = useGet<Named>('/me/named').data
  const here = (got?.items ?? []).filter((n) => n.museum === museum).sort((a, b) => Number(a.read) - Number(b.read) || b.at.localeCompare(a.at)), waits = here.filter((n) => !n.read)
  if (!here.length) return null
  return (
    <section aria-label="Remarks for you" className="few">
      <h2>Remarks for you</h2>
      <ul>
        {here.slice(0, 5).map((n) => (
          <li key={n.id}>
            <Link prefetch={false} href={placeOf(n)}>
              <span className="t">{n.title}{n.read ? null : <span className="badge">New</span>}</span>
              <span className="wrap">{n.text}</span>
              <span className="s">{n.byName ?? n.by}, {when(n.at)}</span>
            </Link>
          </li>
        ))}
      </ul>
      {waits.length > 1 ? <button type="button" className="btn small" onClick={() => void api<Named>('/me/named', { method: 'PATCH', body: { read: waits.map((n) => n.id) } }).then((n) => know('/me/named', n), () => refresh('/me/named'))}>All of them are read</button> : null}
    </section>
  )
}
function Inside({ m }: { m: MuseumCard }) {
  const me = useMe()
  const man = useManifest(m.id).data
  const drafts = useDrafts(m.id)
  const address = safeUrl(m.address, 'link')
  // publishing and the faults have cards of their own
  const more = jobsOf(m.counts).filter(([n, , slug]) => n && PICTURE[slug])
  const asks = may(me, m.id, 'people') ? (me.asking ?? 0) : 0
  const mine = [...Map.groupBy([...(drafts.data?.items ?? [])].filter((c) => c.by === me.person.email).sort((a, b) => b.id - a.id), (c) => `${c.type}/${c.exhibition ?? ''}/${c.item}`).values()].slice(0, 5)
  const first = man && kinds(man).find((t) => t.many && may(me, m.id, needs(man, t)))
  const waits = m.counts.drafts > 0
  const ready = useGet<{ items: Prepared[] }>(path(['museums', m.id, 'prepared'])).data?.items.filter((p) => p.state === 'waiting' && (p.kind === 'publication' || may(me, m.id, p.kind === 'house' ? 'words' : 'people'))) ?? []
  const copies = useGet<Copies>(may(me, m.id, 'settings') ? path(['museums', m.id, 'copies']) : null).data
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
      {m.takeOff > 0 ? <TakeOff museum={m.id} /> : null}
      <CopiesMissing of={copies?.missing}><Link className="btn small" href={href(m.id, 'system')}>To the copies</Link></CopiesMissing>
      <LookOnly museum={m.id} />
      {m.why ? <p className="s">{m.why}</p> : null}
      <ul className="waits" aria-label="What waits">
        <ToPublish m={m} />
        <Card icon="review" to={href(m.id, 'review')} n={m.counts.points} what={m.counts.points ? (m.counts.points === 1 ? 'mark to answer' : 'marks to answer') : 'No mark is open'} small="Walk through the museum and point at what is wrong" />
        {man && first ? <Missing m={m} man={man} t={first} /> : null}
        <Checked m={m} />
      </ul>
      {asks || ready.length || more.length ? (
        <div className="line also">
          {asks ? <Link className="btn" href={to('/people')}><Icon name="person" size={18} />{asks} {asks === 1 ? 'person asks for access' : 'people ask for access'}</Link> : null}
          {ready.length ? <Link className="btn" href={href(m.id, ready.some((p) => p.kind === 'publication') ? 'publishing' : ready.some((p) => p.kind === 'house') ? 'languages' : 'tasks')}><Icon name="publish" size={18} />{ready.length} made ready for your yes</Link> : null}
          {more.map(([n, what, slug]) => <Link key={slug} className="btn" href={href(m.id, slug)}><Icon name={PICTURE[slug]} size={18} />{n.toLocaleString('en-IN')} {what}</Link>)}
        </div>
      ) : null}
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
        <YouNamed museum={m.id} />
        <Yes museum={m.id} quiet />
        <Latest museum={m.id} />
        <Who museum={m.id} quiet />
      </div>
    </>
  )
}
