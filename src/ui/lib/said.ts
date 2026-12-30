/** What the museum's check says, sorted for a person: what belongs to these changes, and the rest by kind instead of by record. */
import type { ContentType, Field, Manifest, Problem } from '../../shared/manifest'
import type { Change } from '../../shared/types'
import { at, say } from './value'

const here = (p: Problem, c: Pick<Change, 'item' | 'type'>) => c.item === p.on && (!p.type || p.type === c.type)
export const atPlace = (p: Problem, c: Pick<Change, 'item' | 'type' | 'path'>) => here(p, c) && (!p.field || !c.path || p.field.split('[')[0] === c.path.split('[')[0])
type Touched = Pick<Change, 'item' | 'type' | 'path'> & Partial<Pick<Change, 'before' | 'after'>>
/** That a text lacks its translation concerns a change of words, or a whole record; not one that only moves the thing. */
const ofWords = (p: Problem, c: Touched) => !p.field?.startsWith('i18n.') || !c.path || typeof c.before === 'string' || typeof c.after === 'string'
/** `near`: blocks, speaks of a changed record, or of no record at all (a way that is closed). `far`: other records, which are no worse than before. */
export function sorted(problems: readonly Problem[], changes: readonly Touched[]): { near: Problem[]; far: Problem[] } {
  const near: Problem[] = [], far: Problem[] = []
  for (const p of problems) if (p.level === 'block' || !p.type || changes.some((c) => here(p, c) && ofWords(p, c))) near.push(p)
  else far.push(p)
  return { near, far }
}
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const differ = (a: unknown, b: unknown) => JSON.stringify(a ?? null) !== JSON.stringify(b ?? null)
type Whole = Pick<Change, 'item' | 'type' | 'path'> & Partial<Pick<Change, 'op' | 'before' | 'after'>>
/** An older version put back over the one on show: which of its fields become other than they are. Null when there is nothing to compare. */
export function putBack(c: Pick<Whole, 'op' | 'before' | 'after'>, t: Pick<ContentType, 'fields'> | undefined): { label: string; before: string; after: string }[] | null {
  if (c.op !== 'restore' || !t || !isRecord(c.before) || !isRecord(c.after)) return null
  const { before, after } = c, seen = new Set<string>(), out: { label: string; before: string; after: string }[] = []
  for (const f of t.fields as readonly Field[]) {
    if (/\[|\{/.test(f.path) || seen.has(f.path) || !differ(at(before, f.path), at(after, f.path))) continue
    seen.add(f.path)
    out.push({ label: f.label, before: say(at(before, f.path), f), after: say(at(after, f.path), f) })
  }
  if (differ(before.i18n, after.i18n)) out.push({ label: 'Words in other languages', before: 'As they are', after: 'As they were' })
  return out.length ? out : null
}
/** A whole record put back is asked about only where it becomes other than what is on show. */
const moved = (p: Problem, c: Whole) => {
  if (c.path || c.op !== 'restore' || !p.field || !isRecord(c.before) || !isRecord(c.after)) return true
  const root = p.field.split(/[.[]/)[0]
  return differ(c.before[root], c.after[root])
}
/** Worth a second press: a warning about the very place that was changed, or about no single record. */
export const warnsOf = (problems: readonly Problem[], changes: readonly Whole[]) => problems.filter((p) => p.level === 'warn' && (!p.type || (p.field && changes.some((c) => atPlace(p, c) && moved(p, c)))))
/** The same thing said of many records, once: "Hindi: 5 of 8 texts missing" and "Hindi: 2 of 3 texts missing" are one kind. */
export function byKind(problems: readonly Problem[]): { key: string; says: string; level: Problem['level']; of: Problem[] }[] {
  const kinds = new Map<string, Problem[]>()
  for (const p of problems) {
    const k = p.level + p.message.replace(/\d+ of \d+ texts? /g, 'texts ').replace(/\d+/g, '#')
    kinds.set(k, [...(kinds.get(k) ?? []), p])
  }
  return [...kinds].map(([key, of]) => ({ key, of, level: of[0].level, says: of.every((p) => p.message === of[0].message) ? of[0].message : of[0].message.replace(/\d+ of \d+ texts? /g, 'texts ').replace(/\d+ of \d+ /g, '') })).sort((a, b) => Number(b.level === 'block') - Number(a.level === 'block') || b.of.length - a.of.length)
}
/** A record that only keeps the place of one that is still to come (the museums mark it `placeholder`). */
export const isStandIn = (r: unknown) => typeof r === 'object' && r !== null && (r as { placeholder?: unknown }).placeholder === true
/** Works that name a maker, block or work of which only the place is kept. `records`: what is there, by type. */
export function standIns(m: Pick<Manifest, 'types'>, records: Record<string, { id: string; item: unknown }[]>): Problem[] {
  return m.types.flatMap((t) => t.fields.filter((f) => f.control === 'item' && f.to && !f.path.includes('[]')).flatMap((f) => {
    const to = m.types.find((x) => x.id === f.to), kept = new Set((records[f.to as string] ?? []).filter((r) => isStandIn(r.item)).map((r) => r.id))
    return kept.size ? (records[t.id] ?? []).filter((r) => kept.has(String(at(r.item, f.path) ?? ''))).map((r) => ({ level: 'warn' as const, type: t.id, on: r.id, field: f.path, message: `No ${(to?.name ?? 'record').toLowerCase()} yet` })) : []
  }))
}
