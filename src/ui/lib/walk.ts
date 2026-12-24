/**
 * The museum in a frame on Walk and review, telling where the visitor stands (docs/MUSEUM-SIDE.md, "?review"). The two may share
 * an origin (a museum's own site forwards /sutradhar) or not; the check is the same: this frame, exactly this origin, this museum,
 * and every value of the right kind. What does not fit is as if nobody had spoken.
 */
import type { Manifest } from '../../shared/manifest'
import { safeUrl } from './safeUrl'

export interface Seen { room: string | null; place: [number, number, number]; look: { yawDeg: number; pitchDeg: number }; hour: string | null; quality: string | null; record: { type: string; id: string } | null; picture: string | null }
/** `at` null: the museum is still loading. */
export type Said = { type: 'ready' } | { type: 'escape' } | { type: 'look' | 'point'; at: Seen | null }
type M = Pick<Manifest, 'id' | 'rooms' | 'types'>

export const MOST_PICTURE = 2_000_000
const number = (v: unknown, most: number): v is number => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= most
const word = (v: unknown, most = 60): string | null => (typeof v === 'string' && v.length > 0 && v.length <= most ? v : null)
const object = (v: unknown): Record<string, unknown> => (typeof v === 'object' && v !== null ? (v as Record<string, unknown>) : {})

export function seen(v: unknown, m: M): Seen | null {
  const o = object(v)
  const p = o.place
  const l = object(o.look)
  if (!Array.isArray(p) || p.length !== 3 || !p.every((n) => number(n, 1e5)) || !number(l.yawDeg, 720) || !number(l.pitchDeg, 90)) return null
  const r = object(o.record)
  const id = word(r.id, 200)
  const type = m.types.find((t) => t.id === r.type)?.id
  return {
    room: m.rooms.find((x) => x.id === o.room)?.id ?? null,
    place: [p[0], p[1], p[2]],
    look: { yawDeg: l.yawDeg, pitchDeg: l.pitchDeg },
    hour: word(o.hour),
    quality: word(o.quality),
    record: type && id ? { type, id } : null,
    picture: typeof o.picture === 'string' && o.picture.length <= MOST_PICTURE && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(o.picture) ? o.picture : null,
  }
}
/** `asked`: the number of the question that waits for its answer. */
export function heard(data: unknown, m: M, asked: string | null): Said | null {
  const d = object(data)
  if (d.sutradhar !== 1 || d.museum !== m.id) return null
  if (d.type === 'ready') return { type: 'ready' }
  if (d.type === 'escape') return { type: 'escape' }
  if (d.type !== 'point' && !(d.type === 'look' && asked !== null && d.id === asked)) return null
  const at = d.at === null ? null : seen(d.at, m)
  return d.at !== null && !at ? null : { type: d.type, at }
}

/**
 * A place in the museum, for a frame here: past its door. Through the museum's own site its own origin is kept; through another
 * museum's site it cannot be shown at all ('elsewhere'): a museum lets only itself and Sutradhar's own address frame it.
 */
export function museumUrl(m: Pick<Manifest, 'id' | 'address' | 'links' | 'exhibitions'>, at: { opens: string; id: string; exhibition?: string | null }, door: string | null, origin: string, say: { review?: boolean; preview?: string | null }): string | 'elsewhere' | undefined {
  if (!m.address) return undefined
  if (door && door !== m.id) return 'elsewhere'
  const link = m.links.find((l) => l.opens === at.opens) ?? m.links.find((l) => l.opens === 'gallery')
  const ex = at.exhibition ? m.exhibitions?.find((e) => e.id === at.exhibition) : undefined
  const s = safeUrl((door ? origin : m.address).replace(/\/$/, '') + (link?.pattern ?? '/gallery').replaceAll('{exhibition}', ex && !ex.isDefault ? '/' + encodeURIComponent(ex.slug) : '').replaceAll('{id}', encodeURIComponent(at.id)), 'link')
  if (!s) return undefined
  const u = new URL(s)
  if (say.review) u.searchParams.set('review', '')
  if (say.preview) u.searchParams.set('preview', say.preview)
  u.searchParams.set('autostart', '')
  return u.href
}
/** The room, asked to speak. */
export const walkUrl = (m: Parameters<typeof museumUrl>[0], room: string, door: string | null, origin: string, preview?: string | null) => museumUrl(m, { opens: 'room', id: room }, door, origin, { review: true, preview })
