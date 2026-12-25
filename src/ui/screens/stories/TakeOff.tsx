'use client'
/** A maker took a story back, and its words are still on the site. This stands first and cannot be put aside: one press takes them off. */
import Link from 'next/link'
import { useState } from 'react'
import type { Problem, StoriesOff, StoriesOffDone, StoryPlace, StoryPlaceBody } from '../../../shared/types'
import { Icon } from '../../controls/icons'
import { useToast } from '../../controls/Toast'
import { api, ApiError, path, words } from '../../lib/api'
import { may, useMe } from '../../lib/me'
import { recordHref } from '../../lib/museum'
import { href } from '../../lib/pages'
import { outcome, settled } from '../../lib/slow'
import { refresh, useGet } from '../../lib/useGet'
import { when } from '../../lib/when'

const KIND: Record<string, string> = { translation: 'a translation', voice: 'a sound', summary: 'a summary', picture: 'a picture', copy: 'a copy' }
export function TakeOff({ museum }: { museum: string }) {
  const at = path(['museums', museum, 'stories', 'off'])
  const me = useMe(), toast = useToast()
  const items = useGet<StoriesOff>(may(me, museum, 'publish') || may(me, museum, 'works') ? at : null).data?.items ?? []
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState<{ text: string; more: string[] } | null>(null)
  const [look, setLook] = useState('')
  if (!items.length && !look) return null
  const stands = items.some((x) => x.places.length), publishes = may(me, museum, 'publish')
  const again = () => { refresh(path(['museums', museum])); refresh('/museums') }
  const off = async () => {
    setBusy(true)
    setWrong(null)
    setLook('')
    try {
      const done = await api<StoriesOffDone>(at, { method: 'POST' }), ends = []
      for (const b of done.batches) ends.push(await settled(museum, b))
      const bad = ends.map(outcome).filter((o) => o.bad)
      // a museum that takes nothing from here yet: a person has to look there, and nobody is told that it is done
      if (done.look) setLook(done.look)
      if (bad.length) setWrong({ text: bad.map((o) => o.text).join(' '), more: [] })
      else if (ends.some((b) => b.checking)) toast('It is on its way. The museum’s own check still goes on; the words leave the site by themselves after it.')
      else if (!done.look) toast(ends.length ? 'The words are off the site.' : 'Nothing of them was on the site any more.')
    } catch (e) {
      const p = e instanceof ApiError ? (e.body as { problems?: Problem[] } | undefined)?.problems : undefined
      setWrong({ text: words(e), more: (p ?? []).filter((x) => x.level === 'block').map((x) => x.message) })
    }
    setBusy(false)
    again()
  }
  const says = async (story: string, p: StoryPlace, from: boolean) => {
    setBusy(true)
    setWrong(null)
    try {
      await api(path(['museums', museum, 'stories', story, 'places']), { method: 'POST', body: { type: p.type, id: p.id, ...(p.exhibition ? { exhibition: p.exhibition } : {}), path: p.path, kind: 'copy', from } satisfies StoryPlaceBody })
    } catch (e) {
      setWrong({ text: words(e), more: [] })
    }
    setBusy(false)
    again()
  }
  const where = (p: StoryPlace) => <Link className="rowlink" prefetch={false} href={recordHref(museum, p.type, p.id, p.exhibition)}>{p.title}, {p.label}</Link>
  return (
    <section className="urgent stack" aria-labelledby="takeoff">
      <div className="line urgent-head">
        <Icon name="warn" />
        <h2 id="takeoff" className="grow">{stands ? 'Words that a maker took back are still on the site' : look && !items.length ? 'Look at the museum itself' : 'A maker took a story back'}</h2>
        {stands && publishes ? <button type="button" className="btn danger main" disabled={busy} onClick={() => void off()}>{busy ? 'One moment' : 'Take it off the site now'}</button> : null}
      </div>
      {look ? <p role="status"><b>{look}</b></p> : null}
      {stands && !publishes ? <p>Somebody with the right to publish has to take them off. Tell them.</p> : stands ? <p>The places below are emptied and published at once, and nothing else that waits. Where the museum cannot do without a text, the one from before the story comes back.</p> : null}
      <div role="alert" className="bad bold">{wrong ? <>{wrong.text}{wrong.more.length ? <ul>{wrong.more.map((x, i) => <li key={i}>{x}</li>)}</ul> : null}</> : null}</div>
      {items.map((x) => (
        <article key={x.story} className="stack tight">
          <h3>{x.title}</h3>
          <p className="s">{x.by ? `Taken back for the maker by ${x.by}` : 'The maker took it back'}, {when(x.at)}</p>
          {x.places.length ? <ul className="plain">{x.places.map((p) => <li key={`${p.type}/${p.exhibition}/${p.id}/${p.path}`}>{where(p)}{KIND[p.kind] ? <span className="s">, {KIND[p.kind]}</span> : null}</li>)}</ul> : null}
          {x.maybe.map((p) => (
            <div key={`${p.type}/${p.exhibition}/${p.id}/${p.path}`} className="line">
              <span className="grow wrap">{where(p)} has some of the same words. Are they from this story?</span>
              {may(me, museum, 'works') ? (
                <>
                  <button type="button" className="btn small" disabled={busy} onClick={() => void says(x.story, p, true)}>It is from this story</button>
                  <button type="button" className="btn small" disabled={busy} onClick={() => void says(x.story, p, false)}>It is not</button>
                </>
              ) : null}
            </div>
          ))}
          {x.drops.length ? <p className="s">Files made from it. Whoever has the address of one can open it until it is in the bin and deleted for good: {x.drops.map((d, i) => <span key={d.file}>{i ? ', ' : ''}<Link className="rowlink" prefetch={false} href={`${href(museum, 'files')}?id=${encodeURIComponent(d.file)}`}>{d.name}</Link></span>)}</p> : null}
        </article>
      ))}
    </section>
  )
}
