/** Points of a walk that are not handed over yet. They stay in this browser until they are. */
import type { Json, PointBody } from '../../shared/types'

export interface Pin {
  key: string
  room: string
  at: [number, number]
  verdict: 'Wrong' | 'Right' | 'Unsure'
  kind: string
  words: string
  mends: string
  picture: string | null
  /** From the museum's own window. */
  seen?: { place: [number, number, number]; look: Json; hour: string | null; quality: string | null; record: { type: string; id: string } | null }
}
export const KINDS = ['Shape or damage', 'Light', 'Colour or material', 'Place or size', 'Words or facts', 'Sound', 'Walking', 'Something missing']
const store = (person: string, museum: string) => `sutradhar.points:${person}:${museum}`
const isPin = (p: unknown): p is Pin => typeof p === 'object' && p !== null && typeof (p as Pin).key === 'string' && typeof (p as Pin).room === 'string' && Array.isArray((p as Pin).at) && (p as Pin).at.every((n) => typeof n === 'number')

export function readPins(s: Pick<Storage, 'getItem'>, person: string, museum: string): Pin[] {
  try {
    const v: unknown = JSON.parse(s.getItem(store(person, museum)) ?? '[]')
    return Array.isArray(v) ? v.filter(isPin) : []
  } catch {
    return []
  }
}
/** False when the browser has no room for the photographs: then the words alone are kept. */
export function keepPins(s: Pick<Storage, 'setItem'>, person: string, museum: string, pins: readonly Pin[]): boolean {
  for (const list of [pins, pins.map((p) => ({ ...p, picture: null }))])
    try {
      s.setItem(store(person, museum), JSON.stringify(list))
      return list === pins || !pins.some((p) => p.picture)
    } catch {
      /* once more without the photographs */
    }
  return false
}
export const bodyOf = (p: Pin, floor: number): PointBody => ({ room: p.room, verdict: p.verdict.toLowerCase(), kind: p.kind, words: p.words.trim(), mends: p.mends, place: (p.seen?.place ?? [p.at[0], floor, p.at[1]]) as Json, picture: p.picture, state: 'open', ...(p.seen ? { look: p.seen.look, hour: p.seen.hour, quality: p.seen.quality, record: p.seen.record } : {}) })
