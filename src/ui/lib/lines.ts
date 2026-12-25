/** The lines of a museum's ledger, as a person reads them: areas, places, and what a value means. */
import type { ContentType, Manifest } from '../../shared/manifest'
import type { Area, Reach } from '../../shared/control'
import { readScope, type At } from '../../shared/reach'
import type { Change, ControlLine, Edit, Json } from '../../shared/types'
import type { Kept } from './outbox'
import { num, say } from './value'

export const AREA: Record<Area, string> = { works: 'Works', rooms: 'Rooms', sky: 'Sky and weather', walking: 'Walking and camera', quality: 'Quality of the picture', sound: 'Sound', walks: 'Walks and films', games: 'Games and stations', map: 'Map and menu', home: 'Home and loading page', bazaar: 'Bazaar', visitors: 'Visitors', languages: 'Languages', search: 'Search engines and sharing', look: 'Look' }
export const REACH: Record<Reach, string> = { museum: 'the museum', exhibition: 'an exhibition', room: 'a room', work: 'a work', lang: 'a language', hour: 'an hour of the day', quality: 'a level of quality' }
/** "Title (artwork)": the name, and whose it is. Under Languages, and in the sentences of the home page, the names are the museum's own words, and what stands in brackets there belongs to them. */
export const named = (l: Pick<ControlLine, 'name' | 'area'> & { id?: string }): [string, string] => { const x = l.area === 'languages' || l.id?.startsWith('front.') ? null : /^(.+) \(([^()]+)\)$/.exec(l.name); return x ? [x[1], x[2]] : [l.name, ''] }
/** "hour:night" without a name in the ledger: the id as a word. */
export const word = (id: string) => id.charAt(0).toUpperCase() + id.slice(1).replace(/[-_]/g, ' ')

export const scopeOf = (at: At): string =>
  (at.work ? `work:${at.work.type}/${at.work.id}` : at.room ? `room:${at.room}` : at.exhibition ? `exhibition:${at.exhibition}` : 'museum') + (at.lang ? `;lang:${at.lang}` : '') + (at.hour ? `;hour:${at.hour}` : '') + (at.quality ? `;quality:${at.quality}` : '')
/** A scope in words; the server says the same of what it lists, this is for what one is just choosing. */
export function sayPlace(m: Pick<Manifest, 'rooms' | 'exhibitions' | 'languages'>, scope: string, title?: string): string {
  if (scope === 'museum itself') return 'the museum’s own program'
  if (scope === 'record') return 'its record'
  if (scope.startsWith('*')) return 'all museums'
  const at = readScope(scope)
  if (!at) return scope
  const place = at.work ? (title ?? at.work.id) : at.room ? (m.rooms.find((r) => r.id === at.room)?.name ?? at.room) : at.exhibition ? (m.exhibitions.find((e) => e.id === at.exhibition)?.title ?? at.exhibition) : 'the whole museum'
  return [place, at.lang && (m.languages.find((l) => l.id === at.lang)?.name ?? at.lang), at.hour && word(at.hour).toLowerCase(), at.quality && `quality ${word(at.quality).toLowerCase()}`].filter(Boolean).join(', ')
}
/** Whether the museum reads this line by what the chosen place names: a value set there would otherwise be passed over. */
export function reaches(l: Pick<ControlLine, 'reach'>, scope: string): boolean {
  const at = readScope(scope)
  if (!at) return false
  const place: Reach = at.work ? 'work' : at.room ? 'room' : at.exhibition ? 'exhibition' : 'museum'
  return (l.reach.includes(place) || (place === 'museum' && l.reach.length > 0)) && (!at.lang || l.reach.includes('lang')) && (!at.hour || l.reach.includes('hour')) && (!at.quality || l.reach.includes('quality'))
}
/** The museum's program has it already, and only the version visitors see does not read it yet. */
export const soon = (l: Pick<ControlLine, 'by' | 'offered'>) => !l.offered && (l.by === 'value' || l.by === 'record')
/** One field of every work ("artworks.frame"): there is no single value; it is seen and changed in the table of these works. */
export function eachOwn(m: Pick<Manifest, 'types'>, l: ControlLine): { type: ContentType; path: string } | null {
  if (l.by !== 'record' || l.edit || !l.offered) return null
  const type = m.types.find((t) => t.many && l.id.startsWith(t.id + '.')), path = type && l.id.slice(type.id.length + 1)
  return type && type.fields.some((f) => f.path === path) ? { type, path: path! } : null
}
/** Where a change of this line goes. The record of an exhibition is that of the one looked at, not of the museum's first. */
export function targetOf(m: Pick<Manifest, 'types'>, l: ControlLine, scope: string): Pick<Edit, 'type' | 'id' | 'exhibition'> & { path: string } | null {
  if (!l.edit) return null
  const ex = l.edit.exhibition ?? (l.by === 'record' && m.types.find((t) => t.id === l.edit!.type)?.of === 'exhibition' ? readScope(scope)?.exhibition : null)
  return { type: l.edit.type, id: l.edit.id, path: l.edit.path, ...(ex ? { exhibition: ex } : {}) }
}
/**
 * What holds with the drafts and with what was typed a moment ago. `own`: it is set at exactly this place. A draft may as well be
 * of a wider place (the museum, seen from a room), so the drafts themselves are asked and not the value.
 */
export function holds(l: ControlLine, edits: readonly Kept[], drafts: readonly Change[] = []): { value: Json; own: boolean; typed: Kept | undefined } {
  const typed = l.edit ? edits.find((e) => e.type === l.edit!.type && e.id === l.edit!.id && e.path === l.edit!.path) : undefined
  const here = l.edit ? drafts.find((c) => c.type === l.edit!.type && c.item === l.edit!.id && c.path === l.edit!.path) : undefined
  const own = typed ? typed.op !== 'unset' : here ? here.op !== 'unset' : l.inherited !== null
  const value = typed ? (typed.op === 'unset' ? (l.inherited?.value ?? l.value) : (typed.value ?? null)) : l.draft ? l.draft.value : l.value
  return { value, own, typed }
}
export function sayValue(l: Pick<ControlLine, 'form' | 'says'>, v: Json): string {
  if (v === null || v === undefined) return l.says ? word(l.says) : 'Not set'
  if (l.form?.options) { const o = l.form.options.find((x) => JSON.stringify(x.value) === JSON.stringify(v)); if (o) return o.label }
  if (l.form?.control === 'list' && l.form.options && Array.isArray(v)) return v.map((x) => l.form!.options!.find((o) => o.value === x)?.label ?? String(x)).join(', ') || (l.says ? word(l.says) : 'All')
  if (typeof v === 'number') return num(v) + (l.form?.unit ? ' ' + l.form.unit : '')
  if (typeof v === 'boolean') return v ? 'Yes' : 'No'
  if (v && typeof v === 'object' && !Array.isArray(v) && l.form?.control !== 'pairs') return Object.entries(v).slice(0, 4).map(([k, x]) => `${word(k.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase())}: ${x !== null && typeof x === 'object' ? 'its own' : typeof x === 'string' && x ? x : say(x).toLowerCase()}`).join(', ') + (Object.keys(v).length > 4 ? ' and more' : '')
  return say(v, l.form as Parameters<typeof say>[1])
}
/** "From 0 to 5 m, in steps of 0.1 m." */
export function sayLimits(f: ControlLine['form']): string {
  if (!f || (f.control !== 'number' && f.control !== 'slider')) return ''
  const u = f.unit ? ' ' + f.unit : '', { min, max, step } = f
  const ends = min !== undefined && max !== undefined ? `From ${num(min)} to ${num(max)}${u}` : min !== undefined ? `At least ${num(min)}${u}` : max !== undefined ? `At most ${num(max)}${u}` : ''
  return [ends, step ? `${ends ? 'in' : 'In'} steps of ${num(step)}${u}` : ''].filter(Boolean).join(', ') + (ends || step ? '.' : '')
}
