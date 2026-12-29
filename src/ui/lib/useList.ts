'use client'
/**
 * How a list is sorted and narrowed. It stands in the address, so that a link shows the same to somebody else, and is kept
 * with the person (`prefs.lists`), so that the list opens as they left it. An address that says something goes first.
 * The words that were typed stand in the address alone: nobody wants to find last week's search again.
 */
import { useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Me } from '../../shared/types'
import { api } from './api'
import { useMe } from './me'
import { know } from './useGet'

export type Said = Record<string, string>
/** What of an address or of a kept line belongs to this list; null: nothing. */
export function saidIn(q: URLSearchParams, keys: readonly string[], before = ''): Said | null {
  const all = keys.flatMap((k) => { const v = q.get(before + k); return v ? [[k, v] as const] : [] })
  return all.length ? Object.fromEntries(all) : null
}
/** The line that is kept, without the words typed; '' when all is as usual. */
export const lineOf = (said: Said) => new URLSearchParams(Object.entries(said).filter(([k, v]) => v && k !== 'q').sort(([a], [b]) => (a < b ? -1 : 1))).toString()
/** The address with this list's part of it renewed and all else left as it was. */
export function renewed(search: string, keys: readonly string[], said: Said, before = ''): string {
  const n = new URLSearchParams(search)
  for (const k of keys) if (said[k]) n.set(before + k, said[k])
    else n.delete(before + k)
  return n.toString()
}

export interface List {
  said: Said
  /** What is typed at this moment; `said.q` follows when typing stops. */
  text: string
  type: (v: string) => void
  put: (p: Said) => void
  /** Something is not as usual. */
  other: boolean
  usual: () => void
}
/** `name`: under which it is kept. `filters`: the names in the address beside sort, down and q; a list of literals. `at`: where the address
 * names it, for one of several lists on a page: "past" gives `past.sort`. null: not in the address, for a list in a dialog.
 * A list of one museum has the museum in its name, and the screen a key: what narrows it is not there in another one. */
export function useList(name: string, filters: string, at: string | null = ''): List {
  const me = useMe(), url = useSearchParams(), before = at ? at + '.' : '', here = at === null
  const keys = useMemo(() => ['sort', 'down', 'q', ...filters.split(' ').filter(Boolean)], [filters])
  const [kept, setKept] = useState(me.prefs.lists?.[name] ?? '')
  const [own, setOwn] = useState<Said | null>(null)
  const said = useMemo(() => own ?? (here ? null : saidIn(new URLSearchParams(url), keys, before)) ?? saidIn(new URLSearchParams(kept), keys) ?? {}, [own, here, url, kept, keys, before])
  const [text, setText] = useState(said.q ?? '')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined), turn = useRef(0), now = useRef(said)
  useEffect(() => { now.current = said }, [said])
  useEffect(() => () => clearTimeout(timer.current), [])
  const write = useCallback((next: Said) => {
    now.current = next
    if (here) return setOwn(next)
    const s = renewed(window.location.search, keys, next, before)
    if (s !== window.location.search.slice(1)) window.history.replaceState(null, '', window.location.pathname + (s ? '?' + s : ''))
  }, [keys, here, before])
  // opened as it was left: the address says so too, or a copied link would show another order
  useEffect(() => { if (!here && !saidIn(new URLSearchParams(window.location.search), keys, before) && Object.keys(now.current).length) write(now.current) }, [keys, write, here, before])
  const put = useCallback((p: Said) => {
    const next = Object.fromEntries(Object.entries({ ...now.current, ...p }).filter(([, v]) => v)), line = lineOf(next), mine = ++turn.current
    write(next)
    if (line === kept) return
    setKept(line)
    // where it cannot be kept, it holds for this visit
    void api<Me>('/me', { method: 'PATCH', body: { prefs: { lists: { [name]: line } } } }).then((x) => { if (mine === turn.current) know('/me', x) }, () => {})
  }, [kept, name, write])
  const type = (v: string) => {
    setText(v)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => put({ q: v.trim() }), 250)
  }
  const usual = () => {
    clearTimeout(timer.current)
    setText('')
    put(Object.fromEntries(keys.map((k) => [k, ''])))
  }
  return { said, text, type, put, other: Object.keys(said).length > 0, usual }
}
