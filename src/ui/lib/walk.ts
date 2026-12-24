/**
 * The museum in its own window, telling Sutradhar where the visitor stands and what was pressed. The two may share an origin (a
 * museum's own site forwards /sutradhar) or not; the check is the same: this window, exactly this origin, this number, and
 * every value of the right kind. What does not fit is as if nobody had spoken.
 */
import type { Manifest } from '../../shared/manifest'
import { safeUrl } from './safeUrl'

type P3 = [number, number, number]
export interface Pressed { kind: 'point'; room: string | null; place: P3; look: { from: P3; at: P3 }; hour: string | null; quality: string | null; record: { type: string; id: string } | null; picture: string | null }
export type Said = { kind: 'ready' } | { kind: 'room'; room: string } | Pressed

export const MOST_PICTURE = 2_000_000
const p3 = (v: unknown): P3 | null => (Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) < 1e5) ? [v[0], v[1], v[2]] : null)
const word = (v: unknown, most = 60): string | null => (typeof v === 'string' && v.length > 0 && v.length <= most ? v : null)

export function heard(data: unknown, nonce: string, m: Pick<Manifest, 'rooms' | 'types'>): Said | null {
  if (typeof data !== 'object' || data === null) return null
  const d = data as Record<string, unknown>
  if (d.sutradhar !== 1 || !nonce || d.nonce !== nonce) return null
  const room = m.rooms.find((r) => r.id === d.room)?.id ?? null
  if (d.kind === 'ready') return { kind: 'ready' }
  if (d.kind === 'room') return room ? { kind: 'room', room } : null
  if (d.kind !== 'point') return null
  const place = p3(d.place)
  const l = (typeof d.look === 'object' && d.look !== null ? d.look : {}) as Record<string, unknown>
  const from = p3(l.from)
  const at = p3(l.at)
  if (!place || !from || !at) return null
  const r = (typeof d.record === 'object' && d.record !== null ? d.record : {}) as Record<string, unknown>
  const id = word(r.id, 200)
  const type = m.types.find((t) => t.id === r.type)?.id
  const picture = typeof d.picture === 'string' && d.picture.length <= MOST_PICTURE && /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(d.picture) ? d.picture : null
  return { kind: 'point', room, place, look: { from, at }, hour: word(d.hour), quality: word(d.quality), record: type && id ? { type, id } : null, picture }
}

/** The room in the museum with the number of this walk in it. Through the museum's own door its own origin is kept. */
export function walkUrl(m: Pick<Manifest, 'address' | 'links'>, room: string, nonce: string, home: string | null): string | undefined {
  const at = home ?? m.address
  if (!at) return undefined
  const link = m.links.find((l) => l.opens === 'room')
  const s = safeUrl(at + (link ? link.pattern.replaceAll('{exhibition}', '').replaceAll('{id}', encodeURIComponent(room)) : ''), 'link')
  if (!s) return undefined
  const u = new URL(s)
  u.searchParams.set('review', nonce)
  return u.href
}

export interface WalkWindow { go(room: string): void; close(): void; readonly open: boolean }
/** null: the browser opened no window. */
export function walkIn(url: string, nonce: string, m: Pick<Manifest, 'rooms' | 'types'>, on: (s: Said) => void): WalkWindow | null {
  const origin = new URL(url).origin
  // with an opener, on purpose: that is how the museum answers
  const w = window.open(url, 'sutradhar-walk')
  if (!w) return null
  const tell = (o: Record<string, unknown>) => w.postMessage({ sutradhar: 1, nonce, ...o }, origin)
  const hear = (e: MessageEvent) => {
    if (e.source !== w || e.origin !== origin) return
    const s = heard(e.data, nonce, m)
    if (!s) return
    if (s.kind === 'ready') tell({ kind: 'hello' })
    on(s)
  }
  window.addEventListener('message', hear)
  return {
    go: (room) => {
      tell({ kind: 'go', room })
      w.focus()
    },
    close: () => window.removeEventListener('message', hear),
    get open() {
      return !w.closed
    },
  }
}
