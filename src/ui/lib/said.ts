/** What the museum's check says, sorted for a person: what belongs to these changes, and the rest by kind instead of by record. */
import type { Manifest, Problem } from '../../shared/manifest'
import type { Change } from '../../shared/types'
import { at } from './value'

const here = (p: Problem, c: Pick<Change, 'item' | 'type'>) => c.item === p.on && (!p.type || p.type === c.type)
export const atPlace = (p: Problem, c: Pick<Change, 'item' | 'type' | 'path'>) => here(p, c) && (!p.field || !c.path || p.field.split('[')[0] === c.path.split('[')[0])
/** `near`: blocks, speaks of a changed record, or of no record at all (a way that is closed). `far`: other records, which are no worse than before. */
export function sorted(problems: readonly Problem[], changes: readonly Pick<Change, 'item' | 'type' | 'path'>[]): { near: Problem[]; far: Problem[] } {
  const near: Problem[] = [], far: Problem[] = []
  for (const p of problems) if (p.level === 'block' || !p.type || changes.some((c) => here(p, c))) near.push(p)
  else far.push(p)
  return { near, far }
}
/** Worth a second press: a warning about the very place that was changed, or about no single record. */
export const warnsOf = (problems: readonly Problem[], changes: readonly Pick<Change, 'item' | 'type' | 'path'>[]) => problems.filter((p) => p.level === 'warn' && (!p.type || (p.field && changes.some((c) => atPlace(p, c)))))
/** The same thing said of many records, once: "Hindi: 5 of 8 texts missing" and "Hindi: 2 of 3 texts missing" are one kind. */
export function byKind(problems: readonly Problem[]): { key: string; says: string; level: Problem['level']; of: Problem[] }[] {
  const kinds = new Map<string, Problem[]>()
  for (const p of problems) {
    const k = p.level + p.message.replace(/\d+ of \d+ /g, '').replace(/\d+/g, '#')
    kinds.set(k, [...(kinds.get(k) ?? []), p])
  }
  return [...kinds].map(([key, of]) => ({ key, of, level: of[0].level, says: of.every((p) => p.message === of[0].message) ? of[0].message : of[0].message.replace(/\d+ of \d+ /g, '') })).sort((a, b) => Number(b.level === 'block') - Number(a.level === 'block') || b.of.length - a.of.length)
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
