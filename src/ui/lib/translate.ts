/** The words of a museum in one language, as a file for a translator, and back. One line a text. */
import type { ContentType, Field, Manifest } from '../../shared/manifest'
import type { RecordRow } from '../../shared/types'
import { at, inLanguage } from './value'

export const worded = (t: ContentType): Field[] => t.fields.filter((f) => f.translations && !f.path.includes('[]') && !f.path.includes('*'))
/** Which one to begin with, where nobody has chosen: Hindi, which most of them read; else the first of the list. */
export const firstLang = <L extends { id: string }>(langs: readonly L[]) => langs.find((l) => l.id === 'hi') ?? langs[0]
export const hasWords = (m: Manifest) => m.types.filter((t) => worded(t).length)
export const HEAD = ['type', 'exhibition', 'id', 'path', 'what', 'English', 'translation']
const text = (v: unknown) => (typeof v === 'string' ? v : '')

export function wordsOut(t: ContentType, rows: readonly RecordRow[], lang: string, missing: boolean): string[][] {
  return rows.flatMap((r) =>
    worded(t)
      .filter((f) => f.translations?.languages.includes(lang) && text(at(r.item, f.path)))
      .map((f) => ({ f, now: text(at(r.item, inLanguage(f.translations!.path, lang))) }))
      .filter((x) => !missing || !x.now)
      .map(({ f, now }) => [t.id, r.exhibition ?? '', r.id, f.path, f.label, text(at(r.item, f.path)), now]),
  )
}
export interface Word {
  row: RecordRow
  field: Field
  path: string
  before: string
  after: string
}
/** Empty lines are left alone: a translator who did not get to them takes nothing away. */
export function wordsIn(m: Manifest, sheet: readonly (readonly string[])[], rows: readonly RecordRow[], lang: string): { found: Word[]; wrong: string[] } {
  const found: Word[] = []
  const wrong: string[] = []
  const col = (n: string) => sheet[0]?.indexOf(n) ?? -1
  const [type, ex, id, p, en, tr] = ['type', 'exhibition', 'id', 'path', 'English', 'translation'].map(col)
  if ([type, id, p, tr].some((c) => c < 0)) return { found, wrong: ['This is not a file that was exported here: a column is missing.'] }
  sheet.slice(1).forEach((l, n) => {
    const after = (l[tr] ?? '').trim()
    if (!after) return
    const t = m.types.find((x) => x.id === l[type])
    const f = t && worded(t).find((x) => x.path === l[p])
    const row = rows.find((r) => r.type === l[type] && r.id === l[id] && (ex < 0 || !l[ex] || r.exhibition === l[ex]))
    if (!f || !row || !f.translations?.languages.includes(lang)) return void wrong.push(`Line ${n + 2}: this text is not in the museum any more.`)
    if (en >= 0 && l[en] !== undefined && l[en] !== text(at(row.item, f.path))) wrong.push(`Line ${n + 2}: the English of “${row.title}” has changed since the export. Look at it again.`)
    if (f.maxLength && after.length > f.maxLength) return void wrong.push(`Line ${n + 2}: at most ${f.maxLength} letters.`)
    const path = inLanguage(f.translations.path, lang)
    const before = text(at(row.item, path))
    if (before !== after) found.push({ row, field: f, path, before, after })
  })
  return { found, wrong }
}
