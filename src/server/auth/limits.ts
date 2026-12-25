/**
 * What one connection is kept to, beside its scopes: only some museums, some kinds of record, some languages. It is applied to
 * the rights themselves, so that lists, search and the log are as narrow as what may be changed.
 */
import 'server-only'
import type { ConnectChoices, ConnectionLimits, Right } from '@/shared/types'
import type { Q } from '../db'
import { bad } from '../errors'
import { museums } from '../museum/registry'
import type { Rights } from './access'

export const NONE: ConnectionLimits = { museums: null, types: null, langs: null }
/** As it stands in a row. What cannot be read lets nothing through. */
export function limitsOf(v: unknown): ConnectionLimits {
  if (v === null || v === undefined) return NONE
  const x = (typeof v === 'object' ? v : {}) as Record<string, unknown>, of = (k: string) => (x[k] === null ? null : Array.isArray(x[k]) ? (x[k] as unknown[]).filter((y): y is string => typeof y === 'string') : [])
  return { museums: of('museums'), types: of('types'), langs: of('langs'), ...('areas' in x ? { areas: of('areas') as ConnectionLimits['areas'] } : {}) }
}
/** A helper works while nobody looks: whatever its maker may do, it has no part in access, money or publishing. */
const FOR_HELPERS: Right[] = ['read', 'works', 'words', 'settings']
export function narrow(r: Rights, l: ConnectionLimits, helper: boolean): Rights {
  const keep = (x: Right[]) => (helper ? x.filter((y) => FOR_HELPERS.includes(y)) : x)
  if (!l.museums && !helper) return r
  return { ...r, everywhere: l.museums ? [] : keep(r.everywhere), in: (m) => { if (l.museums && !l.museums.includes(m)) return { role: null, rights: [], from: [] }; const a = r.in(m); return { ...a, rights: keep(a.rights) } } }
}

/** What this person can choose from: the museums they may see, with the kinds and languages of each. */
export async function choicesOf(q: Q, rights: Rights): Promise<ConnectChoices> {
  const all = (await museums(q)).filter((m) => rights.in(m.id).rights.includes('read') && m.manifest)
  const langs = new Map<string, string>()
  for (const m of all) for (const l of m.manifest!.languages) if (m.manifest!.types.some((t) => t.fields.some((f) => f.translations?.languages.includes(l.id)))) langs.set(l.id, l.name)
  return { museums: all.map((m) => ({ id: m.id, name: m.name, types: m.manifest!.types.map((t) => ({ id: t.id, name: t.name })) })), langs: [...langs].map(([id, name]) => ({ id, name })) }
}
/** Left out or null: no limit of that kind. */
export function readLimits(v: unknown, can: ConnectChoices): ConnectionLimits {
  if (v === undefined || v === null) return NONE
  if (typeof v !== 'object' || Array.isArray(v)) return bad('The limits cannot be read.', 'limits')
  const x = v as Record<string, unknown>, fault = Object.keys(x).find((k) => !(k in NONE))
  if (fault) return bad('There is no such limit.', `limits.${fault.slice(0, 40)}`)
  const of = (k: keyof ConnectionLimits, known: string[]) => { const y = x[k]; if (y === undefined || y === null) return null; return Array.isArray(y) && y.length && y.every((z) => typeof z === 'string' && known.includes(z)) ? [...new Set(y as string[])] : bad('Choose from what there is, at least one.', `limits.${k}`) }
  const chosen = of('museums', can.museums.map((m) => m.id))
  return { museums: chosen, types: of('types', can.museums.filter((m) => !chosen || chosen.includes(m.id)).flatMap((m) => m.types.map((t) => t.id))), langs: of('langs', can.langs.map((l) => l.id)) }
}
export const isNarrow = (l: ConnectionLimits) => !!(l.museums || l.types || l.langs)
