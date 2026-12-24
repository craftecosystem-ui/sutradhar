'use client'
/** The address that was just turned away, for the sign-in page. Kept for this tab only, and never in an address, where it would reach logs. */
import { useSyncExternalStore } from 'react'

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
export function refuse(address: string | null) {
  kept = address
  try {
    if (address) window.sessionStorage.setItem(KEY, address)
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
export const useRefused = () => useSyncExternalStore(watch, read, () => null)
