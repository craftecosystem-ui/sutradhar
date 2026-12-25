/** What is kept here beside the museums' own tables: values no museum reads yet, and the marks "read and right" of the languages. */
import 'server-only'
import { createHash } from 'node:crypto'
import type { ContentType, Item } from '@/shared/manifest'
import type { Json, Reading, Readings, Value } from '@/shared/types'
import type { Call } from '../api/call'
import { json, stampAfter, type Q } from '../db'
import { bad, clash, notAllowed, notFound } from '../errors'
import { valuesOfMuseum } from './controls'
import { apply, byRecord, keyOf, openChanges } from './drafts'
import { log } from './log'
import { getAt, stable, stepsOf } from './paths'
import { placeIn } from './records'
import type { MuseumInfo } from './registry'
import { readAll, readOne, typeIn } from './stores'

interface Row { museum: string; scope: string; key: string; json: Json; updated_by: string | null; updated_at: string }
const toValue = (r: Row): Value => ({ museum: r.museum, scope: r.scope, key: r.key, value: r.json, base: r.updated_at, read: false, updatedAt: r.updated_at, updatedBy: r.updated_by })
const SEE = "((museum = $1 AND (scope = 'museum' OR scope LIKE 'room:%')) OR (museum = '*' AND scope = '*'))"
/** Kept as records of a type: changed there, not here. */
const taken = (c: Call, key: string) => c.museum.manifest?.types.some((t) => t.store.table === 'sd_values' && (key === t.store.key || key.startsWith(`${t.store.key}/`)))

export async function list(c: Call): Promise<{ items: Value[] }> {
  return { items: (await c.db.query<Row>(`SELECT * FROM sd_values WHERE ${SEE} ORDER BY scope, key`, [c.museum.id])).filter((r) => !taken(c, r.key)).map(toValue) }
}
function place(c: Call, writing = false): [museum: string, scope: string, key: string] {
  const { scope, key } = c.params
  if (scope !== '*' && scope !== 'museum' && !(scope.startsWith('room:') && c.museum.manifest?.rooms.some((r) => `room:${r.id}` === scope))) return bad('A value is for “museum”, for “room:<id>” or for “*”.', 'scope')
  if (!/^[a-zA-Z0-9][a-zA-Z0-9_./-]{0,119}$/.test(key)) return bad('That is not a name for a value.', 'key')
  // the museum reads these: they go out with a publication, like everything visitors see
  if (writing && valuesOfMuseum(c.museum)?.lines.has(key)) return bad('The museum reads this. Change it with a draft, and publish it.', 'key')
  if (taken(c, key)) return bad('This is a record of the museum. Change it on Content.', 'key')
  return [scope === '*' ? '*' : c.museum.id, scope, key]
}
const at = (c: Pick<Call, 'db'>, p: string[]) => c.db.one<Row>('SELECT * FROM sd_values WHERE museum = $1 AND scope = $2 AND key = $3', p)
export async function one(c: Call): Promise<Value> { const r = await at(c, place(c)); return r ? toValue(r) : notFound('Nothing is set there.') }
export async function put(c: Call): Promise<Value> {
  const p = place(c, true), b = await c.json()
  if (p[0] === '*' && !c.who.rights.everywhere.includes('settings')) return notAllowed('That is for every museum.')
  if (b.value === undefined) return bad('Send { value, base }.', 'value')
  if (JSON.stringify(b.value).length > 256 * 1024) return bad('That is too long.', 'value')
  return c.db.tx(async (q) => {
    await q.query('SELECT pg_advisory_xact_lock($1, hashtext($2))', [72_2705, p.join('/')])
    const was = await at({ db: q as never }, p)
    if ((was?.updated_at ?? 'new') !== b.base) return clash(`This was changed${was?.updated_by ? ` by ${was.updated_by}` : ''} meanwhile.`)
    const row = (await q.one<Row>('INSERT INTO sd_values (museum, scope, key, json, updated_by, updated_at) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (museum, scope, key) DO UPDATE SET json = excluded.json, updated_by = excluded.updated_by, updated_at = excluded.updated_at RETURNING *', [...p, json(b.value), c.who.person.email, stampAfter(was?.updated_at)]))!
    await log(q, p[0] === '*' ? null : p[0], { id: c.who.person.id, email: c.who.person.email, agent: c.who.agent?.name ?? null }, 'value', `Set “${p[2]}”`, { kind: 'value', id: p[2] })
    return toValue(row)
  })
}

/* ------------------------------------------------------------------ marks */
const MARKS = 'readings'
interface Mark { type: string; id: string; exhibition: string | null; lang: string; hash: string }
/** The words of a record in a language and in English. null: it has none in that language. */
function hashOf(t: ContentType, item: Item | null, lang: string): string | null {
  if (!item) return null
  const words = t.fields.flatMap((f) => {
    if (!f.translations || !f.translations.languages.includes(lang) || !stepsOf(f.path) || /\[\]/.test(f.path)) return []
    return [[f.path, getAt(item, f.path) ?? null, getAt(item, f.translations.path.replace('{lang}', lang)) ?? null]]
  })
  // lists (a tour's stops) are taken whole
  const lists = [...new Set(t.fields.filter((f) => f.translations && f.path.includes('[]')).map((f) => f.path.split('[]')[0]))].map((p) => [p, getAt(item, p) ?? null])
  return words.length || lists.length ? createHash('sha256').update(stable([words, lists])).digest('hex').slice(0, 24) : null
}
export async function readings(c: Call): Promise<Readings> {
  const p = c.url.searchParams, rows = await c.db.query<Row & { json: Mark }>('SELECT * FROM sd_values WHERE museum = $1 AND scope = $2 ORDER BY key', [c.museum.id, MARKS])
  const ex = p.get('exhibition'), want = rows.filter((r) => (!p.get('type') || r.json.type === p.get('type')) && (!p.get('id') || r.json.id === p.get('id')) && (!ex || r.json.exhibition === ex)), open = byRecord(await openChanges(c.db, c.museum.id))
  const items: Reading[] = [], counts: Record<string, number> = {}, read = new Map<string, Map<string, Item | null>>()
  for (const r of want) {
    const k = r.json, t = c.museum.manifest?.types.find((x) => x.id === k.type)
    if (!t) continue
    const place = `${t.id}|${k.exhibition}`
    if (!read.has(place)) read.set(place, new Map((await readAll(c.db, c.museum, t, k.exhibition)).map((s) => [s.id, s.item])))
    const now = apply(t, k.id, read.get(place)!.get(k.id) ?? null, (open.get(keyOf(t.id, k.exhibition, k.id)) ?? []).filter((x) => x.state === 'draft')), holds = hashOf(t, now, k.lang) === k.hash
    items.push({ type: k.type, id: k.id, exhibition: k.exhibition, lang: k.lang, by: r.updated_by ?? '', at: r.updated_at, holds })
    if (holds) counts[k.lang] = (counts[k.lang] ?? 0) + 1
  }
  return { items, counts }
}
async function markAt(c: Call) {
  const t = typeIn(c.museum, c.params.type), ex = await placeIn(c.db, c.museum, t, c.url.searchParams.get('exhibition')), id = t.many ? c.params.id : t.id
  return { t, ex, id, lang: c.params.lang, key: [t.id, ex ?? '', id, c.params.lang].join('|') }
}
export async function mark(c: Call): Promise<Reading> {
  const { t, ex, id, lang, key } = await markAt(c), s = await readOne(c.db, c.museum, t, ex, id)
  const now = apply(t, id, s.item, (await openChanges(c.db, c.museum.id, { type: t.id, exhibition: ex, id })).filter((x) => x.state === 'draft')) ?? notFound('There is no such record.')
  const hash = hashOf(t, now, lang) ?? bad('This record has no words in that language.', 'lang'), value: Mark = { type: t.id, id, exhibition: ex, lang, hash }, at = stampAfter(null)
  await c.db.run('INSERT INTO sd_values (museum, scope, key, json, updated_by, updated_at) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (museum, scope, key) DO UPDATE SET json = excluded.json, updated_by = excluded.updated_by, updated_at = excluded.updated_at', [c.museum.id, MARKS, key, json(value), c.who.person.email, at])
  return { type: t.id, id, exhibition: ex, lang, by: c.who.person.email, at, holds: true }
}
export async function unmark(c: Call) { const { key } = await markAt(c); await c.db.run('DELETE FROM sd_values WHERE museum = $1 AND scope = $2 AND key = $3', [c.museum.id, MARKS, key]); return { ok: true } }

/** Languages a record has words in, and nobody has marked "read and right" for the words as they are. */
export async function readLanguages(q: Q, m: Pick<MuseumInfo, 'id'>, t: ContentType, ex: string | null, id: string, next: Item): Promise<string[]> {
  const all = [...new Set(t.fields.flatMap((f) => f.translations?.languages ?? []))].filter((l) => t.fields.some((f) => f.translations?.languages.includes(l) && stepsOf(f.path) && !/\[\]/.test(f.path) && getAt(next, f.translations.path.replace('{lang}', l))))
  if (!all.length) return []
  const marks = new Map((await q.query<{ key: string; json: Mark }>('SELECT key, json FROM sd_values WHERE museum = $1 AND scope = $2', [m.id, MARKS])).map((r) => [r.key, r.json.hash]))
  return all.filter((l) => marks.get([t.id, ex ?? '', id, l].join('|')) !== hashOf(t, next, l))
}
