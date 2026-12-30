'use client'
/** The values of the ledger where they belong: in the panel of a room. Only what the museum really reads by room; without any there is nothing to show. */
import Link from 'next/link'
import type { Reach } from '../../../shared/control'
import type { Controls } from '../../../shared/types'
import { Icon } from '../../controls/icons'
import { Tip } from '../../controls/Tip'
import { path } from '../../lib/api'
import { holds, named, sayValue } from '../../lib/lines'
import { useDrafts, useOutbox } from '../../lib/me'
import { href } from '../../lib/pages'
import { useGet } from '../../lib/useGet'

const MOST = 8
export function ValuesHere({ museum, scope, reach, title }: { museum: string; scope: string; reach: Reach; title: string }) {
  const got = useGet<Controls>(path(['museums', museum, 'controls'], { at: scope, reach, offered: '1' })), lines = got.data?.items ?? []
  const drafts = useDrafts(museum).data?.items
  const { state } = useOutbox(museum)
  // the room it will take is kept until the answer is there, so that what stands below does not jump away under the hand
  if (!got.data && !got.error)
    return (
      <section className="stack tight" aria-label={title} aria-busy>
        <h4>{title}</h4>
        <div aria-hidden style={{ visibility: 'hidden' }}>{Array.from({ length: MOST }, (_, n) => <div key={n} className="foundrow"><Icon name="next" size={18} /></div>)}</div>
        <div aria-hidden style={{ visibility: 'hidden' }}><span className="btn small">All</span></div>
      </section>
    )
  if (!lines.length) return null
  const all = `${href(museum, 'everything')}?for=${encodeURIComponent(scope)}`
  // what was set for this place stands first
  const list = lines.map((l) => ({ l, h: holds(l, state.edits, drafts) })).sort((a, b) => Number(b.h.own) - Number(a.h.own)).slice(0, MOST)
  return (
    <section className="stack tight" aria-label={title}>
      <h4>{title}</h4>
      <div>
        {list.map(({ l, h }) => (
          <Tip key={l.id} text={named(l)[0]}><Link className="foundrow" prefetch={false} href={`${all}&id=${encodeURIComponent(l.id)}`}>
            <span className="grow cut">{named(l)[0]}</span>
            <span className={h.own ? 'num bold' : 'num s'}>{sayValue(l, h.value)}</span>
            <Icon name="next" size={18} />
          </Link></Tip>
        ))}
      </div>
      {lines.length > MOST ? <div><Link className="btn small" href={all}>All {lines.length} values of this room</Link></div> : null}
    </section>
  )
}
