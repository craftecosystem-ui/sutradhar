/** The words of a record and their translations, place by place: for the overview of what is missing, and for translators. */
import 'server-only'
import type { ContentType, Item } from '@/shared/manifest'
import { getAt } from '../../museum/paths'

/** One text of a record: where the English is, what it says, and where its translation belongs. */
export interface Words { path: string; label: string; english: string | string[]; to(lang: string): string; languages: string[] }

const filled = (v: unknown): v is string | string[] => (typeof v === 'string' ? v.trim() !== '' : Array.isArray(v) && v.length > 0 && v.every((x) => typeof x === 'string'))
/** "stops[].text" in a record with two stops: stops[0].text and stops[1].text, each with its numbers. */
function spots(item: Item, path: string): { path: string; n: number[] }[] {
  const [first, ...rest] = path.split('[]')
  let all = [{ path: first, n: [] as number[] }]
  for (const part of rest) all = all.flatMap((s) => { const l = getAt(item, s.path); return Array.isArray(l) ? l.map((_, i) => ({ path: `${s.path}[${i}]${part}`, n: [...s.n, i] })) : [] })
  return all
}
export function wordsOf(t: ContentType, item: Item): Words[] {
  return t.fields.flatMap((f) => {
    if (!f.translations || f.path.includes('*')) return []
    const { path: into, languages } = f.translations
    return spots(item, f.path).flatMap((s) => {
      const english = getAt(item, s.path)
      if (!filled(english)) return []
      return [{ path: s.path, label: f.label, english, languages, to: (lang: string) => { let i = 0; return into.replace('{lang}', lang).replace(/\[\]/g, () => `[${s.n[i++]}]`) } }]
    })
  })
}
export const translated = (item: Item, w: Words, lang: string) => { const v = getAt(item, w.to(lang)); return filled(v) ? v : null }
