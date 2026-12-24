'use client'
/** A long list, page by page. A new question starts it again; what is shown stays until the new answer is there. */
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
}
type A<T> = { do: 'ask' } | { do: 'got'; key: string; page: Page<T>; more: boolean } | { do: 'failed'; error: ApiError; fresh: boolean }
function reduce<T>(s: S<T>, a: A<T>): S<T> {
  if (a.do === 'ask') return { ...s, busy: true, error: null }
  if (a.do === 'got') return { key: a.key, items: a.more ? [...(s.items ?? []), ...a.page.items] : a.page.items, next: a.page.next, total: a.page.total ?? (a.more ? s.total : undefined), error: null, busy: false }
  return { ...s, items: a.fresh ? undefined : s.items, error: a.error, busy: false }
}
const join = (key: string, more: string) => key + (key.includes('?') ? '&' : '?') + more

/** `turn` changes when something was saved: the pages already shown are read again. */
export function usePages<T>(key: string | null, turn: unknown = 0) {
  const [s, act] = useReducer(reduce<T>, { key: null, items: undefined, next: null, total: undefined, error: null, busy: false })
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
    if (key) run(key, key, false)
    return () => ctl.current?.abort()
  }, [key, run, again, turn])
  const { next, busy, error, key: shown } = s
  const more = useCallback(() => {
    if (key && next && !busy && !error && shown === key) run(join(key, 'cursor=' + encodeURIComponent(next)), key, true)
  }, [key, next, busy, error, shown, run])
  return { data: s.items, next, total: s.total, error, busy, more, again: bump }
}
