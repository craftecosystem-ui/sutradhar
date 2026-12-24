import type { Manifest } from '../../shared/manifest'
import type { RecordRow } from '../../shared/types'

export interface Trouble { stand: string; text: string }
/** Works on stands that are not there, and two on a stand that has room for one. Along a wall hang many. */
export function troubles(m: Pick<Manifest, 'stands'>, rows: readonly Pick<RecordRow, 'stand' | 'title' | 'id' | 'state' | 'type'>[]): Trouble[] {
  const out: Trouble[] = []
  const by = new Map<string, string[]>()
  for (const r of rows) if (r.stand && r.state !== 'leaving') by.set(r.stand, [...(by.get(r.stand) ?? []), r.title || r.id])
  for (const [id, titles] of by) {
    const s = m.stands.find((x) => x.id === id)
    if (!s) out.push({ stand: id, text: `${titles.join(', ')}: there is no stand “${id}”.` })
    else if (!s.wall && titles.length > 1) out.push({ stand: id, text: `${titles.join(' and ')} stand on the same stand, ${s.name ?? s.id}.` })
  }
  return out
}
