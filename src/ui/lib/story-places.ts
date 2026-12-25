/** The fields of a record in which a maker's words can stand. */
import type { ContentType, Field, Manifest } from '../../shared/manifest'
import { inLanguage } from './value'

export const plain = (f: Field) => !/\[\]|\*/.test(f.path) && !f.readOnly && !f.staffOnly
/** Where words may stand, first those in the language of the story. */
export function placesFor(m: Pick<Manifest, 'languages'>, t: ContentType, lang: string): { value: string; label: string }[] {
  const f = t.fields.filter((x) => plain(x) && ['longtext', 'text'].includes(x.control) && x.path !== t.titlePath).sort((a, b) => Number(b.control === 'longtext') - Number(a.control === 'longtext')), name = m.languages.find((l) => l.id === lang)?.name ?? lang, base = m.languages.find((l) => l.id === 'en')?.id ?? m.languages[0]?.id
  return f.filter((x) => lang === base || x.translations?.languages.includes(lang)).map((x) => (lang === base ? { value: x.path, label: x.label } : { value: inLanguage(x.translations!.path, lang), label: `${x.label}, ${name}` }))
}
