'use client'
import { useState } from 'react'
import type { Manifest } from '../../shared/manifest'
import type { Records } from '../../shared/types'
import { useToast } from '../controls/Toast'
import { api, path, words } from './api'
import { refresh } from './useGet'

type Step = (m: Manifest) => Manifest | Promise<Manifest>
/**
 * How many records have something in a field. The museum takes no record that holds what its description does not name, so a
 * field can go only when nobody uses it. Of a field inside a list the list itself is asked.
 */
export async function usedBy(museum: string, type: string, field: string): Promise<number> {
  const top = field.split('[')[0]
  const ask = async (more: Record<string, string>) => (await api<Records>(path(['museums', museum, 'records'], { type, limit: 1, ...more }))).total ?? 0
  return (await ask({})) - (await ask({ empty: top }))
}
/** Saves a new description of a museum made here. It counts at once, not with the next publication; the toast takes it back. */
export function useShape(museum: string, m: Manifest) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const put = async (manifest: Manifest, was: Manifest) => {
    await api(path(['museums', museum]), { method: 'PATCH', body: { manifest, was } })
    refresh(path(['museums', museum]))
    refresh('/museums')
  }
  /** Throws, so that a dialog can say what is wrong and stay open. */
  const save = async (f: Step, said: string) => {
    setBusy(true)
    try {
      const next = await f(m)
      await put(next, m)
      toast({ text: said, undo: () => void put(m, next).then(() => toast('It is as it was.'), (e: unknown) => toast({ text: words(e), bad: true })) })
    } finally {
      setBusy(false)
    }
  }
  /** For a button without a dialog. */
  const quick = (f: Step, said: string) => void save(f, said).catch((e: unknown) => toast({ text: words(e), bad: true }))
  return { busy, save, quick }
}
export type Shape = ReturnType<typeof useShape>
