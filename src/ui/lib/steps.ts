/**
 * What one person did to one record in this window, step by step: “Undo” goes back one step, “Redo” brings it again. What was
 * typed without a pause is one step. No React in here; tests/ui/steps.test.ts runs it.
 */
import type { Json } from '../../shared/types'

export type Way = { op: 'set'; value: Json } | { op: 'unset' }
export interface Step { path: string; before: Way; after: Way; at: number }
const PAUSE = 1200, MOST = 200
const alike = (a: Way, b: Way) => JSON.stringify(a) === JSON.stringify(b)

export class Steps {
  private all = new Map<string, { back: Step[]; on: Step[] }>()
  private hear = new Set<() => void>()
  private turn = 0
  watch = (f: () => void) => {
    this.hear.add(f)
    return () => void this.hear.delete(f)
  }
  /** Another number after each step. */
  state = () => this.turn
  private told() {
    this.turn++
    this.hear.forEach((f) => f())
  }
  took(record: string, path: string, before: Way, after: Way, now = Date.now()) {
    if (alike(before, after)) return
    const { back } = this.all.get(record) ?? { back: [] }, last = back.at(-1)
    const next = last && last.path === path && now - last.at < PAUSE ? [...back.slice(0, -1), { ...last, after, at: now }] : [...back, { path, before, after, at: now }]
    this.all.set(record, { back: next.slice(-MOST), on: [] })
    this.told()
  }
  can = (record: string) => ({ back: !!this.all.get(record)?.back.length, on: !!this.all.get(record)?.on.length })
  /** One step back or on: what the field is to hold now. */
  go(record: string, to: 'back' | 'on'): { path: string; way: Way } | null {
    const s = this.all.get(record), step = s?.[to].at(-1)
    if (!s || !step) return null
    // a step that was undone is closed: what is typed next is a step of its own
    if (to === 'back') this.all.set(record, { back: s.back.slice(0, -1).map((x) => ({ ...x, at: 0 })), on: [...s.on, step] })
    else this.all.set(record, { back: [...s.back, { ...step, at: 0 }], on: s.on.slice(0, -1) })
    this.told()
    return { path: step.path, way: to === 'back' ? step.before : step.after }
  }
  /** All is undone, or the other version was taken: the steps led to values that are no longer there. */
  forget(record: string) {
    if (this.all.delete(record)) this.told()
  }
}
/** Which way the keys go: Ctrl+Z back; Ctrl+Shift+Z and Ctrl+Y on. On a Mac the command key. */
export function keyWay(e: { key: string; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean }): 'back' | 'on' | null {
  if (!(e.ctrlKey || e.metaKey) || e.altKey) return null
  const k = e.key.toLowerCase()
  return k === 'z' ? (e.shiftKey ? 'on' : 'back') : k === 'y' && !e.shiftKey ? 'on' : null
}
