/** What the check last said of exactly these changes, so that the tray and Publishing do not ask twice. Publishing still compares the digest on the server. */
import type { Change, CheckAnswer } from '../../shared/types'

type Of = readonly Pick<Change, 'id' | 'at'>[]
/** After this the museum may have become another one: then it is checked anew. */
const LASTS = 10 * 60_000
const kept = new Map<string, { of: string; a: CheckAnswer; at: number }>()
const mark = (list: Of) => list.map((c) => `${c.id}@${c.at}`).sort().join()

export function keepAnswer(museum: string, list: Of, a: CheckAnswer) {
  if (a.whole !== false) kept.set(museum, { of: mark(list), a, at: Date.now() })
}
export const dropAnswer = (museum: string) => void kept.delete(museum)
export function answerFor(museum: string, list: Of, now = Date.now()): CheckAnswer | null {
  const k = kept.get(museum)
  return k && list.length && k.of === mark(list) && now - k.at < LASTS ? k.a : null
}
