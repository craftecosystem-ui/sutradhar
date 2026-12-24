'use client'
/** The signed word with which a museum shows the drafts in its own rooms (docs/MUSEUM-SIDE.md). It lasts an hour and is asked for each time the museum is opened. */
import { useEffect, useState } from 'react'
import type { PreviewToken } from '../../shared/types'
import { api, ApiError, path } from './api'

/** null: this server or this museum cannot do it, so nothing is offered. undefined: not known yet. */
export function usePreview(museum: string, exhibition: string | null, turn: unknown = 0): string | null | undefined {
  const key = `${museum}/${exhibition}/${String(turn)}`
  const [got, setGot] = useState<{ key: string; token: string | null } | null>(null)
  useEffect(() => {
    let on = true
    const put = (token: string | null) => on && setGot({ key, token })
    api<PreviewToken>(path(['museums', museum, 'preview']), { method: 'POST', body: exhibition ? { exhibition } : {} }).then((a) => put(a.token), (e: unknown) => {
      // a dropped line says nothing about the museum
      if (!(e instanceof ApiError && e.lost)) put(null)
    })
    return () => {
      on = false
    }
  }, [key, museum, exhibition])
  return got?.key === key ? got.token : undefined
}
