/** What a museum asks before something may be published, beside its own checks. Chosen by an owner; kept by us, applied in every plan. */
import 'server-only'
import type { ContentType, Item, Problem } from '@/shared/manifest'
import type { PublishRule, PublishRules } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { json, nowIso, type Q } from '../db'
import { bad } from '../errors'
import { actorOf, log } from './log'
import { getAt } from './paths'
import { hasPace, slowerRooms } from './pace'
import type { MuseumInfo } from './registry'
import { readLanguages } from './values'

const TEXTS = ['description', 'text', 'story', 'body', 'intro', 'bio'], LICENCES = ['license', 'licence']
const has = (t: ContentType, paths: string[]) => paths.find((p) => t.fields.some((f) => f.path === p && !f.readOnly))
const filled = (v: unknown) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length)

interface Rule extends Omit<PublishRule, 'on' | 'can'> { applies(t: ContentType): boolean; look(x: { q: Q; m: MuseumInfo; t: ContentType; ex: string | null; id: string; next: Item; makers: string[]; by: string }): Promise<string | null> | string | null }
const RULES: Rule[] = [
  { id: 'second', name: 'A second person has looked at it', help: 'Nobody publishes a change they made themselves.', applies: () => true, look: ({ makers, by }) => (makers.includes(by) ? 'You made this change yourself. Here a second person publishes it.' : null) },
  { id: 'facts', name: 'Facts are confirmed', help: 'For records with a mark that says so.', applies: (t) => !!has(t, ['confirmed']), look: ({ next }) => (next.confirmed === true ? null : 'Its facts are not confirmed.') },
  { id: 'read', name: 'Every language has been read by a person', help: 'Every language a record has words in needs its mark “read and right”, for the words as they are now.', applies: (t) => t.fields.some((f) => f.translations), look: async ({ q, m, t, ex, id, next }) => { const l = await readLanguages(q, m, t, ex, id, next); return l.length ? `Nobody has read it in: ${l.join(', ')}.` : null } },
  { id: 'described', name: 'It has a description', help: 'For records that can have one.', applies: (t) => t.many && !!has(t, TEXTS), look: ({ t, next }) => (filled(getAt(next, has(t, TEXTS)!)) ? null : 'It has no description.') },
  { id: 'licence', name: 'The licence is named', help: 'Whether it allows the use is for a person to judge.', applies: (t) => !!has(t, LICENCES), look: ({ t, next }) => (filled(getAt(next, has(t, LICENCES)!)) ? null : 'It has no licence.') },
]
/** Not a rule of a record. It only warns: the numbers come from outside (pace.ts). */
const SPEED = { id: 'speed', name: 'No room became slower' }

const chosen = async (q: Q, m: string): Promise<string[]> => { const v = (await q.one<{ json: unknown }>("SELECT json FROM sd_values WHERE museum = $1 AND scope = 'rules' AND key = 'publish'", [m]))?.json; return Array.isArray(v) ? (v as string[]) : [] }
/** For who only wishes for other rules (agent/prepare.ts). */
export const rulesNow = chosen
const can = (m: MuseumInfo, r: Rule) => !!m.manifest?.types.some((t) => r.applies(t))
async function show(q: Q, m: MuseumInfo): Promise<PublishRules> {
  const on = await chosen(q, m.id), sent = await hasPace(q, m.id)
  return { items: [...RULES.map((r) => ({ id: r.id, name: r.name, help: r.help, on: on.includes(r.id), can: can(m, r) })), { ...SPEED, on: on.includes('speed'), can: sent, help: sent ? 'Compares the last week with the four before it, as visitors’ browsers measured them. It warns and does not stop you.' : 'This museum does not send its measurements here yet.' }] }
}
/** Which rules are asked for: only ones this museum can have. */
export async function readRules(q: Q, m: MuseumInfo, v: unknown): Promise<string[]> {
  const on = Array.isArray(v) ? [...new Set(v as unknown[])] : bad('Send { on: […] }.', 'on')
  for (const x of on) { if (x === 'speed' && (await hasPace(q, m.id))) continue; const r = RULES.find((y) => y.id === x); if (!r || !can(m, r)) return bad(`“${String(x)}” cannot be asked for in this museum.`, 'on') }
  return on as string[]
}
async function put(c: Call): Promise<PublishRules> {
  const m = c.museum, on = await readRules(c.db, m, (await c.json()).on)
  await c.db.tx(async (q) => {
    await q.run("INSERT INTO sd_values (museum, scope, key, json, updated_by, updated_at) VALUES ($1, 'rules', 'publish', $2, $3, $4) ON CONFLICT (museum, scope, key) DO UPDATE SET json = excluded.json, updated_by = excluded.updated_by, updated_at = excluded.updated_at", [m.id, json(on), c.who.person.email, nowIso()])
    await log(q, m.id, actorOf(c.who, m.id), 'rules', on.length ? `Before publishing: ${on.map((x) => [...RULES, SPEED].find((r) => r.id === x)!.name.toLowerCase()).join('; ')}` : 'Took away the rules before publishing')
  })
  return show(c.db, m)
}
/** `by`: who publishes. A record that goes away, and one that is put back, is not asked. */
export async function askRules(q: Q, m: MuseumInfo, by: string, writes: { type: ContentType; exhibition: string | null; id: string; next: Item | null; makers: string[] }[]): Promise<Problem[]> {
  const on = await chosen(q, m.id), out: Problem[] = []
  for (const r of RULES) if (on.includes(r.id)) for (const w of writes) if (w.next && r.applies(w.type)) {
    const said = await r.look({ q, m, t: w.type, ex: w.exhibition, id: w.id, next: w.next, makers: w.makers, by })
    if (said) out.push({ level: 'block', on: w.id, type: w.type.id, message: said })
  }
  if (on.includes('speed')) out.push(...(await slowerRooms(q, m)))
  return out
}
export const ruleRoutes: Route[] = [
  { method: 'GET', path: '/museums/:m/rules', for: 'read', agents: 'read', writes: null, run: (c) => show(c.db, c.museum) },
  { method: 'PUT', path: '/museums/:m/rules', for: 'people', agents: 'never', fresh: true, writes: 'values', run: put },
]
