'use client'
/** One box over everything: the pages of this museum at once, and works, rooms, files, tasks and settings of every museum from the server. */
import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import type { Hit } from '../../shared/types'
import { Dialog } from '../controls/Dialog'
import { path } from '../lib/api'
import { best, step } from '../lib/find'
import { may, useMe } from '../lib/me'
import { recordHref, useMuseums } from '../lib/museum'
import { href, SCREENS } from '../lib/pages'
import { useGet, useLate } from '../lib/useGet'

interface Row {
  key: string
  group: string
  title: string
  line: string
  to: string
}
export function hitHref(h: Hit): string {
  const q = '?id=' + encodeURIComponent(h.id)
  switch (h.kind) {
    case 'museum':
      return href(h.id, 'content')
    case 'record':
      return recordHref(h.museum, h.type ?? '', h.id)
    case 'room':
      return href(h.museum, 'plan') + q
    case 'file':
      return href(h.museum, 'files') + q
    case 'task':
      return href(h.museum, 'tasks') + q
    case 'point':
      return href(h.museum, 'review') + q
    case 'setting':
      return href(h.museum, 'settings') + q
  }
}
export function Search({ museum, onClose }: { museum: string | null; onClose: () => void }) {
  const id = useId()
  const me = useMe()
  const router = useRouter()
  const list = useRef<HTMLUListElement>(null)
  const [q, setQ] = useState('')
  const [on, setOn] = useState(0)
  const late = useLate(q.trim(), 200)
  const far = useGet<{ items: Hit[] }>(late ? path(['search'], { q: late }) : null)
  const museums = useMuseums().data?.items ?? []
  const name = (m: string) => museums.find((x) => x.id === m)?.name ?? m
  const pages = museum ? SCREENS.filter((s) => !s.right || may(me, museum, s.right)) : []
  const rows: Row[] = [
    ...(late ? (far.data?.items ?? []) : []).map((h) => ({ key: `${h.kind}/${h.museum}/${h.type}/${h.id}`, group: 'Found', title: h.title, line: [h.line, name(h.museum)].filter(Boolean).join(', '), to: hitHref(h) })),
    ...best(pages, q, (s) => s.name, q ? 5 : 20).map((s) => ({ key: s.slug, group: 'Pages', title: s.name, line: name(museum as string), to: href(museum as string, s.slug) })),
  ]
  const now = rows[on] ? on : 0
  useEffect(() => {
    list.current?.querySelector(`[data-i="${now}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [now])
  const go = (r: Row) => {
    onClose()
    router.push(r.to)
  }
  return (
    <Dialog title="Search every museum" onClose={onClose}>
      <div className="search stack">
        <input
          data-first
          className="in"
          type="text"
          role="combobox"
          aria-label="Search every museum"
          aria-expanded="true"
          aria-controls={id}
          aria-autocomplete="list"
          aria-activedescendant={rows[now] ? `${id}-${now}` : undefined}
          autoComplete="off"
          placeholder="A work, a room, a file, a setting"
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
            }
          }}
        />
        <ul id={id} ref={list} role="listbox" aria-label="Results">
          {rows.map((r, i) => (
            <li key={r.key} id={`${id}-${i}`} data-i={i} role="option" aria-selected={i === now} data-active={i === now} className="menurow" onMouseMove={() => i !== now && setOn(i)} onClick={() => go(r)}>
              <span className="grow wrap">
                {r.title}
                <br />
                <span className="s">
                  {r.group === 'Pages' ? 'Page, ' : ''}
                  {r.line}
                </span>
              </span>
            </li>
          ))}
        </ul>
        <div role="status" className="mute small">
          {far.error ? far.error.message : late && far.busy ? 'Searching' : late && !rows.length ? 'Nothing found.' : 'Arrow keys choose, Enter opens.'}
        </div>
      </div>
    </Dialog>
  )
}
