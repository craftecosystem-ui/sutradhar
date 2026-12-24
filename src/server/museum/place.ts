/**
 * A thing that is moved, turned or newly placed stays in its room, out of the walls, and leaves the doors free. The museums' own checks
 * do not look at this for things with a position of their own, so it is looked at here, from the rooms and doors of the manifest.
 *
 * Only what is changed is judged, and against where it stood: many things hang in a wall or outside on purpose. Whether it stands in
 * another thing is not known here: that is seen on a preview.
 */
import type { Door, Item, Manifest, Problem, Room } from '@/shared/manifest'

type P = [number, number]
/** Half the way that stays free in a door; a wall is touched from here on; how far outside a new thing may hang. */
const WAY = 0.6, TOUCH = 0.1, HANGS = 0.6, OVERHEAD = 2.1, FLAT = 0.05
const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/** Metres outside the room; 0 within. Fill rule "nonzero", as the manifest says. */
export function outside(room: Room, [x, z]: P): number {
  let turns = 0, near = Infinity
  for (const ring of room.outline) ring.forEach(([x1, z1], i) => {
    const [x2, z2] = ring[(i + 1) % ring.length], dx = x2 - x1, dz = z2 - z1, l = dx * dx + dz * dz, t = l ? Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / l)) : 0
    near = Math.min(near, Math.hypot(x - x1 - t * dx, z - z1 - t * dz))
    if (z1 <= z !== z2 <= z && x1 + ((z - z1) / dz) * dx > x) turns += dz > 0 ? 1 : -1
  })
  return turns ? 0 : near
}
interface Standing { at: P; up: number; room: Room; a: number; w: number; d: number }
function standing(man: Manifest, i: Item | null): Standing | null {
  const p = i?.position, room = man.rooms.find((r) => r.id === i?.zone), f = Array.isArray(i?.footprint) ? i.footprint : []
  if (!room || !Array.isArray(p) || !num(p[0]) || !num(p[1]) || !num(p[2])) return null
  return { at: [p[0], p[2]], up: p[1] - room.floor, room, a: ((num(i!.rotationDeg) ? i!.rotationDeg : 0) * Math.PI) / 180, w: num(f[0]) ? f[0] / 2 : 0, d: num(f[1]) ? f[1] / 2 : 0 }
}
const corners = (s: Standing): P[] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [s.at[0] + u * s.w * Math.cos(s.a) + v * s.d * Math.sin(s.a), s.at[1] - u * s.w * Math.sin(s.a) + v * s.d * Math.cos(s.a)])
const worst = (s: Standing) => Math.max(...corners(s).map((p) => outside(s.room, p)))
const inDoor = (s: Standing, d: Door) => {
  const x = d.at[0] - s.at[0], z = d.at[1] - s.at[1]
  return Math.hypot(Math.max(0, Math.abs(x * Math.cos(s.a) - z * Math.sin(s.a)) - s.w), Math.max(0, Math.abs(x * Math.sin(s.a) + z * Math.cos(s.a)) - s.d)) < Math.min(WAY, (d.width ?? 2 * WAY) / 2)
}

export function askPlace(man: Manifest, type: string, id: string, title: string, was: Item | null, next: Item): Problem[] {
  const n = standing(man, next), o = standing(man, was), no = (message: string): Problem[] => [{ level: 'block', on: id, type, message: `“${title}” ${message}` }]
  if (!n || ['position', 'rotationDeg', 'footprint', 'zone'].every((k) => JSON.stringify(was?.[k]) === JSON.stringify(next[k]))) return []
  const middle = outside(n.room, n.at)
  if (middle > (o ? outside(o.room, o.at) + TOUCH : HANGS)) return no(`would stand outside its room, “${n.room.name}”.`)
  if (o && worst(n) > worst(o) + TOUCH) return no(`would stand in a wall of “${n.room.name}”.`)
  if (n.up > OVERHEAD || (num(next.height) && next.height <= FLAT)) return []
  const door = man.doors.find((d) => d.between.includes(n.room.id) && inDoor(n, d) && !(o && o.room === n.room && inDoor(o, d)))
  if (!door) return []
  const other = door.between.find((r) => r !== n.room.id)
  return no(`would stand in the way between “${n.room.name}” and “${man.rooms.find((r) => r.id === other)?.name ?? other}”.`)
}
