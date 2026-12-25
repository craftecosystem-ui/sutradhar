/** Settings: those the manifest names, under their headings. What no museum reads is not shown (docs/PLAN.md lists it). */
import type { ContentType, Manifest, Setting } from '../../shared/manifest'
import { madeHere } from './shape'


export interface Heading {
  name: string
  settings: Setting[]
}
export function headings(m: Manifest): Heading[] {
  return [...new Set(m.settings.map((s) => s.heading))].map((name) => ({ name, settings: m.settings.filter((s) => s.heading === name) }))
}
/** Which record holds a setting. One of an exhibition, with no id given, is of the exhibition on show. */
export const holder = (m: Manifest, s: Pick<Setting, 'type' | 'item'>, t: ContentType): string | undefined => (!t.many ? t.id : (s.item ?? (t.store.table === 'exhibitions' ? (m.exhibitions.find((e) => e.isDefault) ?? m.exhibitions[0])?.id : undefined)))

/** The settings on the screen “Behaviour”; the words and colours of the pages stand on their own screen. */
export const behaves = (m: Manifest) => headings(m).filter((h) => !/look|words at the door|^welcome$/i.test(h.name))
/** Screens that would have nothing in them for this museum are left out of the list. */
export const empty = (m: Manifest | undefined, slug: string) => !!m && ((slug === 'behaviour' && !behaves(m).length) || (slug === 'films' && !m.walks.length) || (slug === 'everything' && madeHere(m)))
