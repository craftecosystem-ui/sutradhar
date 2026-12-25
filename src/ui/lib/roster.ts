/** Reading a list of people that was pasted, and writing the roster as a file. */
import type { PersonRow, Role } from '../../shared/types'

export interface Line {
  pattern: string
  name?: string
  /** A role named in the list goes before the one chosen for all. */
  role?: string
}
/** The cells of one line: a table copied from a sheet has tabs, a CSV commas or semicolons, and may have quotes. */
function cells(line: string): string[] {
  const cut = line.includes('\t') ? '\t' : line.includes(';') ? ';' : ',', out: string[] = []
  let cell = '', quoted = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') cell += line[++i]
      else if (c === '"') quoted = false
      else cell += c
    } else if (c === '"') quoted = true
    else if (c === cut) {
      out.push(cell)
      cell = ''
    } else cell += c
  }
  return [...out, cell].map((x) => x.trim())
}
const HAS = /[^\s<>()"',;]*@[^\s<>()"',;]+/g
/**
 * "a@example.org", "Asha Rao <a@example.org>", several in a line, or rows of a table in which one cell is the address, one may be a name
 * and one a role. A line without an address is given back as it is, so that the check says so; the head of a table is left out.
 */
export function readList(text: string, roles: readonly Pick<Role, 'id' | 'name'>[] = []): Line[] {
  const out: Line[] = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    const found = line.match(HAS) ?? []
    if (!found.length) {
      if (!/^["']?(name|e-?mail|address|person)\b/i.test(line)) out.push({ pattern: line })
      continue
    }
    if (found.length > 1) {
      out.push(...found.map((f) => ({ pattern: f.toLowerCase() })))
      continue
    }
    const one: Line = { pattern: (found[0] ?? line).toLowerCase() }
    for (const c of cells(line)) {
      const rest = c.replace(HAS, '').replace(/[<>()"]/g, '').trim(), role = roles.find((r) => [r.id, r.name.toLowerCase()].includes(rest.toLowerCase()))
      if (role) one.role = role.id
      else if (rest && !one.name) one.name = rest
    }
    out.push(one)
  }
  return out
}
/** A cell that begins like a sum would be worked out by a sheet that opens the file; the sign before it stops that. */
const cell = (v: string | number | null | undefined) => {
  const s = String(v ?? '')
  return `"${(/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replaceAll('"', '""')}"`
}
export function toCsv(people: readonly PersonRow[], roles: readonly Pick<Role, 'id' | 'name'>[], museum: (id: string) => string): string {
  const role = (id: string) => roles.find((r) => r.id === id)?.name ?? id
  const rows = people.map((p) => [p.pattern, p.name, p.state, rolesOf(p).map(([m, r]) => `${role(r)} in ${museum(m)}`).join('; '), p.ends, p.lastSeen, p.addedBy, p.addedAt, p.why, p.note])
  return '\ufeff' + [['address', 'name', 'state', 'roles', 'until', 'last here', 'added by', 'added', 'their words', 'note'], ...rows].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n'
}
/** Every role somebody has of their own, the one in every museum first. */
export const rolesOf = (p: PersonRow): [string, string][] => (p.fixed ? [['*', 'owner']] : [...Object.entries(p.grants).sort(([a], [b]) => (a === '*' ? -1 : b === '*' ? 1 : a.localeCompare(b))), ...(p.shared && !p.grants['*'] ? [['*', p.shared] as [string, string]] : [])])

export type View = 'all' | 'active' | 'suspended' | 'refused' | 'ended' | 'guests' | 'never'
export const VIEWS: { value: View; label: string }[] = [
  { value: 'all', label: 'Everybody' },
  { value: 'active', label: 'Active' },
  { value: 'guests', label: 'Guests with an end' },
  { value: 'never', label: 'Not here yet' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'ended', label: 'Time is over' },
  { value: 'refused', label: 'Refused' },
]
export function shown(all: readonly PersonRow[], f: { words: string; view: View; museum: string; role: string }): PersonRow[] {
  const w = f.words.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return all.filter((p) => {
    const roles = rolesOf(p), text = `${p.name ?? ''} ${p.pattern} ${p.note} ${p.why} ${p.addedBy ?? ''}`.toLowerCase()
    return (
      p.state !== 'waiting' && w.every((x) => text.includes(x)) &&
      (f.view === 'all' || (f.view === 'guests' ? !!p.ends && p.state === 'active' : f.view === 'never' ? !p.known && !p.pattern.startsWith('@') && p.state === 'active' : p.state === f.view)) &&
      (!f.museum || roles.some(([m]) => m === f.museum || m === '*')) && (!f.role || roles.some(([, r]) => r === f.role))
    )
  })
}
