'use client'
/** The address that was just turned away, for the sign-in page. Kept for this tab only, and never in an address, where it would reach logs. */
import { useMemo, useSyncExternalStore } from 'react'
import type { ApiError } from '../../shared/types'

export interface Refused {
  address: string
  standing?: ApiError['standing']
  /** The word this address may ask for access with, once, within a quarter of an hour. */
  ask?: string
}
const KEY = 'sutradhar.refused'
const seen = new Set<() => void>()
let kept: string | null = null
const read = () => {
  try {
    return window.sessionStorage.getItem(KEY)
  } catch {
    return kept
  }
}
export function refuse(r: Refused | null) {
  kept = r ? JSON.stringify(r) : null
  try {
    if (kept) window.sessionStorage.setItem(KEY, kept)
    else window.sessionStorage.removeItem(KEY)
  } catch {
    /* blocked: kept as long as the page stands */
  }
  seen.forEach((f) => f())
}
const watch = (f: () => void) => {
  seen.add(f)
  return () => void seen.delete(f)
}
export function useRefused(): Refused | null {
  const s = useSyncExternalStore(watch, read, () => null)
  return useMemo(() => {
    try {
      const r = s ? (JSON.parse(s) as Partial<Refused>) : null
      return r && typeof r.address === 'string' ? (r as Refused) : null
    } catch {
      return null
    }
  }, [s])
}
