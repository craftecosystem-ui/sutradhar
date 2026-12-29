'use client'
/** “Undo” and “Redo” of one record, one step at a time, as buttons and as keys. */
import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { IconButton } from '../controls/Button'
import { keyWay, Steps, type Way } from '../lib/steps'

const steps = new Steps()
export function useSteps(record: string, put: (path: string, way: Way) => void) {
  useSyncExternalStore(steps.watch, steps.state, steps.state)
  const go = useCallback((to: 'back' | 'on') => { const s = steps.go(record, to); if (s) put(s.path, s.way) }, [record, put])
  return { ...steps.can(record), go, took: (path: string, before: Way, after: Way) => steps.took(record, path, before, after), forget: () => steps.forget(record) }
}
export type StepsOf = Pick<ReturnType<typeof useSteps>, 'back' | 'on' | 'go'>
export function StepButtons({ back, on, go }: StepsOf) {
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      const to = keyWay(e), el = e.target as HTMLElement
      // a field for finding, a remark or a dialog keeps the browser's own undo
      if (!to || !(to === 'back' ? back : on) || e.defaultPrevented || el.closest('dialog, [role=grid]') || (el.matches('input, textarea') && !el.closest('[data-steps]'))) return
      e.preventDefault()
      go(to)
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [back, on, go])
  return (
    <span className="twosteps">
      <IconButton icon="undo" label="Undo" keys="Ctrl Z" disabled={!back} onClick={() => go('back')} />
      <IconButton icon="redo" label="Redo" keys="Ctrl Shift Z" disabled={!on} onClick={() => go('on')} />
    </span>
  )
}
