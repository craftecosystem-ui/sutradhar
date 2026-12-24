import type { Manifest } from '../../shared/manifest'
import { inLanguage } from './value'
import { once } from './fields'

export interface Gap {
  type: string
  path: string
  name: string
  /** The title in this language. */
  lang?: string
}
/** What a visitor misses when it is empty: a picture, words for those who cannot see, a licence, the title in a language. */
export function gaps(m: Manifest): Gap[] {
  return m.types.filter((t) => t.many && !t.settingsOnly).flatMap((t) => {
    const f = once(t.fields)
    const own = f.filter((x) => !x.required && !x.when && (x.path === t.picturePath || /(^|\.)(alt|licen[cs]e|description)$/i.test(x.path))).map((x) => ({ type: t.id, path: x.path, name: `${t.plural} without: ${x.label.toLowerCase()}` }))
    const title = f.find((x) => x.path === t.titlePath)?.translations
    return [...own, ...(title?.languages ?? []).map((l) => ({ type: t.id, path: inLanguage(title!.path, l), lang: l, name: `${t.plural} without a title in ${m.languages.find((x) => x.id === l)?.name ?? l}` }))]
  })
}
