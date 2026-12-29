/**
 * The checks of a museum made here, which has no program and so no rules of its own: they are read from its description.
 * Like a museum's own gate it takes only what the description names, so nothing is stored that no screen can show.
 */
import 'server-only'
import { createHash } from 'node:crypto'
import type { ContentType, Field, Gate, Item, Manifest, Problem, Refusal } from '@/shared/manifest'
import { getAt, placeOf, stable, stepsOf, titleOf } from './paths'

const refuse = (field: string, message: string): never => { throw Object.assign(new Error(message), { refusal: { field, message } satisfies Refusal }) }
const isGroup = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const empty = (v: unknown) => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)
const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const ID = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/

function value(m: Manifest, f: Field, v: unknown, at: string, translation: boolean) {
  const say = (s: string) => refuse(at, `${f.label}: ${s}`), within = (n: number) => { if ((f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max)) say(f.min !== undefined && f.max !== undefined ? `from ${f.min} to ${f.max}${f.unit ? ` ${f.unit}` : ''}.` : f.min !== undefined ? `at least ${f.min}.` : `at most ${f.max}.`) }
  const c = translation && f.control !== 'lines' ? 'text' : f.control
  switch (c) {
    case 'number': case 'slider': if (!num(v)) return say('a number.'); return within(v)
    case 'switch': if (typeof v !== 'boolean') say('yes or no.'); return
    case 'choice': if (v !== '' && !f.options?.some((o) => o.value === v)) say(`one of ${f.options?.map((o) => o.label).join(', ') ?? 'nothing: it has no choices yet'}.`); return
    case 'point': if (!Array.isArray(v) || v.length !== 3 || !v.every(num)) say('three numbers.'); return
    case 'spot': if (!Array.isArray(v) || v.length !== 2 || !v.every((x) => num(x) && x >= 0 && x <= 1)) say('two numbers from 0 to 1.'); return
    case 'lines': if (!Array.isArray(v) || v.length > 500 || v.some((x) => typeof x !== 'string' || x.length > (f.maxLength ?? 2000))) say('a list of short texts.'); return
    case 'pairs': if (!isGroup(v) || Object.values(v).some((x) => typeof x !== 'string')) say('names with a text each.'); return
    case 'json': return
    default: break
  }
  if (typeof v !== 'string') return say('a text.')
  if (v.length > (f.maxLength ?? 20_000)) return say(`at most ${f.maxLength ?? 20_000} letters.`)
  if (!v || translation) return
  if (c === 'colour' && !/^#[0-9a-f]{6}$/i.test(v)) say('a colour, like #a1b2c3.')
  if (c === 'date' && (!/^\d{4}-\d\d-\d\d$/.test(v) || Number.isNaN(Date.parse(v)))) say('a day, like 2027-01-31.')
  if (c === 'file' && !v.startsWith('/') && !(URL.canParse(v) && /^https:$/.test(new URL(v).protocol))) say('an address that begins with https:// or /.')
  if (c === 'stand' && !m.stands.some((s) => s.id === v)) say('there is no such place in this museum.')
  if (c === 'room' && !m.rooms.some((r) => r.id === v)) say('there is no such room in this museum.')
}
function walk(m: Manifest, t: ContentType, v: unknown, at: string) {
  const p = at && stepsOf(at) ? placeOf(t, at) : null
  if (p && p.field.control !== 'list') return value(m, p.field, v, at, p.translation)
  if (Array.isArray(v)) {
    if (!p) return refuse(at, `“${at}” is not a field of ${t.plural}.`)
    if (v.length > 1000) return refuse(at, `${p.field.label}: at most 1000 entries.`)
    return v.forEach((x, i) => { if (!isGroup(x)) refuse(`${at}[${i}]`, `${p.field.label}: every entry is a group.`); walk(m, t, x, `${at}[${i}]`) })
  }
  if (!isGroup(v)) return refuse(at, `“${at}” is not a field of ${t.plural}.`)
  for (const [k, x] of Object.entries(v)) if (at || k !== 'id') walk(m, t, x, at ? `${at}.${k}` : k)
}
/** Without the keys that say nothing. */
const tidy = (v: unknown): unknown => (Array.isArray(v) ? v.map(tidy) : isGroup(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined && x !== null).map(([k, x]) => [k, tidy(x)])) : v)

export function plainGate(m: Manifest): Gate {
  const by = new Map(m.types.map((t) => [t.id, t]))
  return {
    about: { museum: m.id, commit: createHash('sha256').update(stable(m)).digest('hex') },
    types: [...by.keys()],
    normalise(type, item) {
      const t = by.get(type)
      if (!t) throw new Error(`${m.id} has no type “${type}”`)
      if (!isGroup(item)) return refuse('', 'A record is a group of fields.')
      const id = t.many ? item.id : t.id
      if (typeof id !== 'string' || !ID.test(id)) return refuse('id', 'An id has letters, digits, “-”, “_” and “.”, and at most 100 of them.')
      const next = { ...(tidy(item) as object), id } as Item
      if (JSON.stringify(next).length > 500_000) return refuse('', 'This record is too long.')
      // where a path has several fields, the one that holds for this record comes first
      const holds = (f: Field) => !f.when || f.when.in.includes(getAt(next, f.when.path) as string)
      walk(m, { ...t, fields: [...t.fields.filter(holds), ...t.fields.filter((f) => !holds(f))] }, next, '')
      return next
    },
    check(content) {
      const out: Problem[] = [], stands = new Map<string, string>()
      for (const t of m.types) for (const r of content[t.id] ?? []) {
        const tell = (level: Problem['level'], field: string, message: string) => out.push({ level, on: r.id, type: t.id, field, message })
        for (const f of t.fields) {
          if (f.path.includes('*') || (f.when && !f.when.in.includes(getAt(r, f.when.path) as string))) continue
          for (const [at, v] of each(r, f.path)) {
            if (empty(v)) { if (f.required) tell('block', at, `${f.label} is empty.`); continue }
            if (f.control === 'item' && f.to && !(content[f.to] ?? []).some((x) => x.id === v)) tell('block', at, `${f.label}: “${String(v)}” does not exist, or is not published.`)
          }
        }
        const s = t.standPath ? getAt(r, t.standPath) : undefined
        if (typeof s === 'string' && s) {
          const other = stands.get(s), stand = m.stands.find((x) => x.id === s)
          if (other !== undefined) tell('warn', t.standPath!, `“${other}” stands in the same place.`)
          if (stand && !stand.fits.includes(t.id)) tell('warn', t.standPath!, `${t.plural} are not meant for this place.`)
          stands.set(s, titleOf(t, r, r.id))
        }
      }
      return out
    },
  }
}
/** Every place of a field in a record: "stops[].title" → stops[0].title, stops[1].title … */
function each(r: Item, path: string): [string, unknown][] {
  const i = path.indexOf('[]')
  if (i < 0) return [[path, getAt(r, path)]]
  const list = getAt(r, path.slice(0, i))
  return Array.isArray(list) ? list.flatMap((_, n) => each(r, `${path.slice(0, i)}[${n}]${path.slice(i + 2)}`)) : []
}
