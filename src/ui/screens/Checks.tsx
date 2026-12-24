'use client'
import Link from 'next/link'
import { useState } from 'react'
import { typeOf, type Manifest, type Problem } from '../../shared/manifest'
import type { CheckAnswer, Readings, Records } from '../../shared/types'
import { Loaded } from '../controls/State'
import { api, path, words } from '../lib/api'
import { once } from '../lib/fields'
import { kinds, recordHref, useManifest, useMuseumId } from '../lib/museum'
import { href } from '../lib/pages'
import { inLanguage } from '../lib/value'
import { count, when } from '../lib/when'
import { Title } from '../shell/Title'

export interface Gap {
  type: string
  path: string
  name: string
  /** The title in this language. */
  lang?: string
}
/** What a visitor misses when it is empty: a picture, words for those who cannot see, a licence, the title in a language. */
export function gaps(m: Manifest): Gap[] {
  return kinds(m).filter((t) => t.many).flatMap((t) => {
    const f = once(t.fields)
    const own = f.filter((x) => !x.required && !x.when && (x.path === t.picturePath || /(^|\.)(alt|licen[cs]e|description)$/i.test(x.path))).map((x) => ({ type: t.id, path: x.path, name: `${t.plural} without: ${x.label.toLowerCase()}` }))
    const title = f.find((x) => x.path === t.titlePath)?.translations
    return [...own, ...(title?.languages ?? []).map((l) => ({ type: t.id, path: inLanguage(title!.path, l), lang: l, name: `${t.plural} without a title in ${m.languages.find((x) => x.id === l)?.name ?? l}` }))]
  })
}
interface Found {
  at: string
  problems: Problem[]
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
      const check = await api<CheckAnswer>(path(['museums', museum, 'check']), { method: 'POST', body: {} })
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
      setFound({ unread, at: new Date().toISOString(), problems: check.problems, gaps: out })
    } catch (e) {
      setWrong(words(e))
    }
    setBusy(false)
  }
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
        Checks and speed
      </Title>
      <div role="alert" className="bad bold">
        {wrong}
      </div>
      <div className="cols">
        <section aria-labelledby="ch" className="stack" style={{ flex: '3 1 420px', minWidth: 0 }}>
          <h2 id="ch">Found</h2>
          {found ? (
            <>
              <p role="status" className="mute">
                Checked {when(found.at)}. {count(found.problems.length + missing.length + found.unread.length, 'thing')} to look at.
              </p>
              <div className="rows">
                {found.problems.map((p, i) => (
                  <div key={i} className="line" style={{ padding: '12px 0' }}>
                    <span className="grow wrap">
                      <span className="bold">{p.on}</span>
                      <br />
                      <span className={p.level === 'block' ? 'bad' : 'mute'}>
                        {p.message}
                        {p.level === 'block' ? ' It stops publishing.' : ''}
                      </span>
                    </span>
                    {p.type && typeOf(m, p.type) ? (
                      <Link className="btn small" aria-label={'Mend: ' + p.on} href={recordHref(museum, p.type, p.on)}>
                        Mend
                      </Link>
                    ) : null}
                  </div>
                ))}
                {missing.map((g) => (
                  <div key={g.type + g.path} className="line" style={{ padding: '12px 0' }}>
                    <span className="grow wrap">
                      <span className="bold">{g.name}</span>
                      <br />
                      <span className="bad">{g.n}</span>
                    </span>
                    <Link className="btn small" aria-label={'Mend: ' + g.name} href={`${href(museum, 'content')}?type=${encodeURIComponent(g.type)}&empty=${encodeURIComponent(g.path)}`}>
                      Mend
                    </Link>
                  </div>
                ))}
                {found.unread.map((u) => (
                  <div key={u.lang} className="line" style={{ padding: '12px 0' }}>
                    <span className="grow">
                      <span className="bold">Words no person has marked as read, in {u.name}</span>
                      <br />
                      <span className="bad">{u.n}</span>
                    </span>
                    <Link className="btn small" aria-label={'Read the words in ' + u.name} href={`${href(museum, 'languages')}?lang=${encodeURIComponent(u.lang)}`}>
                      Read
                    </Link>
                  </div>
                ))}
              </div>
              {good.length ? (
                <details>
                  <summary>Nothing missing: {good.length}</summary>
                  <ul>
                    {good.map((g) => (
                      <li key={g.type + g.path}>{g.name}</li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </>
          ) : (
            <p>Press “Check everything”: the museum’s own check runs over all content with your drafts in it, and every kind of content is searched for what is missing.</p>
          )}
        </section>
        <section aria-labelledby="sp" className="stack" style={{ flex: '2 1 340px', minWidth: 0 }}>
          <h2 id="sp">Time for one picture, by room</h2>
          <p>Nothing has been measured. The museum does not send its speed here yet, so there is nothing to show and no limit to set.</p>
          <p className="mute">Also not looked at yet: links that lead nowhere, works nobody can reach, contrast, buttons without a name, files nobody uses.</p>
        </section>
      </div>
    </>
  )
}
