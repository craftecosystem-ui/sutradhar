/** Many changes at once: sent in parts, each part whole or not at all, and what came of it in words. */
import type { Change, ChangesAnswer, Conflict, Edit, ApiError as Refusal } from '../../shared/types'
import { api, ApiError, path } from './api'
import { refresh } from './useGet'

const PART = 200
export interface Outcome {
  kept: Change[]
  conflicts: Conflict[]
  refused: { edit: string; message: string }[]
}
export async function change(museum: string, edits: readonly Edit[], { whole, ...more }: { proposal?: boolean; why?: string; /** All of them or none: two works that change places. */ whole?: boolean } = {}): Promise<Outcome> {
  const out: Outcome = { kept: [], conflicts: [], refused: [] }
  const to = path(['museums', museum, 'changes'])
  const send = async (part: readonly Edit[]): Promise<void> => {
    try {
      out.kept.push(...(await api<ChangesAnswer>(to, { method: 'POST', body: { edits: part, ...more } })).changes)
    } catch (e) {
      if (whole || !(e instanceof ApiError) || (e.status !== 400 && e.status !== 409 && e.status !== 422)) throw e
      // one of them is at fault: halve until it stands alone, so that the good ones are kept
      if (part.length > 1) {
        const half = Math.ceil(part.length / 2)
        await send(part.slice(0, half))
        await send(part.slice(half))
      } else if (e.status === 409) out.conflicts.push(...((e.body as Refusal | undefined)?.conflicts ?? []))
      else out.refused.push({ edit: part[0].id, message: e.message })
    }
  }
  try {
    for (let i = 0; i < edits.length; i += PART) await send(edits.slice(i, i + PART))
  } finally {
    refresh(path(['museums', museum]))
    refresh('/museums')
  }
  return out
}
export async function takeBack(museum: string, changes: readonly Pick<Change, 'id'>[]) {
  for (const c of [...changes].reverse()) await api(path(['museums', museum, 'changes', String(c.id)]), { method: 'DELETE' })
  refresh(path(['museums', museum]))
  refresh('/museums')
}
