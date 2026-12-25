'use client'
/** Do the links in the texts still lead somewhere? The server looks, one question a second to a host; this page says what it found. */
import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { LinkCheck, LinkFound } from '../../shared/types'
import { Icon } from '../controls/icons'
import { Refused, Wait } from '../controls/State'
import { api, path, words } from '../lib/api'
import { mayWork, useMe } from '../lib/me'
import { recordHref } from '../lib/museum'
import { safeUrl } from '../lib/safeUrl'
import { know, useGet } from '../lib/useGet'
import { count, when } from '../lib/when'

const FOUND: Record<Exclude<LinkFound, 'ok'>, string> = { dead: 'The page is gone', moved: 'Moved for good', trouble: 'The other side is in trouble', none: 'No answer this time', refused: 'Does not answer to a program: look yourself', skipped: 'Not looked at' }
export function LinksPart({ museum }: { museum: string }) {
  const key = path(['museums', museum, 'links']), got = useGet<{ check: LinkCheck | null }>(key), c = got.data?.check ?? null, again = got.again
  const works = mayWork(useMe(), museum)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const goes = c?.state === 'waiting' || c?.state === 'running'
  useEffect(() => {
    if (!goes) return
    const t = setInterval(() => document.visibilityState === 'visible' && again(), 4000)
    return () => clearInterval(t)
  }, [goes, again])
  const send = async (method: 'POST' | 'PATCH') => {
    setBusy(true)
    setWrong('')
    try {
      know(key, await api<{ check: LinkCheck | null }>(key, { method, body: method === 'PATCH' ? { state: 'stopped' } : {} }))
    } catch (e) {
      setWrong(words(e))
      again()
    }
    setBusy(false)
  }
  const kinds = (Object.keys(FOUND) as (keyof typeof FOUND)[]).filter((k) => c?.counts[k])
  return (
    <section className="stack" style={{ maxWidth: 900, marginTop: 32 }} aria-labelledby="links">
      <div className="line">
        <h2 id="links" className="grow">Links</h2>
        {!works || !got.data ? null : goes ? <button type="button" className="btn" disabled={busy} onClick={() => void send('PATCH')}>Stop looking</button> : <button type="button" className="btn" disabled={busy} onClick={() => void send('POST')}><Icon name="search" size={18} />{c ? 'Look at the links again' : 'Look at the links'}</button>}
      </div>
      {got.error && !got.data ? <Refused error={got.error} again={again} /> : !got.data ? <Wait what="Reading the last look at the links" /> : !c ? (
        <p>Whether the addresses in the texts still lead somewhere. It asks the other sites slowly, so it may take some minutes; you need not wait here.</p>
      ) : (
        <>
          <p role="status">
            {goes ? `${c.looked.toLocaleString('en-IN')} of ${count(c.total, 'link')} looked at. You need not wait here.` : `${c.state === 'stopped' ? 'Stopped' : 'Looked at'} ${when(c.endedAt ?? c.at)}, by ${c.by}. ${!c.total ? 'No text has a link.' : `${c.counts.ok.toLocaleString('en-IN')} of ${count(c.total, 'link')} ${c.counts.ok === 1 ? 'leads' : 'lead'} somewhere.`}`}
            {c.leftOut ? ` ${count(c.leftOut, 'link')} more ${c.leftOut === 1 ? 'was' : 'were'} left out.` : ''}
          </p>
          {kinds.length ? (
            <div className="rows">
              {kinds.map((k) => {
                const list = c.items.filter((x) => x.found === k)
                return (
                  <details key={k} className="fold" open={k === 'dead' || undefined}>
                    <summary>
                      <Icon name={k === 'dead' ? 'warn' : 'info'} size={18} />
                      <b className="grow wrap">{FOUND[k]}</b>
                      <span className="num s">{c.counts[k].toLocaleString('en-IN')}</span>
                      <Icon name="down" size={18} />
                    </summary>
                    <ul className="plain linklist">
                      {list.map((x) => {
                        const to = safeUrl(x.url, 'link'), moved = x.to ? safeUrl(x.to, 'link') : undefined
                        return (
                          <li key={x.url}>
                            {to ? <a className="outside wrap" href={to} target="_blank" rel="noreferrer">{x.url}<Icon name="out" size={14} /></a> : <b className="wrap">{x.url}</b>}
                            {x.said ? <p className="s wrap">{x.said}</p> : null}
                            {x.to ? <p className="s wrap">Now at {moved ? <a className="outside wrap" href={moved} target="_blank" rel="noreferrer">{x.to}<Icon name="out" size={14} /></a> : x.to}</p> : null}
                            {x.places.map((p) => (
                              <div key={`${p.type}/${p.exhibition ?? ''}/${p.id}/${p.path}`} className="line">
                                <span className="grow wrap">{p.title}{p.draft ? <span className="s">, only in a draft</span> : null}</span>
                                <Link className="btn small" prefetch={false} aria-label={`Open ${p.title}`} href={recordHref(museum, p.type, p.id, p.exhibition)}>Open</Link>
                              </div>
                            ))}
                          </li>
                        )
                      })}
                    </ul>
                  </details>
                )
              })}
            </div>
          ) : null}
        </>
      )}
      <div role="alert" className="bad bold">{wrong}</div>
    </section>
  )
}
