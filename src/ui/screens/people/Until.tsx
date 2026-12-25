'use client'
import type { RefObject } from 'react'
import { DateField } from '../../controls/DateField'
import { today } from '../../controls/days'

/**
 * The last day of somebody's access. A day that cannot be read stays in its field and is not passed on: `unread` is asked
 * before anything is sent, or access meant to end would be given without an end.
 */
export function Until({ box, label, value, onText, note }: { box: RefObject<HTMLDivElement | null>; label: string; value: string; onText: (v: string) => void; note: string }) {
  return (
    <div ref={box}>
      <DateField label={label} value={value} onText={onText} min={today()} note={note} />
    </div>
  )
}
export function unread(box: RefObject<HTMLDivElement | null>) {
  const bad = box.current?.querySelector<HTMLElement>('[aria-invalid="true"]')
  bad?.focus()
  return !!bad
}
