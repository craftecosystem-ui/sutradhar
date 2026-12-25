'use client'
/** What the museum's check says of a publication: the language or field, the words, and the way there. What concerns other records is one last line. */
import Link from 'next/link'
import type { Manifest } from '../../shared/manifest'
import type { Change, Problem } from '../../shared/types'
import { Icon } from '../controls/icons'
import { recordHref } from '../lib/museum'
import { href } from '../lib/pages'
import { fieldOf } from '../screens/Publishing'

export function Said({ museum, m, near, far, changes }: { museum: string; m: Manifest | undefined; near: readonly Problem[]; far: number; changes: readonly Change[] }) {
  if (!near.length && !far) return null
  return (
    <ul className="tray-checks" aria-label="What the check found">
      {near.slice(0, 30).map((p, i) => {
        const lang = m?.languages.find((l) => p.message.startsWith(l.name + ':'))
        const c = changes.find((x) => x.item === p.on && (!p.type || x.type === p.type))
        const name = lang?.name ?? (p.field && p.type ? fieldOf(m, p.type, p.field)?.label : undefined) ?? c?.title ?? 'The museum'
        const to = p.type && lang ? `${href(museum, 'languages')}?${new URLSearchParams({ type: p.type, id: p.on, lang: lang.id, ...(c?.exhibition ? { exhibition: c.exhibition } : {}) })}` : p.type ? recordHref(museum, p.type, p.on, c?.exhibition, p.field) : href(museum, 'plan')
        return (
          <li key={i} className={p.level === 'block' ? 'stops' : ''}>
            <Icon name={p.level === 'block' ? 'warn' : lang ? 'languages' : 'info'} size={18} />
            <span className="grow wrap"><b>{name}</b> <span>{lang ? p.message.slice(lang.name.length + 1).trim() : p.message}</span></span>
            <Link className="btn small" prefetch={false} href={to} aria-label={`Go to it: ${name}, ${p.message}`}>Go to it</Link>
          </li>
        )
      })}
      {near.length > 30 ? <li><Icon name="info" size={18} /><span className="grow">And {near.length - 30} more of this publication</span></li> : null}
      {far ? (
        <li>
          <Icon name="museum" size={18} />
          <span className="grow">Other things in this museum <span className="s num">{far.toLocaleString('en-IN')}</span></span>
          <Link className="btn small" href={href(museum, 'checks') + '?do=run'} aria-label="See them: other things in this museum">See them</Link>
        </li>
      ) : null}
    </ul>
  )
}
