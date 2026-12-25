'use client'
/** On which kind the content opens: the one with most in it. Otherwise a museum of three hundred objects shows its one artwork first. */
import { useEffect, useState } from 'react'
import type { ContentType, Manifest } from '../../shared/manifest'
import type { Records } from '../../shared/types'
import { api, path } from './api'

export const fullest = (all: readonly { t: ContentType; n: number | null }[]): ContentType | undefined => all.reduce<{ t: ContentType; n: number | null } | undefined>((a, b) => (a && (b.n ?? 0) <= (a.n ?? 0) ? a : b), undefined)?.t
/** Asked once while the page is open: what one adds does not turn the page over. */
const known = new Map<string, string>()
/** The kind to begin with; null while the museum is asked. `ask`: the address names none. */
export function useFullest(museum: string, m: Manifest, types: readonly ContentType[], ask: boolean): ContentType | null {
  const many = types.filter((t) => t.many)
  const [, say] = useState(0)
  const id = known.get(museum), wants = ask && !id && many.length > 1
  useEffect(() => {
    if (!wants) return
    let gone = false
    void Promise.all(m.types.filter((t) => t.many && !t.settingsOnly).map(async (t) => ({ t, n: await api<Records>(path(['museums', museum, 'records'], { type: t.id, limit: 1 })).then((r) => r.total ?? r.items.length, () => null) }))).then((all) => {
      known.set(museum, fullest(all)?.id ?? '')
      if (!gone) say((n) => n + 1)
    })
    return () => { gone = true }
  }, [museum, m, wants])
  return wants ? null : (types.find((t) => t.id === id) ?? types[0])
}
