/** The table of a type as a file, and back: which cells differ becomes a list of changes to look at before anything is kept. */
import { fieldAt, once } from './fields'
import { applies, at, readNumber, same } from './value'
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
  row: RecordRow
  field: Field
  before: Json | undefined
  after: Json | undefined
}
export function compare(t: ContentType, sheet: readonly (readonly string[])[], rows: readonly RecordRow[]): { found: Difference[]; wrong: string[] } {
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
    if (!row) return void wrong.push(`Line ${n + 2}: there is no record “${line[id]}”.`)
    cols.forEach((c, i) => {
      if (!c || line[i] === undefined) return
      const f = fieldAt(t, c.path, row.item) ?? c
      const before = at(row.item, f.path) as Json | undefined
      if (line[i] === cellOf(before, f) || !applies(f, row.item)) return
      const v = readCell(line[i], f)
      if ('wrong' in v) return void wrong.push(`Line ${n + 2}, ${f.label}: ${v.wrong}`)
      if (!same(before ?? undefined, v.value)) found.push({ row, field: f, before, after: v.value })
    })
  })
  return { found, wrong }
}
