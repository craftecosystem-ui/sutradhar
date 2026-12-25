/** A word in its place on the page, that stays until it no longer holds. What passes by is a toast. */
import type { ReactNode } from 'react'
import { Icon, type IconName } from './icons'

const SIGN: Record<'info' | 'good' | 'warn' | 'bad', IconName> = { info: 'info', good: 'check', warn: 'warn', bad: 'warn' }
export function Message({ kind = 'info', title, children, acts, live }: { kind?: 'info' | 'good' | 'warn' | 'bad'; title?: ReactNode; children?: ReactNode; /** Buttons at its end. */ acts?: ReactNode; /** It came after a press: it is read out. */ live?: boolean }) {
  return (
    <div className="message" data-kind={kind} role={live ? (kind === 'bad' ? 'alert' : 'status') : undefined}>
      <Icon name={SIGN[kind]} size={20} />
      <div className="grow wrap">
        {title ? <div className="bold">{title}</div> : null}
        {children}
      </div>
      {acts ? <div className="line">{acts}</div> : null}
    </div>
  )
}
