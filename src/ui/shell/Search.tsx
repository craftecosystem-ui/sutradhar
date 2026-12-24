'use client'
/**
 * One field over everything: what one can do, the places of this museum, and works, rooms, files, tasks and settings of
 * every museum from the server. Whatever nothing here can do, the agent can be asked for in the same words.
 */
import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import type { Hit } from '../../shared/types'
import { Dialog } from '../controls/Dialog'
import { path } from '../lib/api'
import { to } from '../lib/base'
import { best, step } from '../lib/find'
import { needs } from '../lib/fields'
import { hitHref } from '../lib/hits'
import { may, mayAnywhere, useMe } from '../lib/me'
import { kinds, STATE, useManifest, useMuseums } from '../lib/museum'
import { href } from '../lib/pages'
import { pagesOf, PLACES } from '../lib/places'
import { useGet, useLate } from '../lib/useGet'
import { setAgent } from './agent'
import { Icon, type IconName } from '../controls/icons'
import { setClose, setTheme } from './theme'

interface Row { key: string; group: string; title: string; line?: string; icon: IconName; /** Other words for it. */ also?: string; to?: string; do?: () => void; /** The field stays open for a second question. */ stays?: boolean }
const HIT: Partial<Record<Hit['kind'], IconName>> = { room: 'plan', file: 'file', task: 'check', setting: 'settings' }
export function Search({ museum, onClose, inside }: { museum: string | null; onClose: () => void; /** A museum is open, so the agent can stand beside it. */ inside: boolean }) {
  const id = useId()
  const me = useMe()
  const router = useRouter()
  const list = useRef<HTMLUListElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const [q, setQ] = useState('')
  const [on, setOn] = useState(0)
  const [words, setWords] = useState(false)
  const late = useLate(q.trim(), 200)
  const far = useGet<{ items: Hit[] }>(late ? path(['search'], { q: late }) : null)
  const museums = useMuseums().data?.items ?? []
  const name = (m: string) => museums.find((x) => x.id === m)?.name ?? m
  const manifest = useManifest(museum).data
  const has = (r: Parameters<typeof may>[2]) => !!museum && may(me, museum, r)
  const places: Row[] = museum ? PLACES.flatMap((p) => pagesOf(p, manifest, has).map((x) => ({ key: 'p:' + x.slug, group: 'Places', title: x.tab, line: x.tab === p.name ? undefined : p.name, icon: p.icon, to: href(museum, x.slug) }))) : []
  const acts: Row[] = museum && manifest ? [
    ...kinds(manifest).filter((t) => t.many && has(needs(manifest, t))).slice(0, 12).map((t) => ({ key: 'new:' + t.id, group: 'Do', title: 'New ' + t.name.toLowerCase(), also: 'add make', icon: 'plus' as const, to: `${href(museum, 'content')}?type=${encodeURIComponent(t.id)}&do=new` })),
    { key: 'publish', group: 'Do', title: 'Publish', also: 'open release go live', icon: 'publish', to: href(museum, 'publishing') },
    { key: 'words', group: 'Do', title: 'Change the languages of a work', also: 'translate translation', icon: 'languages', stays: true, do: () => setWords(true) },
    { key: 'checks', group: 'Do', title: 'Check the museum', also: 'test errors faults', icon: 'check', to: href(museum, 'checks') },
    { key: 'files', group: 'Do', title: 'Add files', also: 'upload picture model sound', icon: 'take', to: href(museum, 'files') },
    ...(has('works') ? [{ key: 'import', group: 'Do', title: 'Import a table', also: 'csv excel', icon: 'bring' as const, to: href(museum, 'content') + '?do=import' }] : []),
    { key: 'walk', group: 'Do', title: 'Walk through the museum', also: 'review point', icon: 'walk', to: href(museum, 'review') },
    ...(mayAnywhere(me, 'people') ? [{ key: 'people', group: 'Do', title: 'Add people', also: 'invite access role', icon: 'person' as const, to: href(museum, 'people') }] : []),
  ] : []
  const looks: Row[] = [
    { key: 'dark', group: 'Do', title: 'Dark screen', also: 'theme night', icon: 'moon', do: () => setTheme('dark') },
    { key: 'light', group: 'Do', title: 'Light screen', also: 'theme day', icon: 'sun', do: () => setTheme('light') },
    { key: 'auto', group: 'Do', title: 'Light or dark as the computer', also: 'theme', icon: 'screen', do: () => setTheme('auto') },
    { key: 'close', group: 'Do', title: 'Closer lines', also: 'density', icon: 'rows', do: () => setClose(true) },
    { key: 'wide', group: 'Do', title: 'Comfortable lines', also: 'density', icon: 'rows', do: () => setClose(false) },
    { key: 'me', group: 'Do', title: 'Your account', also: 'password sign in', icon: 'person', to: to('/account') },
  ]
  const others: Row[] = museums.filter((m) => m.id !== museum).map((m) => ({ key: 'm:' + m.id, group: 'Museums', title: m.name, line: [m.craft, STATE[m.state]].filter(Boolean).join(', '), icon: 'museum', to: href(m.id, 'today') }))
  const said = (r: Row) => `${r.title} ${r.also ?? ''}`
  const found: Row[] = (late ? (far.data?.items ?? []) : []).filter((h) => !words || (h.kind === 'record' && h.type)).map((h) => ({
    key: `${h.kind}/${h.museum}/${h.type}/${h.id}`, group: 'Found', title: h.title, line: [h.line, museums.length > 1 ? name(h.museum) : ''].filter(Boolean).join(', '), icon: HIT[h.kind] ?? 'museum',
    to: words ? `${href(h.museum, 'languages')}?type=${encodeURIComponent(h.type ?? '')}&id=${encodeURIComponent(h.id)}` : hitHref(h),
  }))
  const ask: Row[] = q.trim() && inside && !words ? [{ key: 'ask', group: 'Agent', title: `Ask the agent: “${q.trim()}”`, icon: 'agents', do: () => setAgent(true, q.trim()) }] : []
  const rows = words ? found : q.trim() ? [...best([...acts, ...looks], q, said, 4, 50), ...best(places, q, said, 4, 50), ...found, ...best(others, q, said, 4, 50), ...ask] : [...acts.slice(0, 7), ...places, ...others.slice(0, 8)]
  const now = rows[on] ? on : 0
  useEffect(() => {
    list.current?.querySelector(`[data-i="${now}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [now])
  const go = (r: Row) => {
    if (r.stays) {
      setQ('')
      setOn(0)
      r.do?.()
      field.current?.focus()
      return
    }
    onClose()
    if (r.to) router.push(r.to)
    else r.do?.()
  }
  const title = words ? 'Languages of which work?' : 'Search, or say what to do'
  return (
    <Dialog title={title} onClose={onClose}>
      <div className="search stack">
        <input
          ref={field}
          data-first
          className="in"
          type="text"
          role="combobox"
          aria-label={title}
          aria-expanded="true"
          aria-controls={id}
          aria-autocomplete="list"
          aria-activedescendant={rows[now] ? `${id}-${now}` : undefined}
          autoComplete="off"
          placeholder={words ? 'Its title' : 'A work, a room, a file, or what to do'}
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setOn(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              setOn(step(now, e.key, rows.length))
            } else if (e.key === 'Enter' && rows[now]) {
              e.preventDefault()
              go(rows[now])
            } else if (e.key === 'Backspace' && words && !q) setWords(false)
          }}
        />
        <ul id={id} ref={list} role="listbox" aria-label="Results">
          {rows.map((r, i) => (
            <li key={r.key} id={`${id}-${i}`} data-i={i} role="option" aria-selected={i === now} data-active={i === now} className={'menurow' + (i && rows[i - 1].group !== r.group ? ' next-group' : '')} onMouseMove={() => i !== now && setOn(i)} onClick={() => go(r)}>
              <Icon name={r.icon} />
              <span className="grow wrap">{r.title}{r.line ? <span className="s"> {r.line}</span> : null}</span>
              <span className="s">{r.group}</span>
            </li>
          ))}
        </ul>
        <div role="status" className="s">
          {far.error ? far.error.message : late && far.busy ? 'Searching' : (late || words) && !rows.length ? (late ? 'Nothing found.' : 'Type its title.') : 'Arrow keys choose, Enter opens.'}
        </div>
      </div>
    </Dialog>
  )
}
