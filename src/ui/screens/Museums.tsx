'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { MuseumCard } from '../../shared/types'
import { TextField } from '../controls/Field'
import { Empty, Loaded } from '../controls/State'
import { useMe } from '../lib/me'
import { STATE, useMuseums } from '../lib/museum'
import { href } from '../lib/pages'
import { cssUrl, safeUrl } from '../lib/safeUrl'
import { lastMuseum, rememberMuseum } from '../shell/last'
import { to } from '../lib/base'

const say = (m: MuseumCard) => [m.craft, STATE[m.state]].filter(Boolean).join(', ')
const STEP = 60

export function Museums() {
  const me = useMe()
  const got = useMuseums()
  const [q, setQ] = useState('')
  const [on, setOn] = useState<string | null>(null)
  const [most, setMost] = useState(STEP)
  useEffect(() => {
    if (on) rememberMuseum(on)
  }, [on])
  const makes = me.everywhere.includes('people')
  return (
    <main id="page" className="page" tabIndex={-1}>
      <div className="cols">
        <section aria-label="Museums" className="stack" style={{ flex: '1 1 340px', maxWidth: 470, gap: 16 }}>
          <div className="line">
            <h1 className="grow">Museums</h1>
            {makes ? (
              <Link href={to('/new')} className="btn">
                New museum
              </Link>
            ) : null}
          </div>
          <TextField label="Find a museum" type="search" value={q} onText={setQ} placeholder="Name, craft or state" />
          <Loaded got={got} what="Reading the museums">
            {({ items }) => {
              const w = q.trim().toLowerCase()
              const list = items.filter((m) => `${m.name} ${m.craft} ${STATE[m.state]}`.toLowerCase().includes(w))
              const id = on ?? lastMuseum(items.map((m) => m.id))
              if (!items.length)
                return (
                  <Empty title="No museum yet">
                    <p>{makes ? 'Make the first one with “New museum”.' : 'Nobody has given you a museum yet. Ask an owner to add your address.'}</p>
                  </Empty>
                )
              return (
                <>
                  <div role="group" aria-label="Choose a museum" className="pick">
                    {list.slice(0, most).map((m) => (
                      <button key={m.id} type="button" aria-pressed={m.id === id} style={{ minHeight: 80 }} onClick={() => setOn(m.id)}>
                        <span aria-hidden="true" className="pic" style={{ width: 84, height: 58, flex: 'none', borderRadius: 4, backgroundImage: cssUrl(m.picture) }} />
                        <span className="grow">
                          <span className="t">{m.name}</span>
                          <span className="s">{say(m)}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                  {list.length > most ? (
                    <button type="button" className="btn" onClick={() => setMost(most + STEP)}>
                      Show more
                    </button>
                  ) : null}
                  <div role="status" className="mute small">
                    {list.length} of {items.length}.
                  </div>
                </>
              )
            }}
          </Loaded>
        </section>
        {got.data?.items.length ? <Chosen m={got.data.items.find((m) => m.id === (on ?? lastMuseum(got.data?.items.map((x) => x.id) ?? []))) ?? got.data.items[0]} /> : null}
      </div>
    </main>
  )
}
function Chosen({ m }: { m: MuseumCard }) {
  const address = safeUrl(m.address, 'link')
  const c = m.counts
  const jobs: [number, string, string][] = [
    [c.points, 'faults to look at', 'review'],
    [c.proposals, c.proposals === 1 ? 'proposal to decide' : 'proposals to decide', 'agents'],
    [c.drafts, c.drafts === 1 ? 'change ready to publish' : 'changes ready to publish', 'publishing'],
    [c.stories, c.stories === 1 ? 'story from a maker' : 'stories from makers', 'stories'],
    [c.tasks, c.tasks === 1 ? 'task open' : 'tasks open', 'tasks'],
  ]
  return (
    <section aria-label="The chosen museum" className="stack wide" style={{ flex: '2 1 480px' }}>
      <div className="pic" role="img" aria-label={m.picture ? m.name : m.name + ', no picture yet'} style={{ aspectRatio: '16 / 9', backgroundImage: cssUrl(m.picture), display: 'grid', placeItems: 'center' }}>
        {m.picture ? null : <span>No picture yet</span>}
      </div>
      <div className="line" style={{ gap: '12px 20px' }}>
        <div style={{ flex: '1 1 260px', minWidth: 0 }} aria-live="polite">
          <h2 style={{ fontSize: '2rem', lineHeight: 1.15 }}>{m.name}</h2>
          <div className="mute wrap">{address ? <a href={address} target="_blank" rel="noreferrer">{address.replace(/^https?:\/\/|\/$/g, '')}</a> : 'No address yet'}</div>
        </div>
        <Link href={href(m.id, 'content')} className="btn main">
          Open
        </Link>
        <Link href={href(m.id, 'review')} className="btn">
          Walk and review
        </Link>
      </div>
      {m.why ? <p className="mute">{m.why}</p> : null}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))', gap: '0 36px' }}>
        {jobs.map(([n, t, slug]) => (
          <Link key={slug} href={href(m.id, slug)} className="job">
            <span className="n num">{n}</span>
            <span>{t}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
