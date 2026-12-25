/** The table of a type as a file, and back: which cells differ becomes a list of changes to look at before anything is kept. */
import { fieldAt, once } from './fields'
import { applies, at, isEmpty, readNumber, same, withAt } from './value'
import type { ContentType, Field } from '../../shared/manifest'
import type { Json, RecordRow } from '../../shared/types'

/** Fields that fit into one cell. */
export const inCell = (f: Field) => !f.readOnly && !f.path.includes('[]') && !f.path.includes('*') && !['list', 'json', 'pairs', 'point'].includes(f.control)
export const cellOf = (v: unknown, f: Field): string => (v === undefined || v === null ? '' : f.control === 'lines' && Array.isArray(v) ? v.join('\n') : typeof v === 'boolean' ? (v ? 'yes' : 'no') : typeof v === 'object' ? JSON.stringify(v) : String(v))

export function readCell(s: string, f: Field): { value: Json | undefined } | { wrong: string } {
  const t = s.trim()
  if (!t) return { value: undefined }
  if (f.control === 'number' || f.control === 'slider') {
    const n = readNumber(t, f)
    return n.wrong ? { wrong: n.wrong } : { value: n.value }
  }
  if (f.control === 'switch') return /^(yes|true|1)$/i.test(t) ? { value: true } : /^(no|false|0)$/i.test(t) ? { value: false } : { wrong: 'Write yes or no.' }
  if (f.control === 'choice') {
    const o = f.options?.find((x) => String(x.value) === t) ?? f.options?.find((x) => x.label.toLowerCase() === t.toLowerCase())
    return o ? { value: o.value } : { wrong: `“${t}” is not one of the choices.` }
  }
  if (f.control === 'lines') return { value: s.split(/\r?\n/).map((x) => x.trim()).filter(Boolean) }
  if (f.maxLength && s.length > f.maxLength) return { wrong: `At most ${f.maxLength} letters.` }
  return { value: s }
}
export const sheetOf = (t: ContentType, rows: readonly RecordRow[]): string[][] => {
  const f = once(t.fields.filter(inCell))
  return [['id', 'exhibition', ...f.map((x) => x.path)], ['', '', ...f.map((x) => x.label)], ...rows.map((r) => [r.id, r.exhibition ?? '', ...f.map((x) => cellOf(at(r.item, x.path), fieldAt(t, x.path, r.item) ?? x))])]
}
export interface Difference {
  /** Of the file, counted as a spreadsheet does. */
  line?: number
  row: RecordRow
  field: Field
  before: Json | undefined
  after: Json | undefined
}
export function compare(t: ContentType, sheet: readonly (readonly string[])[], rows: readonly RecordRow[], /** Lines of records that are not there yet are read by `news`. */ news = false): { found: Difference[]; wrong: string[] } {
  const [head, ...body] = sheet
  const wrong: string[] = []
  const found: Difference[] = []
  const id = head?.indexOf('id') ?? -1
  if (id < 0) return { found, wrong: ['The first line must have a column called “id”. Export the table first and change that file.'] }
  const ex = head.indexOf('exhibition')
  const cols = head.map((h) => t.fields.find((f) => f.path === h && inCell(f)))
  const strange = head.filter((h, i) => h && i !== id && i !== ex && !cols[i])
  if (strange.length) wrong.push(`Left out, because this kind has no such field: ${strange.join(', ')}.`)
  body.forEach((line, n) => {
    if (!line[id]?.trim()) return // the line with the names
    const row = rows.find((r) => r.id === line[id].trim() && (ex < 0 || !line[ex]?.trim() || r.exhibition === line[ex].trim()))
    if (!row && news) return
    if (!row) return void wrong.push(`Line ${n + 2}: there is no record “${line[id]}”.`)
    cols.forEach((c, i) => {
      if (!c || line[i] === undefined) return
      const f = fieldAt(t, c.path, row.item) ?? c
      const before = at(row.item, f.path) as Json | undefined
      if (line[i] === cellOf(before, f) || !applies(f, row.item)) return
      const v = readCell(line[i], f)
      if ('wrong' in v) return void wrong.push(`Line ${n + 2}, ${f.label}: ${v.wrong}`)
      if (!same(before ?? undefined, v.value)) found.push({ line: n + 2, row, field: f, before, after: v.value })
    })
  })
  return { found, wrong }
}

/** A title as a short name for addresses. */
export const slug = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80)
/** What a file holds, line by line: every line that was read is new, changed, the same or refused. */
export interface Tally { read: number; made: number; changed: number; same: number; refused: number; /** Changed or new, with a field that was left out. */ partly: number }
export function tally(t: ContentType, sheet: readonly (readonly string[])[], a: { found: Difference[]; wrong: string[] }, b: { made: Fresh[]; wrong: string[] }): Tally {
  const [head = [], ...body] = sheet
  const read = body.filter((l) => l.some((x) => x.trim()) && !namesLine(t, head, l)).length
  if (!head.includes('id')) return { read, made: 0, changed: 0, same: 0, refused: read, partly: 0 }
  const bad = new Set([...a.wrong, ...b.wrong].flatMap((w) => { const n = /^Line (\d+)/.exec(w); return n ? [Number(n[1])] : [] }))
  const took = new Set([...a.found, ...b.made].flatMap((x) => (x.line ? [x.line] : [])))
  const made = b.made.length, changed = new Set(a.found.map((x) => x.line)).size, partly = [...bad].filter((n) => took.has(n)).length, refused = bad.size - partly
  return { read, made, changed, same: read - made - changed - refused, refused, partly }
}
/** The second line of an exported table has the names of the fields. */
const namesLine = (t: ContentType, head: readonly string[], line: readonly string[]) => !line[head.indexOf('id')]?.trim() && head.every((h, i) => { const c = t.fields.find((f) => f.path === h && f.path !== 'id' && inCell(f)); return !c || line[i] === c.label || line[i] === undefined })
export interface Fresh { line?: number;  id: string; exhibition: string; title: string; item: Json }
/** Lines whose id nobody has yet, or that have a title and no id: records to be made, each with what the museum asks of it. */
export function news(t: ContentType, sheet: readonly (readonly string[])[], rows: readonly RecordRow[]): { made: Fresh[]; wrong: string[] } {
  const [head = [], ...body] = sheet, made: Fresh[] = [], wrong: string[] = []
  const id = head.indexOf('id'), ex = head.indexOf('exhibition'), titlePath = t.titlePath ?? 'title', title = head.indexOf(titlePath)
  if (id < 0) return { made, wrong }
  const cols = head.map((h) => t.fields.find((f) => f.path === h && f.path !== 'id' && inCell(f)))
  const taken = new Set(rows.map((r) => r.id))
  body.forEach((line, n) => {
    const own = line[id]?.trim() ?? '', name = title < 0 ? '' : (line[title]?.trim() ?? ''), of = ex < 0 ? '' : (line[ex]?.trim() ?? '')
    if (!line.some((x) => x.trim()) || namesLine(t, head, line) || (own && rows.some((r) => r.id === own && (!of || r.exhibition === of)))) return
    const say = (text: string) => void wrong.push(`Line ${n + 2}, new: ${text}`)
    if (!t.many) return say('nothing of this kind can be added.')
    if (!own && !name) return say('it has neither an id nor a title.')
    if (own && made.some((x) => x.id === own && x.exhibition === of)) return say(`“${own}” stands in the file twice.`)
    let short = own || slug(name)
    if (!own) for (let i = 2; taken.has(short); i++) short = `${slug(name)}-${i}`
    if (!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(short)) return say(`“${short || name}” cannot be a short name: letters without accents, numbers, “-”, “_” and “.”.`)
    if (!name) return say('it has no title.')
    let item: Record<string, unknown> = { ...(t.blank as Record<string, unknown>) }, bad = false
    // what says which kind of thing it is comes first: other fields depend on it
    const order = cols.map((c, i) => ({ c, i })).filter((x): x is { c: Field; i: number } => !!x.c && !!line[x.i]?.trim()).sort((a, b) => Number(!!a.c.when) - Number(!!b.c.when))
    for (const { c, i } of order) {
      const f = fieldAt(t, c.path, item) ?? c
      if (!applies(f, item)) continue
      const v = readCell(line[i], f)
      if ('wrong' in v) { bad = true; say(`${f.label}: ${v.wrong}`) } else item = withAt(item, f.path, v.value)
    }
    const lacks = t.fields.find((f) => f.required && f.path !== 'id' && !f.readOnly && !f.path.includes('[]') && !f.path.includes('*') && applies(f, item) && isEmpty(at(item, f.path)))
    if (lacks) return say(`“${name}” needs: ${lacks.label}.`)
    if (bad) return
    taken.add(short)
    made.push({ line: n + 2, id: short, exhibition: of, title: name, item: item as Json })
  })
  return { made, wrong }
}

/** Ways to change many at once: one value for all, words found and replaced, a number added or multiplied. */
export type How = 'set' | 'find' | 'add' | 'times'
export const waysOf = (f: Field): { value: How; label: string }[] => [{ value: 'set', label: 'One value for all' }, ...(f.control === 'text' || f.control === 'longtext' ? [{ value: 'find' as const, label: 'Find and replace' }] : []), ...(f.control === 'number' || f.control === 'slider' ? [{ value: 'add' as const, label: 'Add' }, { value: 'times' as const, label: 'Multiply' }] : [])]
/** undefined: this record has nothing to change here. A number stops at the limits of its field. */
export function reckon(how: Exclude<How, 'set'>, was: Json | undefined, find: string, by: Json | undefined, f: Field): Json | undefined {
  if (how === 'find') return typeof was === 'string' && find && was.includes(find) ? was.split(find).join(typeof by === 'string' ? by : '') : undefined
  if (typeof was !== 'number' || typeof by !== 'number') return undefined
  const n = Number((how === 'add' ? was + by : was * by).toFixed(6))
  return Math.min(f.max ?? n, Math.max(f.min ?? n, n))
}
