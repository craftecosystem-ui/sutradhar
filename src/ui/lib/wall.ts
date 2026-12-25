/** Works on a wall: how far along it, how high, how wide. */
import type { ContentType, Field, Manifest, Stand } from '../../shared/manifest'
import { at } from './value'

export interface Hung { at: number; middle: number; wide: number; high: number; picture: string | null }
/** The field that says how far along its wall a work hangs: it stands beside the one that names the wall. */
export const alongOf = (t: Pick<ContentType, 'standPath' | 'fields'>): Field | undefined => {
  const p = t.standPath?.replace(/[^.]+$/, 'at')
  return t.fields.find((f) => f.path === p && f.path !== t.standPath && (f.control === 'number' || f.control === 'slider'))
}
/** The wall this field counts along, when the record hangs on one. */
export function wallFor(m: Pick<Manifest, 'types' | 'stands'>, f: Field, record: unknown): { t: ContentType; wall: Stand } | null {
  const t = m.types.find((x) => x.standPath && x.fields.includes(f))
  if (!t || alongOf(t) !== f) return null
  const wall = m.stands.find((s) => s.id === at(record, t.standPath as string) && s.wall)
  return wall ? { t, wall } : null
}
const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined)
export function onTheWall(t: Pick<ContentType, 'standPath' | 'fields' | 'picturePath'>, item: unknown): Hung | null {
  const f = alongOf(t), v = f && n(at(item, f.path))
  if (v === undefined) return null
  const pic = t.picturePath ? at(item, t.picturePath) : null
  const beside = t.standPath!.replace(/[^.]+$/, '')
  return { at: v, middle: n(at(item, beside + 'centerHeight')) ?? 1.6, wide: n(at(item, 'maxWidth')) ?? n(at(item, 'width')) ?? 1, high: n(at(item, 'maxHeight')) ?? n(at(item, 'height')) ?? 1, picture: typeof pic === 'string' && pic ? pic : null }
}
/** Whether the numbers grow from right to left for somebody who stands in front of the wall. `yaw`: where it faces, 0 towards smaller z, clockwise from above. */
export function turnedRound(s: Pick<Stand, 'yaw' | 'wall'>): boolean {
  if (!s.wall || s.yaw === undefined) return false
  const a = (s.yaw * Math.PI) / 180, [x, z] = [s.wall.to[0] - s.wall.from[0], s.wall.to[1] - s.wall.from[1]]
  return x * -Math.cos(a) + z * -Math.sin(a) < 0
}
