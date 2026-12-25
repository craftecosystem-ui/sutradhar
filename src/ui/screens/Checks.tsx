'use client'
import { Icon } from '../controls/icons'
import { Beginning } from './content/look'
import { gaps, type Gap } from '../lib/gaps'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { typeOf, type Manifest, type Problem } from '../../shared/manifest'
import type { Pace, PaceRoom, Readings, Records } from '../../shared/types'
import { Loaded } from '../controls/State'
import { Table } from '../controls/Table'
import { api, path, words } from '../lib/api'
import { may, useMe } from '../lib/me'
import { recordHref, useManifest, useMuseumId } from '../lib/museum'
import { href } from '../lib/pages'
import { nowhere, placed } from '../lib/reach'
import { byKind, standIns } from '../lib/said'
import { wholeCheck } from '../lib/slow'
import { keepCheck, lastCheck } from '../lib/lastCheck'
import { useGet } from '../lib/useGet'
import { count, when } from '../lib/when'
import { Title } from '../shell/Title'
import { LinksPart } from './LinksPart'

/** Lines under one kind; whoever mended these asks again. */
const MOST = 60
interface Found {
  at: string
  problems: Problem[]
  /** type/id → title */
  names: Record<string, string>
  gaps: (Gap & { n: number; of?: number })[]
  unread: { lang: string; name: string; n: number }[]
}
export function Checks() {
  const museum = useMuseumId()
  const got = useManifest(museum)
  return <Loaded got={got}>{(m) => <Inside key={museum} museum={museum} m={m} />}</Loaded>
}
function Inside({ museum, m }: { museum: string; m: Manifest }) {
  const [found, setFound] = useState<Found | null>(null)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const run = async () => {
    setBusy(true)
    setWrong('')
    try {
      const check = await wholeCheck(museum, {})
      const out: Found['gaps'] = []
      const all = gaps(m)
      // a few at a time, so that a museum in many languages does not ask the server a hundred things at once
      const totals = new Map<string, number>()
      for (const t of new Set(all.filter((g) => g.lang).map((g) => g.type))) totals.set(t, (await api<Records>(path(['museums', museum, 'records'], { type: t, limit: 1 }))).total ?? 0)
      for (let i = 0; i < all.length; i += 4) out.push(...(await Promise.all(all.slice(i, i + 4).map(async (g) => { const r = await api<Records>(path(['museums', museum, 'records'], { type: g.type, empty: g.path, limit: 1 })); return { ...g, n: r.total ?? r.items.length, of: totals.get(g.type) } }))))
      const marks = await api<Readings>(path(['museums', museum, 'readings']))
      const unread: Found['unread'] = []
      for (const l of m.languages.filter((x) => x.id !== 'en')) {
        let has = 0
        for (const g of out.filter((x) => x.lang === l.id)) has += (g.of ?? 0) - g.n
        const n = has - (marks.counts[l.id] ?? 0)
        if (n > 0) unread.push({ lang: l.id, name: l.name, n })
      }
      const names: Found['names'] = {}
      const records: Record<string, Records['items']> = {}
      const refers = m.types.filter((t) => t.fields.some((f) => f.control === 'item' && f.to))
      for (const t of new Set([...check.problems.flatMap((p) => (p.type && typeOf(m, p.type) ? [p.type] : [])), ...refers.flatMap((t) => [t.id, ...t.fields.flatMap((f) => (f.control === 'item' && f.to && typeOf(m, f.to) ? [f.to] : []))])])) {
        records[t] = (await api<Records>(path(['museums', museum, 'records'], { type: t, limit: 500 }))).items
        for (const r of records[t]) names[t + '/' + r.id] = r.title
      }
      const lost: Problem[] = []
      for (const t of placed(m)) {
        let cursor: string | null = null
        do {
          const p: Records = await api<Records>(path(['museums', museum, 'records'], { type: t.id, cursor, limit: 500 }))
          const none = nowhere(m, p.items)
          for (const r of p.items) if (none.some((x) => x.on === r.id)) names[t.id + '/' + r.id] = r.title
          lost.push(...none)
          cursor = p.next
        } while (cursor)
      }
      const at = new Date().toISOString(), problems = [...check.problems, ...lost, ...standIns(m, records)], kinds = byKind(problems)
      setFound({ names, unread, at, problems, gaps: out })
      keepCheck(museum, { at, kinds: kinds.length + out.filter((g) => g.n).length + unread.length, stops: kinds.filter((k) => k.level === 'block').length })
    } catch (e) {
      setWrong(words(e))
    }
    setBusy(false)
  }
  // asked for by the press that led here
  const begin = useSearchParams().get('do') === 'run'
  const first = useRef(begin)
  const go = useRef(run)
  useEffect(() => {
    if (first.current) void go.current()
    first.current = false
  }, [])
  const before = lastCheck(museum)
  const missing = found?.gaps.filter((g) => g.n) ?? []
  const good = found?.gaps.filter((g) => !g.n) ?? []
  return (
    <>
      <Title
        right={
          <button type="button" className="btn main" disabled={busy} onClick={() => void run()}>
            {busy ? 'Checking' : 'Check everything'}
          </button>
        }
      >
        Checks
      </Title>
      <div role="alert" className="bad bold">
        {wrong}
      </div>
      <div>
        <section aria-labelledby="ch" className="stack" style={{ maxWidth: 900 }}>
          <h2 id="ch" className={found ? undefined : 'hide'}>Found</h2>
          {found ? (
            <>
              <p role="status" className="mute">
                Checked {when(found.at)}. {count(byKind(found.problems).length + missing.length + found.unread.length, 'kind')} of things to look at.
              </p>
              <div className="rows">
                {byKind(found.problems).map((k) => (
                  <details key={k.key} className="fold">
                    <summary>
                      <Icon name={k.level === 'block' ? 'warn' : 'info'} size={18} />
                      <span className="grow wrap"><b className={k.level === 'block' ? 'bad' : undefined}>{k.says}</b>{k.level === 'block' ? ' It stops publishing.' : ''}</span>
                      <span className="num s">{k.of.length.toLocaleString('en-IN')}</span>
                      <Icon name="down" size={18} />
                    </summary>
                    {k.of.slice(0, MOST).map((p, i) => (
                      <div key={i} className="line" style={{ padding: '4px 0 4px 28px' }}>
                        <span className="grow wrap">
                          {(p.type && found.names[p.type + '/' + p.on]) || p.on}
                          <span className="mute small">{p.type ? ', ' + (typeOf(m, p.type)?.name ?? p.type).toLowerCase() : ''}{p.message === k.says ? '' : '. ' + p.message}</span>
                        </span>
                        {p.type && typeOf(m, p.type) ? (
                          <Link className="btn small" prefetch={false} aria-label={'Mend: ' + p.on} href={recordHref(museum, p.type, p.on)}>
                            Mend
                          </Link>
                        ) : null}
                      </div>
                    ))}
                    {k.of.length > MOST ? <p className="mute">And {k.of.length - MOST} more.</p> : null}
                  </details>
                ))}
                {missing.map((g) => (
                  <Link key={g.type + g.path} className="foundrow" prefetch={false} href={`${href(museum, 'content')}?type=${encodeURIComponent(g.type)}&empty=${encodeURIComponent(g.path)}`}>
                    <Icon name="pencil" size={18} /><b className="grow wrap">{g.name}</b><span className="num s">{g.n.toLocaleString('en-IN')}</span><Icon name="next" size={18} />
                  </Link>
                ))}
                {found.unread.map((u) => (
                  <Link key={u.lang} className="foundrow" prefetch={false} href={`${href(museum, 'languages')}?lang=${encodeURIComponent(u.lang)}`}>
                    <Icon name="languages" size={18} /><b className="grow wrap">Words no person has marked as read, in {u.name}</b><span className="num s">{u.n.toLocaleString('en-IN')}</span><Icon name="next" size={18} />
                  </Link>
                ))}
              </div>
              {good.length ? (
                <details className="fold">
                  <summary><Icon name="tick" size={18} /><span className="grow">Complete</span><span className="num s">{good.length}</span><Icon name="down" size={18} /></summary>
                  <ul>
                    {good.map((g) => (
                      <li key={g.type + g.path}>{g.name}</li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </>
          ) : (
            <Beginning title="Check the museum">{before ? `You checked ${when(before.at)} and found ${before.kinds ? count(before.kinds, 'kind') + ' of things to look at' : 'nothing to look at'}. ` : ''}The museum’s own check runs over all content with your drafts in it, and every kind of content is searched for what is missing.</Beginning>
          )}
        </section>
        <LinksPart museum={museum} />
        <Speed museum={museum} />
      </div>
    </>
  )
}
const TIER: Record<PaceRoom['tier'], string> = { low: 'Low', medium: 'Medium', high: 'High', ultra: 'Highest' }
/** Only where the museum sends its measurements; without any there is nothing to show. */
function Speed({ museum }: { museum: string }) {
  const sees = may(useMe(), museum, 'figures')
  const rooms = useGet<Pace>(sees ? path(['museums', museum, 'pace']) : null).data?.rooms ?? []
  if (!rooms.length) return null
  const ms = (n: number | null) => (n === null ? 'Not measured' : n + ' ms')
  return (
    <section className="stack" style={{ maxWidth: 900, marginTop: 32 }}>
      <h2 id="speed">Time for one picture, by room</h2>
      <p className="mute">As visitors’ browsers measured it: the middle time of the last 7 days, and of the 28 days before. 17 ms is smooth; at 33 ms half the pictures are missing.</p>
      <Table label="Time for one picture, by room" rows={rooms} id={(r) => r.room + '/' + r.tier} title={(r) => `${r.name}, ${TIER[r.tier]}`} minWidth={560} columns={[
        { key: 'r', head: 'Room', cell: (r) => <span className="bold">{r.name}</span> },
        { key: 'q', head: 'Quality', cell: (r) => TIER[r.tier] },
        { key: 'n', head: 'Last 7 days', number: true, cell: (r) => <span className={r.slower ? 'bad bold' : undefined}>{ms(r.now)}{r.slower ? ', slower' : ''}</span> },
        { key: 'b', head: 'Before', number: true, cell: (r) => ms(r.before) },
        { key: 'm', head: 'Measurements', number: true, cell: (r) => r.measured + r.measuredBefore },
      ]} />
    </section>
  )
}
