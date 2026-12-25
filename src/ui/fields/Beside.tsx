'use client'
/** A text and the same text in another language, one beside the other where there is room, else one under the other. */
import { useState, type ReactNode } from 'react'
import type { ContentType, Field, Language, Manifest } from '../../shared/manifest'
import { Pill } from '../controls/Select'
import { firstLang } from '../lib/translate'
import { inLanguage } from '../lib/value'

const key = (museum: string) => `sutradhar:beside:${museum}`
export const besideOf = (m: Manifest, t: ContentType): Language[] => m.languages.filter((l) => l.id !== 'en' && t.fields.some((f) => f.translations?.languages.includes(l.id)))
/** The language somebody works in stays, on this computer. To begin with, Hindi, or the museum's first one. */
export function useBeside(museum: string, m: Manifest, t: ContentType) {
  const langs = besideOf(m, t)
  const [id, setId] = useState(() => { try { return localStorage.getItem(key(museum)) } catch { return null } })
  const pick = (v: string) => { setId(v); try { localStorage.setItem(key(museum), v) } catch { /* for this visit only */ } }
  return { langs, lang: id === '' ? undefined : (langs.find((l) => l.id === id) ?? firstLang(langs)), pick }
}
export const PickBeside = ({ langs, lang, pick }: ReturnType<typeof useBeside>) => (langs.length ? <div><Pill label="Beside English" empty="No other language" search={langs.length > 8} value={lang?.id ?? ''} options={langs.map((l) => ({ value: l.id, label: l.name }))} onPick={pick} /></div> : null)
/** The field of the other language; undefined where this one is the same in all of them. */
export const inOther = (f: Field, l: Language | undefined): Field | undefined => (l && f.translations?.languages.includes(l.id) ? { ...f, path: inLanguage(f.translations.path, l.id), label: `${f.label}, ${l.name}`, required: false, help: undefined, inherited: undefined, translations: undefined } : undefined)
export const Two = ({ children, other }: { children: ReactNode; other: ReactNode }) => (other ? <div className="beside2">{children}{other}</div> : <>{children}</>)
