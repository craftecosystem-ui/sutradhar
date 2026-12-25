'use client'
/**
 * Reads from the API. What was read before is shown at once and asked for again behind it; a screen says "loading" only
 * the first time. After a change, `refresh('/museums/stone/')` asks again for everything on show that begins so.
 */
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { api, ApiError } from './api'

interface Entry {
  data: unknown
  error: ApiError | null
  busy: boolean
  at: number
  ctl: AbortController | null
}
const EMPTY: Entry = { data: undefined, error: null, busy: false, at: 0, ctl: null }
const store = new Map<string, Entry>()
const seen = new Map<string, Set<() => void>>()
const MOST = 200

function put(key: string, e: Partial<Entry>) {
  store.set(key, { ...(store.get(key) ?? EMPTY), ...e })
  seen.get(key)?.forEach((f) => f())
  if (store.size > MOST) for (const k of store.keys()) if (store.size > MOST && !seen.get(k)?.size) store.delete(k)
}

function ask(key: string) {
  store.get(key)?.ctl?.abort()
  const ctl = new AbortController()
  put(key, { busy: true, ctl })
  api<unknown>(key, { signal: ctl.signal })
    .then((data) => {
      if (!ctl.signal.aborted) put(key, { data, error: null, busy: false, at: Date.now(), ctl: null })
    })
    .catch((e: unknown) => {
      if (ctl.signal.aborted) return
      const error = e instanceof ApiError ? e : new ApiError(500, 'unknown', 'Something went wrong. Try again in a moment.')
      // what may no longer be seen must not stay on the screen
      put(key, error.status === 401 || error.status === 403 || error.status === 404 ? { data: undefined, error, busy: false, ctl: null } : { error, busy: false, ctl: null })
    })
}

/** Asks again for what is on show and begins so, and answers when it is there. A newer question for the same waits with it. */
export async function renew(prefixes: readonly string[]): Promise<string[]> {
  const keys = [...store.keys()].filter((k) => prefixes.some((p) => k.startsWith(p)) && seen.get(k)?.size)
  keys.forEach(ask)
  await Promise.all(keys.map((k) => new Promise<void>((done) => {
    const look = () => { if (store.get(k)?.busy) return; seen.get(k)?.delete(look); done() }
    seen.get(k)?.add(look)
    look()
  })))
  return keys
}
export function refresh(prefix: string, but: readonly string[] = []) {
  for (const k of [...store.keys()]) {
    if (!k.startsWith(prefix) || but.includes(k)) continue
    if (seen.get(k)?.size) ask(k)
    else store.delete(k)
  }
}
/** Puts an answer in place that is already known (the server returned it to a PATCH). */
export const know = (key: string, data: unknown) => put(key, { data, error: null, at: Date.now() })
/** After signing out nothing of the last person may be left. */
export const forget = () => {
  for (const e of store.values()) e.ctl?.abort()
  store.clear()
}

export interface Got<T> {
  data: T | undefined
  error: ApiError | null
  busy: boolean
  again: () => void
}
const STALE = 15_000

export function useGet<T>(key: string | null): Got<T> {
  const watch = useCallback(
    (f: () => void) => {
      if (!key) return () => undefined
      const s = seen.get(key) ?? new Set()
      seen.set(key, s.add(f))
      return () => {
        s.delete(f)
        if (!s.size) {
          seen.delete(key)
          const e = store.get(key)
          if (e?.ctl) {
            e.ctl.abort()
            store.set(key, { ...e, ctl: null, busy: false })
          }
        }
      }
    },
    [key],
  )
  const e = useSyncExternalStore(
    watch,
    () => (key ? (store.get(key) ?? EMPTY) : EMPTY),
    () => EMPTY,
  )
  useEffect(() => {
    if (!key) return
    const check = () => {
      const now = store.get(key)
      if (!now?.busy && Date.now() - (now?.at ?? 0) > STALE) ask(key)
    }
    check()
    const back = () => document.visibilityState === 'visible' && check()
    document.addEventListener('visibilitychange', back)
    window.addEventListener('online', check)
    return () => {
      document.removeEventListener('visibilitychange', back)
      window.removeEventListener('online', check)
    }
  }, [key])
  return { data: e.data as T | undefined, error: e.error, busy: e.busy || (!!key && !e.at && !e.error), again: useCallback(() => key && ask(key), [key]) }
}

/** A value that waits until typing has stopped. */
export function useLate<T>(value: T, ms = 250): T {
  const [late, set] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => set(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return late
}
