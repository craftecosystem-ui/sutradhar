'use client'
import { createContext, use, type ReactNode } from 'react'
import { typeOf, type ContentType, type Manifest } from '../../shared/manifest'
import type { Museum, MuseumCard } from '../../shared/types'
import { path } from './api'
import { useGet } from './useGet'
import { to } from './base'

const Ctx = createContext<string | null>(null)
export const MuseumProvider = ({ id, children }: { id: string; children: ReactNode }) => <Ctx value={id}>{children}</Ctx>
export function useMuseumId(): string {
  const id = use(Ctx)
  if (!id) throw new Error('no museum is chosen here')
  return id
}
export const useMuseums = () => useGet<{ items: MuseumCard[] }>('/museums')
export const useMuseum = (id: string) => useGet<Museum>(path(['museums', id]))
export const useManifest = (id: string | null) => useGet<Manifest>(id && path(['museums', id, 'manifest']))

export const STATE: Record<MuseumCard['state'], string> = { draft: 'draft', building: 'being built', live: 'live', closed: 'closed' }
export const roomName = (m: Manifest | undefined, id: string | null | undefined) => (id ? (m?.rooms.find((r) => r.id === id)?.name ?? id) : '')
/** Types with works in them, as tabs on Content; the settings of the museum have their own screen. */
export const kinds = (m: Manifest): ContentType[] => m.types.filter((t) => !t.settingsOnly)
export const typeName = (m: Manifest | undefined, id: string) => (m && typeOf(m, id)?.name) ?? id
/** A value of the ledger has no editor of its own: it opens where all of them stand. */
export const recordHref = (m: string, type: string, id: string, exhibition?: string | null, /** The field to begin at. */ field?: string) => type === 'value' ? to(`/m/${encodeURIComponent(m)}/everything?id=${encodeURIComponent(id)}`) : to(`/m/${encodeURIComponent(m)}/edit/${encodeURIComponent(type)}/${encodeURIComponent(id)}`) + (exhibition || field ? '?' + new URLSearchParams({ ...(exhibition ? { exhibition } : {}), ...(field ? { field } : {}) }).toString() : '')
