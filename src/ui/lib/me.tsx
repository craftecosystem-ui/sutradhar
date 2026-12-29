'use client'
/** Who is here, what they may do, and their outbox. Everything inside the shell can rely on `me`. */
import { createContext, use, useCallback, useEffect, useMemo, useSyncExternalStore, type ReactNode } from 'react'
import type { ChangesAnswer, ApiError as Refusal, Change, Me, Page, Right } from '../../shared/types'
import type { ContentType, Manifest } from '../../shared/manifest'
import { api, ApiError, path } from './api'
import { inWords, needs } from './fields'
import { ourSaves, Outbox, type Answer, type Edit, type Kept, type Shelf } from './outbox'
import { know, refresh, renew, useGet } from './useGet'

const MeCtx = createContext<Me | null>(null)
const BoxCtx = createContext<Outbox | null>(null)

export function useMe(): Me {
  const me = use(MeCtx)
  if (!me) throw new Error('useMe outside the shell')
  return me
}
export const may = (me: Me, museum: string, right: Right) => me.access[museum]?.rights.includes(right) ?? me.everywhere.includes(right)
/** May this person change this field? Words in another language need only the right to words, as on the server (changes.ts, rightFor). */
export const mayWrite = (me: Me, museum: string, m: Manifest, t: ContentType, field: string) => { const r = needs(m, t, field); return may(me, museum, r) || (r === 'works' && inWords(t, field) && may(me, museum, 'words')) }
/** Everybody but a viewer. */
export const mayWork = (me: Me, museum: string) => (me.access[museum]?.rights ?? me.everywhere).some((r) => r !== 'read')
/** The server's rule for taking a waiting change back: one's own, or anybody's for who may publish. */
export const mayTakeBack = (me: Me, c: Pick<Change, 'by' | 'museum'>) => c.by === me.person.email || may(me, c.museum, 'publish')
export const mayAnywhere = (me: Me, right: Right) => me.everywhere.includes(right) || Object.values(me.access).some((a) => a.rights.includes(right))

const shelf = (): Shelf | null => {
  try {
    return window.localStorage
  } catch {
    return null
  }
}
async function send(museum: string, edits: Edit[]): Promise<Answer> {
  try {
    const a = await api<ChangesAnswer>(path(['museums', museum, 'changes']), { method: 'POST', body: { edits: edits.map(({ museum: _m, ...e }) => e) }, keepalive: JSON.stringify(edits).length < 60_000 })
    // The outbox lets go of the edits when this returns. The record as saved has to be on the screen by then: otherwise the
    // field would show the old text for a moment, and the next letter would be added to that.
    // The same for the lines of "Everything" and the drafts they are laid over.
    const [read] = await Promise.all([
      renew([path(['museums', museum, 'controls']), path(['museums', museum, 'changes'], { state: 'draft' })]),
      ...[...new Set(edits.map((e) => path(['museums', museum, 'records', e.type, e.id], { exhibition: e.exhibition })))].map((key) =>
        api(key).then(
          (r) => know(key, r),
          () => undefined,
        ),
      ),
    ])
    refresh(path(['museums', museum]), read)
    refresh('/museums')
    return { ok: true, bases: a.bases }
  } catch (e) {
    // not signed in any more: keep everything; it goes when they are back
    if (!(e instanceof ApiError) || e.lost || e.status === 401 || e.status === 429 || e.status >= 500) return { ok: false, kind: 'lost' }
    if (e.status === 409) return { ok: false, kind: 'conflict', message: e.message, theirs: (e.body as Refusal | undefined)?.conflicts ?? [] }
    return { ok: false, kind: 'refused', message: e.message, field: e.field }
  }
}
export function MeProvider({ me, children }: { me: Me; children: ReactNode }) {
  const box = useMemo(() => new Outbox(me.person.id, shelf(), send, undefined, ourSaves), [me.person.id])
  useEffect(() => {
    box.start()
    const now = () => void box.flush()
    const hidden = () => document.visibilityState === 'hidden' && now()
    window.addEventListener('online', now)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      window.removeEventListener('online', now)
      document.removeEventListener('visibilitychange', hidden)
      box.stop()
    }
  }, [box])
  return (
    <MeCtx value={me}>
      <BoxCtx value={box}>{children}</BoxCtx>
    </MeCtx>
  )
}
export function useOutbox(museum?: string) {
  const box = use(BoxCtx) as Outbox
  const state = useSyncExternalStore(box.watch, box.state, box.state)
  const edits = useMemo<Kept[]>(() => (museum ? state.edits.filter((e) => e.museum === museum) : state.edits), [state, museum])
  return { box, state: useMemo(() => ({ ...state, edits }), [state, edits]) }
}
/** Those among them that somebody still has to publish: not what already has its day. */
export const openDrafts = (museum: string, more: { limit?: number; cursor?: string | null } = {}) => path(['museums', museum, 'changes'], { state: 'draft', planned: '0', ...more })
export const useOpenDrafts = (museum: string) => useGet<Page<Change>>(openDrafts(museum))
/** All drafts of a museum, also what is planned: for what a field shows. */
export const useDrafts = (museum: string | null) => useGet<Page<Change>>(museum && path(['museums', museum, 'changes'], { state: 'draft' }))

/** Keeps edits: into the browser at once, to the server when typing stops. */
export function useKeep(museum: string) {
  const { box } = useOutbox()
  return useCallback((e: Omit<Edit, 'museum'>) => box.put({ ...e, museum }), [box, museum])
}
