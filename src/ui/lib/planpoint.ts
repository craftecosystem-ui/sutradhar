/** A place given by three numbers, seen on the plan: in which room it lies, and how far a key moves it. */
import type { Manifest, Room } from '../../shared/manifest'
import { inside } from './label'

export type Point = [across: number, up: number, along: number]
export const pointOf = (v: unknown): Point | null => (Array.isArray(v) && v.length === 3 && v.every((x) => typeof x === 'number' && Number.isFinite(x)) ? (v as Point) : null)
export const roomAt = (rooms: readonly Room[], level: string, p: Point) => rooms.find((r) => r.level === level && inside(r.outline, p[0], p[2]))
/** A place that may be kept: outside every room nothing can stand. */
export const stands = (rooms: readonly Room[], level: string, p: Point): Point | null => (roomAt(rooms, level, p) ? p : null)
/** Drawn by its mark: it goes as far as the hand went, wherever it was held; less than `least` metres is a touch and no move. */
export const drawn = (was: Point, from: Point, to: Point, least: number): Point | null => (Math.hypot(to[0] - from[0], to[2] - from[2]) < least ? null : moved(was, was[0] + to[0] - from[0], was[2] + to[2] - from[2]))
/** Its room and its place in it, for a small drawing. */
export function whereOf(m: Pick<Manifest, 'rooms'>, room: string | null, v: unknown): { room: Room; at: [number, number] } | null {
  const p = pointOf(v), r = m.rooms.find((x) => x.id === room)
  return p && r && inside(r.outline, p[0], p[2]) ? { room: r, at: [p[0], p[2]] } : null
}
const round = (n: number) => Math.round(n * 1000) / 1000
const WAY: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
/** Ten centimetres, with Shift a metre. */
export const steps = (key: string, far: boolean, [x, y, z]: Point): Point | null => { const w = WAY[key], by = far ? 1 : 0.1; return w ? [round(x + w[0] * by), y, round(z + w[1] * by)] : null }
export const moved = ([, y]: Point, x: number, z: number): Point => [Math.round(x * 100) / 100, y, Math.round(z * 100) / 100]
