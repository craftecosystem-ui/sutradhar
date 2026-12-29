'use client'
/** A maker took a story back, and its words are still on the site. This stands first and cannot be put aside: one press takes them off. */
import Link from 'next/link'
import { useState } from 'react'
import type { MuseumCard, Problem, StoriesOff, StoriesOffDone, StoryLook, StoryPlace, StoryPlaceBody } from '../../../shared/types'
import { Dialog } from '../../controls/Dialog'
import { Icon } from '../../controls/icons'
import { useToast } from '../../controls/Toast'
import { api, ApiError, path, words } from '../../lib/api'
import { may, useMe } from '../../lib/me'
import { recordHref } from '../../lib/museum'
import { href } from '../../lib/pages'
import { safeUrl } from '../../lib/safeUrl'
import { outcome, settled } from '../../lib/slow'
import { refresh, useGet } from '../../lib/useGet'
import { when } from '../../lib/when'

const KIND: Record<string, string> = { translation: 'a translation', voice: 'a sound', summary: 'a summary', picture: 'a picture', copy: 'a copy' }
/** Takes off the site what makers have taken back, and nothing else. `look`: a person has to look there; `bad`: it did not go out. */
export async function takeOffNow(museum: string): Promise<{ look: string | null; bad: string; said: string }> {
  const done = await api<StoriesOffDone>(path(['museums', museum, 'stories', 'off']), { method: 'POST' }), ends = []
  for (const b of done.batches) ends.push(await settled(museum, b))
  const bad = ends.map(outcome).filter((o) => o.bad).map((o) => o.text).join(' ')
  // a museum that takes nothing from here yet: nobody is told that it is done
  return { look: done.look, bad, said: bad || done.look ? '' : ends.some((b) => b.checking) ? 'It is on its way. The museum’s own check still goes on; the words leave the site by themselves after it.' : ends.length ? 'The words are off the site.' : 'Nothing of them was on the site any more.' }
}
type Item = StoriesOff['items'][number]
export function TakeOff({ museum }: { museum: string }) {
  const at = path(['museums', museum, 'stories', 'off'])
  const me = useMe(), toast = useToast()
  const items = useGet<StoriesOff>(may(me, museum, 'publish') || may(me, museum, 'works') ? at : null).data?.items ?? []
  const card = useGet<MuseumCard>(path(['museums', museum])).data
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState<{ text: string; more: string[] } | null>(null)
  const [look, setLook] = useState('')
  const [sure, setSure] = useState<Item | null>(null)
  const [looking, setLooking] = useState('')
  if (!items.length && !look) return null
  const stands = items.some((x) => x.places.length), publishes = may(me, museum, 'publish'), waits = items.some((x) => x.confirm && !x.places.length)
  const again = () => { refresh(path(['museums', museum])); refresh('/museums') }
  const off = async () => {
    setBusy(true)
    setWrong(null)
    setLook('')
    try {
      const done = await takeOffNow(museum)
      if (done.look) setLook(done.look)
      if (done.bad) setWrong({ text: done.bad, more: [] })
      else if (done.said) toast(done.said)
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
  /** Sutradhar looks at the site as a visitor does; it closes nothing. */
  const looks = async (x: Item) => {
    setBusy(true)
    setLooking(x.story)
    setWrong(null)
    try {
      await api<StoryLook>(path(['museums', museum, 'stories', x.story, 'look']), { method: 'POST' })
    } catch (e) {
      setWrong({ text: words(e), more: [] })
    }
    setBusy(false)
    setLooking('')
    refresh(at)
  }
  const gone = async (x: Item) => {
    setBusy(true)
    setWrong(null)
    try {
      await api(path(['museums', museum, 'stories', x.story, 'confirm']), { method: 'POST' })
      setLook('')
      toast('Written down: you looked, and the words are gone.')
    } catch (e) {
      setWrong({ text: words(e), more: [] })
    }
    setSure(null)
    setBusy(false)
    refresh(at)
    again()
  }
  const site = safeUrl(card?.address, 'link')
  const where = (p: StoryPlace) => <Link className="rowlink" prefetch={false} href={recordHref(museum, p.type, p.id, p.exhibition)}>{p.title}, {p.label}</Link>
  return (
    <section className="urgent stack" aria-labelledby="takeoff">
      <div className="line urgent-head">
        <Icon name="warn" />
        <h2 id="takeoff" className="grow">{stands ? 'Words that a maker took back are still on the site' : waits || (look && !items.length) ? 'Look whether the words of a maker are gone' : 'A maker took a story back'}</h2>
        {stands && publishes ? <button type="button" className="btn danger main" disabled={busy} onClick={() => void off()}>{busy ? 'One moment' : 'Take it off the site now'}</button> : null}
      </div>
      {look && !waits ? <p role="status"><b>{look}</b></p> : null}
      {stands && !publishes ? <p>Somebody with the right to publish has to take them off. Tell them.</p> : stands ? <p>The places below are emptied and published at once, and nothing else that waits. Where the museum cannot do without a text, the one from before the story comes back.</p> : null}
      {waits ? <p>Sutradhar has taken the words off, but it cannot see for certain what visitors of this museum read. Open the museum and look where they stood. {publishes ? 'Each story stays here until you say that its words are gone.' : 'Somebody with the right to publish has to say that they are gone. Tell them.'}</p> : null}
      <div role="alert" className="bad bold">{wrong ? <>{wrong.text}{wrong.more.length ? <ul>{wrong.more.map((x, i) => <li key={i}>{x}</li>)}</ul> : null}</> : null}</div>
      {items.map((x) => (
        <article key={x.story} className="stack tight">
          <h3>{x.title}</h3>
          <p className="s">{x.by ? `Taken back for the maker by ${x.by}` : 'The maker took it back'}, {when(x.at)}</p>
          {x.places.length ? <ul className="plain">{x.places.map((p) => <li key={`${p.type}/${p.exhibition}/${p.id}/${p.path}`}>{where(p)}{KIND[p.kind] ? <span className="s">, {KIND[p.kind]}</span> : null}</li>)}</ul> : null}
          {x.confirm && !x.places.length ? (
            <>
              {x.stood.length ? <><p>They stood here:</p><ul className="plain">{x.stood.map((p) => <li key={`${p.type}/${p.exhibition}/${p.id}/${p.path}`}>{where(p)}</li>)}</ul></> : null}
              <Looked look={x.look} />
              <div className="line">
                {site ? <a className="btn main" href={site} target="_blank" rel="noreferrer">Open the museum<Icon name="out" size={18} /></a> : null}
                {publishes ? <button type="button" className="btn" disabled={busy} onClick={() => void looks(x)}>{looking === x.story ? 'Looking' : 'Let Sutradhar look now'}</button> : null}
                {publishes ? <button type="button" className="btn" disabled={busy} onClick={() => (x.look?.state === 'gone' ? void gone(x) : setSure(x))}>I have looked, the words are gone</button> : null}
              </div>
            </>
          ) : null}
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
      {sure ? (
        <Dialog title="Are the words really gone?" fixed={busy} onClose={() => setSure(null)} foot={<button type="button" className="btn danger main" disabled={busy} onClick={() => void gone(sure)}>{busy ? 'One moment' : 'They are gone'}</button>}>
          <p>{sure.look?.state === 'found' ? `Sutradhar still found them ${when(sure.look.at)}. What the site gives out can be a minute old: let Sutradhar look again, or look at the place yourself.` : sure.look ? 'Sutradhar could not read all of the site, so only your own look counts.' : 'Sutradhar has not looked at the site itself, so only your own look counts.'}</p>
          <p>This closes the task and cannot be undone. The history keeps your name{sure.look ? ' and what Sutradhar had found' : ''}.</p>
        </Dialog>
      ) : null}
    </section>
  )
}
/** What Sutradhar found on the site itself. "Gone" only when it could read all of it. */
function Looked({ look }: { look: StoryLook | null }) {
  if (!look) return <p className="s" role="status">Sutradhar has not looked at the site itself yet.</p>
  if (look.state === 'gone') return <p role="status">Sutradhar did not find them on the site any more, {when(look.at)}.</p>
  return (
    <div role="status">
      <p>{look.state === 'found' ? `Sutradhar still found them on the site, ${when(look.at)}. What the site gives out can be a minute old.` : `${look.said ?? 'Sutradhar could not read all of the site. Please look yourself.'} (${when(look.at)})`}</p>
      {look.found.length ? <details><summary>Where exactly, for a technician</summary><ul>{look.found.map((f) => { const to = safeUrl(f.url, 'link'); return <li key={f.url + f.path} className="s">{to ? <a href={to} target="_blank" rel="noreferrer">{f.url}</a> : f.url}, {f.path}</li> })}</ul></details> : null}
    </div>
  )
}
