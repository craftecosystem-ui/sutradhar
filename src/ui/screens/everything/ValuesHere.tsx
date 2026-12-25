'use client'
/** The values of the ledger where they belong: in the panel of a room. Only what the museum really reads by room; without any there is nothing to show. */
import Link from 'next/link'
import type { Reach } from '../../../shared/control'
import type { Controls } from '../../../shared/types'
import { Icon } from '../../controls/icons'
import { path } from '../../lib/api'
import { holds, named, sayValue } from '../../lib/lines'
import { useDrafts, useOutbox } from '../../lib/me'
import { href } from '../../lib/pages'
import { useGet } from '../../lib/useGet'

const MOST = 8
export function ValuesHere({ museum, scope, reach, title }: { museum: string; scope: string; reach: Reach; title: string }) {
  const lines = useGet<Controls>(path(['museums', museum, 'controls'], { at: scope, reach, offered: '1' })).data?.items ?? []
  const drafts = useDrafts(museum).data?.items
  const { state } = useOutbox(museum)
  if (!lines.length) return null
  const all = `${href(museum, 'everything')}?for=${encodeURIComponent(scope)}`
  // what was set for this place stands first
  const list = lines.map((l) => ({ l, h: holds(l, state.edits, drafts) })).sort((a, b) => Number(b.h.own) - Number(a.h.own)).slice(0, MOST)
  return (
    <section className="stack tight" aria-label={title}>
      <h4>{title}</h4>
      <div>
        {list.map(({ l, h }) => (
          <Link key={l.id} className="foundrow" prefetch={false} href={`${all}&id=${encodeURIComponent(l.id)}`}>
            <span className="grow wrap">{named(l)[0]}</span>
            <span className={h.own ? 'num bold' : 'num s'}>{sayValue(l, h.value)}</span>
            <Icon name="next" size={18} />
          </Link>
        ))}
      </div>
      {lines.length > MOST ? <div><Link className="btn small" href={all}>All {lines.length} values of this room</Link></div> : null}
    </section>
  )
}
