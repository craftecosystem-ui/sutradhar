'use client'
/** A person's own keys of companies, on their account: nobody else sees them or uses them, and what they start is paid with them first. */
import { useEffect, useRef, useState } from 'react'
import type { MyServices } from '../../../shared/types'
import { Icon } from '../../controls/icons'
import { Loaded } from '../../controls/State'
import { useToast } from '../../controls/Toast'
import { api, path } from '../../lib/api'
import { asKnown, forWhat, hasMoney, MINE } from '../../lib/services'
import { know, refresh, useGet } from '../../lib/useGet'
import { dayOf } from '../../lib/when'
import { KeyCards, Limit, NoSeal, Spent } from './Keys'

export function OwnKeys() {
  const toast = useToast()
  const got = useGet<MyServices>(MINE)
  const [limit, setLimit] = useState(false)
  // a link from a museum leads here; what stands above is read only after the page is there
  const top = useRef<HTMLElement>(null), there = !!got.data || !!got.error
  useEffect(() => { if (there && window.location.hash === '#own-keys') top.current?.scrollIntoView() }, [there])
  /** Every answer is the whole again. What the museums said about who pays is old then, and is read anew. */
  const put = async (method: 'PUT' | 'DELETE', to: string, body?: unknown) => {
    know(MINE, await api<MyServices>(path(['me', 'services', to]), { method, ...(body === undefined ? {} : { body }) }))
    refresh('/museums/')
  }
  return (
    <section ref={top} id="own-keys" aria-labelledby="own-keys-name" className="stack services">
      <h2 id="own-keys-name">Your own keys</h2>
      <p>With a key of your own, a company’s service works for you in every museum you work in. Only you see these keys, and only you use them; you pay the company yourself.</p>
      <p>For work you start, yours goes first, then the museum’s, then the one for all museums. If yours is refused or used up, or your limit is reached, the work stops, and nothing is charged to the museum instead.</p>
      <Loaded got={got} what="Reading your keys">
        {(s) => (
          <>
            {!s.ready ? <NoSeal /> : null}
            {hasMoney(s) ? <Spent mine money={s.money} onChange={() => setLimit(true)} /> : null}
            <KeyCards
              items={asKnown(s.items)} can={s.ready}
              now={(x) => (x.key ? `Your key ends in ${x.key.last4}, since ${dayOf(x.key.at)}.` : 'No key of yours yet.')}
              more={(x) => (
                <>
                  <p>{forWhat(x.uses)}</p>
                  {x.not ? <p className="s">{x.not}</p> : null}
                  <div><a className="btn small" href={x.from} target="_blank" rel="noreferrer">Get a key at {x.name}<Icon name="out" size={18} /></a></div>
                </>
              )}
              gone={() => 'What you start is then paid with the museum’s key or the one for all museums, if there is one and you may use it.'}
              onKey={async (x, key) => { await put('PUT', x.id, { key }); if (s.money.limit === null) setLimit(true) }}
              onAway={async (x) => { await put('DELETE', x.id) }}
            />
            {limit ? (
              <Limit now={s.money.limit} onClose={() => setLimit(false)} onSave={async (n) => { await put('PUT', 'money', { limit: n }); toast('Saved.') }}>
                <p>One limit for all your keys together, in every museum.{s.money.limit === null ? ' Until it is set, nothing is done with them.' : ''}</p>
              </Limit>
            ) : null}
          </>
        )}
      </Loaded>
    </section>
  )
}
