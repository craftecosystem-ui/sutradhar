/** What somebody or an agent does, step by step: done, going on, still to come, gone wrong. */
import type { ReactNode } from 'react'
import { Icon } from './icons'

export interface Step { key: string; label: ReactNode; state: 'done' | 'now' | 'next' | 'wrong'; /** "2 min", or what went wrong. */ more?: ReactNode }
const SAID = { done: 'Done: ', now: 'Going on: ', next: 'Still to come: ', wrong: 'Went wrong: ' }
export function Steps({ label, steps }: { label: string; steps: readonly Step[] }) {
  return (
    <ol className="stagelist" aria-label={label}>
      {steps.map((s) => (
        <li key={s.key} data-state={s.state} aria-current={s.state === 'now' ? 'step' : undefined}>
          <span className="stepmark" aria-hidden="true">{s.state === 'done' ? <Icon name="tick" size={14} /> : s.state === 'wrong' ? <Icon name="close" size={14} /> : s.state === 'now' ? <i className="turn" /> : null}</span>
          <span className="grow wrap">
            <span className="hide">{SAID[s.state]}</span>
            {s.label}
            {s.more ? <span className="s below">{s.more}</span> : null}
          </span>
        </li>
      ))}
    </ol>
  )
}
/** The shape of what is coming, while it is read. */
export function Shape({ lines = 3, picture, what = 'Reading' }: { lines?: number; picture?: boolean; what?: string }) {
  return (
    <div className="shape" role="status">
      <span className="hide">{what}</span>
      {picture ? <i className="shapepic" /> : null}
      {Array.from({ length: lines }, (_, i) => <i key={i} style={{ width: `${[92, 100, 84, 96, 70][i % 5]}%` }} />)}
    </div>
  )
}
