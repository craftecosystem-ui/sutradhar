'use client'
/**
 * A long list, page by page. A new question starts it again; what is shown stays until the new answer is there. A list
 * that was open before stands there at once, as long as it was, and is read again behind it: Back finds the same place.
 */
import { useCallback, useEffect, useReducer, useRef } from 'react'
import type { Page } from '../../shared/types'
import { api, ApiError, words } from './api'

interface S<T> {
  key: string | null
  items: T[] | undefined
  next: string | null
  total: number | undefined
  error: ApiError | null
  busy: boolean
  /** Who can be chosen, where the list says so. */
  people?: string[]
}
type A<T> = { do: 'ask' } | { do: 'got'; key: string; page: Page<T> & { people?: string[] }; more: boolean } | { do: 'failed'; error: ApiError; fresh: boolean }
function reduce<T>(s: S<T>, a: A<T>): S<T> {
  if (a.do === 'ask') return { ...s, busy: true, error: null }
  if (a.do === 'got') return { key: a.key, items: a.more ? [...(s.items ?? []), ...a.page.items] : a.page.items, next: a.page.next, total: a.page.total ?? (a.more ? s.total : undefined), people: a.page.people ?? s.people, error: null, busy: false }
  return { ...s, items: a.fresh ? undefined : s.items, error: a.error, busy: false }
}
/** The lists shown last. Signing out loads the page anew, so nothing of a person stays here. */
const held = new Map<string, Page<unknown>>()
const HELD = 12, MOST = 500
const whole = (key: string, n: number) => {
  const [at, q = ''] = key.split('?'), p = new URLSearchParams(q)
  if (n <= (Number(p.get('limit')) || 100)) return key
  p.set('limit', String(Math.min(MOST, n)))
  return at + '?' + p.toString()
}
const join = (key: string, more: string) => key + (key.includes('?') ? '&' : '?') + more

/** `turn` changes when something was saved: the pages already shown are read again. */
export function usePages<T>(key: string | null, turn: unknown = 0) {
  const [s, act] = useReducer(reduce<T>, key, (k): S<T> => {
    const p = k ? (held.get(k) as Page<T> | undefined) : undefined
    return { key: p ? k : null, items: p?.items, next: p?.next ?? null, total: p?.total, error: null, busy: false }
  })
  const ctl = useRef<AbortController | null>(null)
  const [again, bump] = useReducer((n: number) => n + 1, 0)
  const run = useCallback((at: string, base: string, more: boolean) => {
    ctl.current?.abort()
    const c = (ctl.current = new AbortController())
    act({ do: 'ask' })
    api<Page<T>>(at, { signal: c.signal }).then(
      (page) => !c.signal.aborted && act({ do: 'got', key: base, page, more }),
      (e: unknown) => !c.signal.aborted && act({ do: 'failed', error: e instanceof ApiError ? e : new ApiError(500, 'unknown', words(e)), fresh: !more }),
    )
  }, [])
  useEffect(() => {
    if (!key) return
    const p = held.get(key) as Page<T> | undefined
    if (p) act({ do: 'got', key, page: p, more: false })
    run(whole(key, p?.items.length ?? 0), key, false)
    return () => ctl.current?.abort()
  }, [key, run, again, turn])
  const { next, busy, error, key: shown, items, total } = s
  useEffect(() => {
    if (!shown || !items) return
    held.delete(shown)
    held.set(shown, { items, next, total })
    for (const k of held.keys()) if (held.size > HELD) held.delete(k)
  }, [shown, items, next, total])
  const more = useCallback(() => {
    if (key && next && !busy && !error && shown === key) run(join(key, 'cursor=' + encodeURIComponent(next)), key, true)
  }, [key, next, busy, error, shown, run])
  return { data: s.items, next, total: s.total, people: s.people, error, busy, more, again: bump }
}
