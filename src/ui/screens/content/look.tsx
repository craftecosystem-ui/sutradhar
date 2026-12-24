/** Small things that say how a list or a record stands. */
import type { ReactNode } from 'react'
import type { RecordState } from '../../../shared/types'

export const RECORD_STATE: Record<RecordState, string> = { live: 'Live', changed: 'Changed', new: 'New', leaving: 'Will go', hidden: 'Hidden' }
/** What is live says nothing, so that what is not stands out; `always` says it all the same. */
export function StateChip({ state, proposals = 0, always }: { state: RecordState; proposals?: number; always?: boolean }) {
  return (
    <span className="chips">
      {state !== 'live' || always ? <span className={'state ' + state}>{RECORD_STATE[state]}</span> : <span className="hide">Live</span>}
      {proposals ? <span className="state proposed">{proposals} proposed</span> : null}
    </span>
  )
}
export function Bones({ as, what }: { as: 'pictures' | 'table'; what: string }) {
  return (
    <div role="status" aria-label={what} className={as === 'pictures' ? 'pictures' : 'bones'}>
      {Array.from({ length: as === 'pictures' ? 10 : 9 }, (_, i) => <span key={i} className="bone" />)}
    </div>
  )
}
/** An empty place says what it is for, and has the one button that begins it. */
export function Beginning({ title, children, act }: { title: string; children: ReactNode; act?: ReactNode }) {
  return (
    <div className="beginning">
      <svg width="120" height="84" viewBox="0 0 120 84" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M8 76h104M34 76V62h20v14M66 76V62h20v14" />
        <path className="lit" d="M30 14h28v36H30zM62 14h28v36H62z" />
        <path d="m30 42 9-9 7 7 4-4 8 8M69 22h14M69 28h9" />
      </svg>
      <h2>{title}</h2>
      <p>{children}</p>
      {act}
    </div>
  )
}
