'use client'
/** For where a value is looked at and set: the museum, an exhibition or a room, and there an hour, a level of quality, a language. */
import type { Reach } from '../../../shared/control'
import type { Manifest } from '../../../shared/manifest'
import { readScope } from '../../../shared/reach'
import { Pill } from '../../controls/Select'
import { scopeOf, word } from '../../lib/lines'

/** Whether there is anything to choose at all: otherwise nothing is said above it either. */
export const hasPlaces = (m: Manifest, hours: readonly string[], qualities: readonly string[], only: readonly Reach[]) =>
  (only.includes('exhibition') && m.exhibitions.length > 1) || (only.includes('room') && m.rooms.length > 0) || (only.includes('hour') && hours.length > 0) || (only.includes('quality') && qualities.length > 0) || only.includes('lang')
export function PlacePills({ m, scope, hours, qualities, onScope, only }: { m: Manifest; scope: string; hours: readonly string[]; qualities: readonly string[]; onScope: (scope: string) => void; /** Only what this value can differ by. */ only?: readonly Reach[] }) {
  const at = readScope(scope) ?? {}
  const has = (r: Reach) => !only || only.includes(r)
  const place = at.work ? `work:${at.work.type}/${at.work.id}` : at.room ? 'room:' + at.room : at.exhibition ? 'exhibition:' + at.exhibition : ''
  const places = [
    ...(at.work ? [{ value: place, label: 'One work' }] : []),
    ...(has('exhibition') && m.exhibitions.length > 1 ? m.exhibitions.map((e) => ({ value: 'exhibition:' + e.id, label: e.title, more: 'Exhibition' })) : []),
    ...(has('room') ? m.rooms.map((r) => ({ value: 'room:' + r.id, label: r.name, more: 'Room' })) : []),
  ]
  const put = (p: Partial<typeof at>) => onScope(scopeOf({ ...at, ...p }))
  return (
    <>
      {places.length ? <Pill label="For" empty="The whole museum" value={place} options={places} onPick={(v) => { const n = v ? readScope(v) : null; put({ work: n?.work ?? null, room: n?.room ?? null, exhibition: n?.exhibition ?? null }) }} /> : null}
      {hours.length && has('hour') ? <Pill label="Hour" empty="At every hour" value={at.hour ?? ''} options={hours.map((h) => ({ value: h, label: word(h) }))} onPick={(v) => put({ hour: v || null })} /> : null}
      {qualities.length && has('quality') ? <Pill label="Quality" empty="At every quality" value={at.quality ?? ''} options={qualities.map((h) => ({ value: h, label: word(h) }))} onPick={(v) => put({ quality: v || null })} /> : null}
      {only?.includes('lang') ? <Pill label="Language" empty="In every language" value={at.lang ?? ''} options={m.languages.map((l) => ({ value: l.id, label: l.name }))} onPick={(v) => put({ lang: v || null })} /> : null}
    </>
  )
}
