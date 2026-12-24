/**
 * Nothing typed is lost. Each edit is written into this browser first and leaves it only when the server has taken it: a
 * reload, a closed tab or a dropped line loses nothing. One entry a field, so that two tabs do not write over each other.
 *
 * Every entry names the museum and the person. An entry of one person is never sent as another.
 * No React in here; tests/ui/outbox.test.ts runs it with a pretend storage and server.
 */
import type { Conflict, Edit as ApiEdit } from '../../shared/types'

/** One field of one record, as POST /museums/:m/changes takes it, and the museum it belongs to. */
export type Edit = ApiEdit & { museum: string; path: string }
export type EditState = 'waiting' | 'sending' | 'refused' | 'conflict'
export interface Kept extends Edit {
  /** Grows with each keystroke that is kept; an answer to an older one does not clear a newer one. */
  rev: number
  at: number
  state: EditState
  message?: string
  /** With "conflict": what somebody else saved. */
  theirs?: Conflict[]
}
/** What the server said of one museum's edits. */
export type Answer = { ok: true; bases?: Record<string, string> } | { ok: false; kind: 'lost' } | { ok: false; kind: 'refused' | 'conflict'; message: string; field?: string; theirs?: Conflict[] }
export interface Shelf {
  getItem(k: string): string | null
  setItem(k: string, v: string): void
  removeItem(k: string): void
  key(i: number): string | null
  readonly length: number
}
export type Send = (museum: string, edits: Edit[]) => Promise<Answer>
export interface OutboxState {
  edits: Kept[]
  /** The browser refused to keep them (full, or private mode): the screen must say so. */
  kept: boolean
  lost: boolean
}

const PRE = 'sutradhar.out:'
const part = encodeURIComponent
export const editKey = (e: Pick<Edit, 'museum' | 'exhibition' | 'type' | 'id' | 'path'>) => [e.museum, e.exhibition ?? '', e.type, e.id, e.path].map(part).join('/')
const group = (e: Edit) => [e.museum, e.exhibition ?? '', e.type, e.id].map(part).join('/')
const WAITS = [1000, 2000, 5000, 15_000, 30_000]

export class Outbox {
  private all = new Map<string, Kept>()
  private hear = new Set<() => void>()
  private timer: ReturnType<typeof setTimeout> | null = null
  private tries = 0
  private going = false
  private rev = 0
  /** record + old stamp → the stamp our own save gave it, so that the next edit of the same page is no conflict with ourselves. */
  private moved = new Map<string, string>()
  private snap: OutboxState = { edits: [], kept: true, lost: false }
  private readonly pre: string
  private readonly shelf: Shelf | null
  private readonly send: Send
  private readonly pause: number

  constructor(person: string, shelf: Shelf | null, send: Send, pause = 600) {
    this.pre = PRE + part(person) + ':'
    this.shelf = shelf
    this.send = send
    this.pause = pause
    this.read()
  }

  private read() {
    if (!this.shelf) return
    for (let i = 0; i < this.shelf.length; i++) {
      const k = this.shelf.key(i)
      if (!k?.startsWith(this.pre)) continue
      try {
        const v = JSON.parse(this.shelf.getItem(k) ?? '') as Kept
        if (!v.museum || !v.type || !v.id || !v.path) continue
        this.rev = Math.max(this.rev, v.rev)
        this.all.set(editKey(v), v.state === 'sending' ? { ...v, state: 'waiting' } : v)
      } catch {
        /* not ours to mend */
      }
    }
    this.tell(true)
  }
  private tell(kept = this.snap.kept, lost = this.snap.lost) {
    this.snap = { edits: [...this.all.values()].sort((a, b) => a.at - b.at || a.rev - b.rev), kept, lost }
    this.hear.forEach((f) => f())
  }
  private keep(e: Kept): boolean {
    this.all.set(editKey(e), e)
    try {
      this.shelf?.setItem(this.pre + editKey(e), JSON.stringify(e))
      return !!this.shelf
    } catch {
      return false
    }
  }
  private drop(k: string) {
    this.all.delete(k)
    try {
      this.shelf?.removeItem(this.pre + k)
    } catch {
      /* gone from memory at least */
    }
  }

  watch = (f: () => void) => {
    this.hear.add(f)
    return () => void this.hear.delete(f)
  }
  state = () => this.snap

  private stamp(e: Edit): string {
    let b = e.base
    for (let i = 0; i < 1000; i++) {
      const next = this.moved.get(group(e) + '|' + b)
      if (next === undefined || next === b) break
      b = next
    }
    return b
  }
  put(e: Edit) {
    const old = this.all.get(editKey(e))
    // While a conflict is open the record's old stamp is known to be wrong; typing on does not hide the question.
    const open = old?.state === 'conflict' ? { state: 'conflict' as const, message: old.message, theirs: old.theirs } : { state: 'waiting' as const }
    const kept = this.keep({ ...e, base: this.stamp(old ?? e), rev: ++this.rev, at: old?.at ?? Date.now(), ...open })
    this.tell(kept)
    this.plan(this.pause)
  }
  /** Takes an edit back before the server had it. */
  remove(e: Pick<Edit, 'museum' | 'exhibition' | 'type' | 'id' | 'path'>) {
    this.drop(editKey(e))
    this.tell()
  }
  /** Mine: send again on top of their version. Theirs: forget my edits of this record that they changed. */
  settle(e: Edit, keep: 'mine' | 'theirs', base: string) {
    for (const [k, v] of [...this.all]) {
      if (group(v) !== group(e) || v.state !== 'conflict') continue
      if (keep === 'theirs') this.drop(k)
      else this.keep({ ...v, base, state: 'waiting', message: undefined, theirs: undefined, rev: ++this.rev })
    }
    this.tell()
    this.plan(0)
  }
  /** Now, without waiting: "Publish" and leaving the page call it. */
  async flush(): Promise<void> {
    if (this.timer) clearTimeout(this.timer)
    this.timer = null
    if (this.going) return
    const byRecord = new Map<string, Kept[]>()
    for (const e of this.all.values()) if (e.state === 'waiting') byRecord.set(group(e), [...(byRecord.get(group(e)) ?? []), e])
    if (!byRecord.size) return
    this.going = true
    let lost = false
    try {
      // one record at a time, so that a refusal of one does not hold up the others
      for (const list of byRecord.values()) {
        const sent = new Map(list.map((e) => [editKey(e), e.rev]))
        for (const e of list) this.keep({ ...e, state: 'sending' })
        this.tell()
        let a: Answer
        try {
          a = await this.send(
            list[0].museum,
            list.map(({ rev: _r, at: _a, state: _s, message: _m, theirs: _t, ...e }) => e),
          )
        } catch {
          a = { ok: false, kind: 'lost' }
        }
        const base = a.ok ? a.bases?.[list[0].type + '/' + list[0].id] : undefined
        if (base) for (const e of list) if (e.base !== base) this.moved.set(group(e) + '|' + e.base, base)
        for (const [k, rev] of sent) {
          const now = this.all.get(k)
          if (!now) continue
          if (a.ok) {
            if (now.rev === rev) this.drop(k)
            else this.keep({ ...now, base: this.stamp(now), state: 'waiting' })
          } else if (a.kind === 'lost') this.keep({ ...now, state: 'waiting' })
          else if (a.kind === 'conflict') this.keep({ ...now, state: 'conflict', message: a.message, theirs: a.theirs })
          // typed again since: the refusal was of the older text, so the newer one gets its own answer
          else if (now.rev !== rev) this.keep({ ...now, state: 'waiting' })
          // a refusal of one field leaves the record's other edits to be sent again without it
          else if (a.field && sent.size > 1 && list.some((e) => e.path === a.field) && now.path !== a.field) this.keep({ ...now, state: 'waiting' })
          else this.keep({ ...now, state: 'refused', message: a.message })
        }
        lost = !a.ok && a.kind === 'lost'
        this.tell(this.snap.kept, lost)
        if (lost) break
      }
    } finally {
      this.going = false
    }
    this.tries = lost ? this.tries + 1 : 0
    if ([...this.all.values()].some((e) => e.state === 'waiting')) this.plan(lost ? WAITS[Math.min(this.tries - 1, WAITS.length - 1)] : 0)
  }
  private plan(ms: number) {
    if (this.timer) clearTimeout(this.timer)
    this.timer = setTimeout(() => void this.flush(), ms)
  }
  start = () => this.plan(0)
  stop() {
    if (this.timer) clearTimeout(this.timer)
    this.timer = null
  }
}

/** The quiet line beside the title. */
export function sayState(s: OutboxState, drafts: number): string {
  const n = s.edits.length
  if (!s.kept && n) return 'This browser cannot keep your changes. Do not close the page yet.'
  if (s.edits.some((e) => e.state === 'conflict')) return 'Somebody else changed this meanwhile'
  if (s.edits.some((e) => e.state === 'refused')) return 'One change was not taken'
  if (s.lost && n) return `No connection. ${n === 1 ? '1 change is' : n + ' changes are'} kept in this browser`
  if (n) return 'Saving'
  return drafts === 0 ? 'No changes' : drafts === 1 ? '1 change, kept as a draft' : drafts + ' changes, kept as a draft'
}
