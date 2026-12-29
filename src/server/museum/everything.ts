/** Everything that can be changed in a museum, line by line: what holds at a place, where it comes from, what would hold without it. */
import 'server-only'
import { AREAS, offered, REACHES, type Line } from '@/shared/control'
import type { ContentType, Item } from '@/shared/manifest'
import { isScope, nearest, readScope, type At, type Row } from '@/shared/reach'
import type { Change, ControlLine, Controls, Json } from '@/shared/types'
import type { Call } from '../api/call'
import type { Route } from '../api/call'
import type { Q } from '../db'
import { bad, notReady } from '../errors'
import type { MuseumInfo } from './registry'
import { holds, ownValue, rightsFor, rowsOf, sayScope, VALUE, valuesOfMuseum, type ValueType } from './controls'
import { apply, baseOf, byRecord, keyOf, openChanges } from './drafts'
import { manyRoutes } from './many'
import { getAt, placeOf, stepsOf } from './paths'
import { placeSeen } from './records'
import { firstExhibition, readAll, readOne, type Stored } from './stores'

/** The exhibition's own row: which one is said by the place. */
export const isRow = (t: ContentType) => t.store.table === 'exhibitions' && t.store.column === '*'
const plain = (v: unknown): { value: Json; says: string | null } =>
  typeof v === 'object' && v !== null && !Array.isArray(v) && typeof (v as { says?: unknown }).says === 'string' ? { value: null, says: (v as { says: string }).says } : { value: (v ?? null) as Json, says: null }

/** GET /museums/:m/controls?area&reach&q&at&set=1&offered=1. `at`: a scope, for what holds there; left out: the whole museum. */
export async function controls(c: Call): Promise<Controls> {
  const m = c.museum, t: ValueType = valuesOfMuseum(m) ?? notReady('What can be changed in this museum has not been listed yet.'), p = c.url.searchParams
  const area = p.get('area'), reach = p.get('reach'), scope = p.get('at') || 'museum', words = (p.get('q') ?? '').toLowerCase().split(/\s+/).filter(Boolean)
  if (area && !(AREAS as readonly string[]).includes(area)) return bad(`An area is one of ${AREAS.join(', ')}.`, 'area')
  if (reach && !(REACHES as readonly string[]).includes(reach)) return bad(`A reach is one of ${REACHES.join(', ')}.`, 'reach')
  const found = await linesAt(c, scope, (l) => (!area || l.area === area) && (!reach || (l.reach as string[]).includes(reach)) && (p.get('offered') !== '1' || offered(l)) && words.every((w) => [l.id, l.name, l.help, ...(l.words ?? [])].join(' ').toLowerCase().includes(w)))
  return { at: scope, says: sayScope(m, scope), hours: t.ledger.hours, qualities: t.ledger.qualities, items: p.get('set') === '1' ? found.filter((x) => x.set.length || x.from === 'record') : found }
}
/** The lines that are wanted, as they stand at a place of the call's museum. */
export async function linesAt(c: Pick<Call, 'db' | 'who' | 'museum' | 'access'>, scope: string, wanted: (l: Line) => boolean): Promise<ControlLine[]> {
  const m = c.museum, t: ValueType = valuesOfMuseum(m) ?? notReady('What can be changed in this museum has not been listed yet.')
  const at: At = (isScope(scope) && !scope.startsWith('*') && readScope(scope)) || bad('“at” is a place like “museum” or “room:<id>;hour:<id>”.', 'at')
  const [stored, all, open] = await Promise.all([
    readAll(c.db, m, t, null), c.db.query<Row>("SELECT scope, key, json FROM sd_values WHERE museum = '*' AND starts_with(scope, '*')"), openChanges(c.db, m.id).then(byRecord),
  ])
  const own = new Map(stored.map((s) => [s.id, s])), records = new Map<string, Promise<{ type: ContentType; id: string; ex: string | null; s: Stored } | null>>()
  const record = (type: string, id: string | undefined) => {
    const k = `${type}|${id ?? ''}`
    if (!records.has(k)) records.set(k, (async () => {
      const r = m.manifest!.types.find((x) => x.id === type)
      if (!r) return null
      if (r.many && !id && isRow(r)) id = at.exhibition ?? (await firstExhibition(c.db, m.id)) ?? undefined
      if (r.many && !id) return null
      const ex = await placeSeen(c.db, m, r, at.exhibition), rid = r.many ? id! : r.id
      return { type: r, id: rid, ex, s: await readOne(c.db, m, r, ex, rid) }
    })())
    return records.get(k)!
  }
  const taking = async (l: Line, rows: Row[]) => { const ok = await Promise.all(rows.map((r) => holds(c.db, m, l, r))); return rows.filter((_, i) => ok[i]) }
  const one = async (l: Line): Promise<ControlLine> => {
    const by = 'record' in l.by ? 'record' : 'value' in l.by ? 'value' : 'none' in l.by ? 'none' : 'open'
    const other = !!l.english && !!at.lang && at.lang !== 'en', mine = other ? { value: null, says: 'The museum’s own in this language' } : plain(ownValue(l, at)), can = offered(l) && !!l.form && rightsFor(l, scope).some((r) => c.access.rights.includes(r)) && !(c.who.agent && l.people)
    const line: ControlLine = {
      id: l.id, area: l.area, name: l.name, help: l.help ?? null, words: l.words ?? [], form: l.form, reach: l.reach, wants: l.wants ?? [], instead: l.instead ?? null, by, why: 'none' in l.by ? l.by.none : by !== 'open' && !offered(l) ? 'This museum does not read it yet.' : null,
      offered: offered(l), can, people: l.people === true, value: mine.value, says: mine.says, from: 'museum itself', inherited: null, set: [], draft: null, waiting: 0, base: null, edit: null,
    }
    if ('record' in l.by) {
      // one field of every entry of a list: which entry, only the record can say
      if (!stepsOf(l.by.record.path)) return { ...line, says: line.says ?? 'In every entry of a list: change it in its record.', can: false }
      const r = await record(l.by.record.type, l.by.record.id ?? (at.work?.type === l.by.record.type ? at.work.id : undefined))
      if (!r) return { ...line, says: line.says ?? 'Of each work its own: say which.' }
      const path = at.lang && l.form?.translations ? l.form.translations.path.replace('{lang}', at.lang) : l.by.record.path, waits = open.get(keyOf(r.type.id, r.ex, r.id)) ?? []
      const v = r.s.item ? getAt(r.s.item, path) : undefined, d = at_(apply(r.type, r.id, r.s.item, waits.filter((x) => x.state === 'draft')), path), here = waits.filter((x) => x.path === path)
      return { ...line, ...(v === undefined ? {} : { value: v, says: null, from: 'record' }), inherited: v === undefined ? null : { ...mine, from: 'museum itself' }, draft: here.some((x) => x.state === 'draft') ? { value: d ?? null } : null, waiting: here.length, base: baseOf(r.s, waits), ...(!r.s.item && r.type.many ? { says: 'There is no such record.', edit: null } : placeOf(r.type, path)?.field.readOnly ? { can: false } : { edit: { type: r.type.id, id: r.id, path, exhibition: r.ex } }) }
    }
    if (by !== 'value') return line
    const s = own.get(l.id)!, waits = open.get(keyOf(VALUE, null, l.id)) ?? [], rows = [...rowsOf(l.id, s.item), ...all.filter((x) => x.key === l.id)], reads = (from: Row[]) => (other ? from.filter((x) => readScope(x.scope)?.lang) : from), good = await taking(l, rows), now = nearest(reads(good), l.id, at), under = nearest(reads(good).filter((x) => x.scope !== scope), l.id, at)
    const drafted = waits.some((x) => x.state === 'draft') ? nearest(reads(await taking(l, [...rowsOf(l.id, apply(t, l.id, s.item, waits.filter((x) => x.state === 'draft')) as Item), ...all.filter((x) => x.key === l.id)])), l.id, at) : undefined
    const here = now ? { value: now.json as Json, says: null } : mine, then = !waits.some((x) => x.state === 'draft') ? null : drafted ? { value: drafted.json as Json } : { value: mine.value }
    return {
      ...line, ...here, from: now?.scope ?? 'museum itself', inherited: now?.scope === scope ? (under ? { value: under.json as Json, says: null, from: under.scope } : { ...mine, from: 'museum itself' }) : null,
      set: rows.map((r) => ({ scope: r.scope, says: sayScope(m, r.scope), value: r.json as Json, holds: good.includes(r) })), draft: then && JSON.stringify(then.value) !== JSON.stringify(here.value) ? then : null, waiting: waits.length, base: baseOf(s, waits), edit: { type: VALUE, id: l.id, path: scope, exhibition: null },
    }
  }
  return Promise.all([...t.lines.values()].filter(wanted).map(one))
}
/** For a list of changes: what visitors get now where a draft sets something for the first time. By id of the change; what nobody can say in one value is told in words. */
export async function stoodAt(q: Q, m: MuseumInfo, list: readonly { id: number; type: string; item: string; path: string; before: Json; state: string }[]): Promise<Map<number, NonNullable<Change['now']>>> {
  const t = valuesOfMuseum(m), mine = list.filter((x) => x.type === VALUE && (x.before === null || x.before === undefined) && ['draft', 'proposed'].includes(x.state)), out = new Map<number, NonNullable<Change['now']>>()
  if (!t || !mine.length) return out
  const rows = await q.query<Row>("SELECT scope, key, json FROM sd_values WHERE museum = $1 OR (museum = '*' AND starts_with(scope, '*'))", [m.id])
  for (const x of mine) {
    const l = t.lines.get(x.item), at = readScope(x.path)
    if (!l || !at) continue
    const other = !!l.english && !!at.lang && at.lang !== 'en', good: Row[] = []
    for (const r of rows) if (r.key === l.id && (!other || readScope(r.scope)?.lang) && (await holds(q, m, l, r))) good.push(r)
    const now = nearest(good, l.id, at)
    out.set(x.id, now ? { value: now.json as Json, says: null } : other ? { value: null, says: 'The museum’s own in this language' } : plain(ownValue(l, at)))
  }
  return out
}
const at_ = (item: Item | null, path: string) => (item ? getAt(item, path) : undefined)
export const everythingRoutes: Route[] = [{ method: 'GET', path: '/museums/:m/controls', for: 'read', agents: 'read', writes: null, run: controls }, ...manyRoutes]
