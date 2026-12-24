'use client'
/**
 * Sutradhar opens on its own address and, through a rewrite, on every museum's. Which door this is, is worked out from the
 * server's list and the browser's own address; it chooses the first page and the way back, never what somebody may do.
 */
import { useSyncExternalStore } from 'react'
import type { SignInOptions } from '../../shared/types'
import { useGet } from './useGet'

export type Options = Omit<SignInOptions, 'doors' | 'address'> & { doors?: { museum: string; origin: string }[]; address?: string; /** false: no e-mail can go out. */ mail?: boolean }
/** The museum whose own site this is; null on Sutradhar's own address or a site that is not listed. */
export const doorOf = (doors: Options['doors'], origin: string) => (origin && doors?.find((d) => d.origin === origin)?.museum) || null

const none = () => () => undefined
export const useOrigin = () => useSyncExternalStore(none, () => window.location.origin, () => '')
export function useDoor(): { museum: string | null; known: boolean; address: string; mail: boolean | undefined } {
  const got = useGet<Options>('/auth/options')
  const origin = useOrigin()
  // without the list the pages work as on the own address
  return { museum: doorOf(got.data?.doors, origin), known: !!origin && !!(got.data || got.error), address: got.data?.address ?? '', mail: got.data?.mail }
}
