'use client'
import type { ReactNode } from 'react'
import { useOpenDrafts, useOutbox } from '../lib/me'
import { sayState } from '../lib/outbox'

export function Title({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="title">
      <h1>{children}</h1>
      {right}
    </div>
  )
}
/** "3 changes, kept as a draft": quiet, and the only sign of saving there is. */
export function SaveState({ museum }: { museum: string }) {
  const { state } = useOutbox(museum)
  const drafts = useOpenDrafts(museum)
  const n = drafts.data?.total ?? drafts.data?.items.length ?? 0
  const bad = !state.kept || state.edits.some((e) => e.state === 'refused' || e.state === 'conflict')
  return (
    <div role="status" className={bad ? 'bad bold' : 'mute'}>
      {sayState(state, n)}
    </div>
  )
}
