import type { Manifest, Problem } from '../../shared/manifest'
import type { RecordRow } from '../../shared/types'

/** Kinds of things that have a place in the rooms. */
export const placed = (m: Pick<Manifest, 'types'>) => m.types.filter((t) => t.many && (t.standPath || t.roomPath))
/** Rooms no way leads to from where the museum begins. A plan without doors says nothing about ways. */
export function shut(m: Pick<Manifest, 'rooms' | 'doors'>): Set<string> {
  if (!m.doors.length || !m.rooms.length) return new Set()
  const been = new Set([m.rooms[0].id]), go = [m.rooms[0].id]
  for (let r = go.pop(); r !== undefined; r = go.pop()) for (const d of m.doors) if (d.between.includes(r)) for (const n of d.between) if (!been.has(n)) { been.add(n); go.push(n) }
  return new Set(m.rooms.filter((r) => !been.has(r.id)).map((r) => r.id))
}
/** Works no visitor can come to: they stand nowhere, or in a room without a way in. */
export function nowhere(m: Pick<Manifest, 'types' | 'rooms' | 'doors' | 'stands'>, rows: readonly Pick<RecordRow, 'type' | 'id' | 'room' | 'stand' | 'state'>[]): Problem[] {
  const closed = shut(m), kinds = new Set(placed(m).map((t) => t.id))
  return rows.flatMap((r): Problem[] => {
    if (r.state === 'leaving' || !kinds.has(r.type)) return []
    const stand = m.stands.find((s) => s.id === r.stand), room = stand?.room ?? r.room
    const why = !stand && !m.rooms.some((x) => x.id === room) ? 'Stands nowhere in the museum' : closed.has(room as string) ? 'Stands in a room no door leads to' : ''
    return why ? [{ level: 'warn', type: r.type, on: r.id, message: why }] : []
  })
}
