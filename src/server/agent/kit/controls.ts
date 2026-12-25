/**
 * Everything of a museum that can be set (its ledger), for agents: find it, read it at a place, propose it, compare two places,
 * copy from one to the other. Every change is a proposal in the same list as those of records; a person takes or refuses it.
 */
import 'server-only'
import { AREAS, REACHES } from '@/shared/control'
import type { ChangesAnswer, ControlLine, Controls } from '@/shared/types'
import { briefChange, decideAt, DECIDE_AT } from './look'
import { ANY, at, B, CHANGE, CURSOR, FREE, TAKEN, limit, list, MUSEUM, N, obj, oneOf, only, orNull, query, refuse, S, SN, text, yes, type Args, type Ask, type Tool } from './tool'

export const PLACE = text('Where: “museum”, “exhibition:<id>”, “room:<id>” or “work:<type>/<id>”, then, if wanted and in this order, “;lang:<id>”, “;hour:<id>”, “;quality:<id>”. For example “room:hall;hour:night”. Left out: “museum”.', { maxLength: 400 })
export const IDS = { type: 'array', minItems: 1, maxItems: 500, items: { type: 'string' }, description: 'Ids of controls, from find_controls.' }
const HELD = { value: ANY, says: { ...SN, description: 'In words, where it is not one value.' }, from: { ...S, description: 'The place it is set for; “record”; or “museum itself”: nobody has set it.' } }
const LINE = obj({
  id: S, area: S, name: S, help: SN, form: { ...orNull(FREE), description: 'What kind of value it takes, with its limits, steps and choices.' }, reach: { ...list(S), description: 'By what the museum can tell it apart: only these can stand in a place.' },
  instead: { ...SN, description: 'What does it where this line does not reach.' }, by: S, can: { ...B, description: 'This connection may propose it.' }, why: { ...SN, description: 'Why it cannot be proposed.' }, ...HELD, inherited: orNull(obj(HELD)), draft: orNull(obj({ value: ANY })), waiting: N, base: { ...SN, description: 'Given back with a proposal.' }, setAt: { ...list(S), description: 'Every place it is set for.' },
})
const PEOPLES = 'Only a person changes this.'
const row = ({ offered: _o, wants: _w, edit: _e, words: _s, people, set, why, ...l }: ControlLine) => ({ ...l, why: people ? PEOPLES : why, setAt: set.map((x) => x.scope) })
const ask_ = (ask: Ask, a: Args, place: unknown = 'museum', more: Record<string, string> = {}) => ask<Controls>('GET', at(a, `/controls${query({ ...a, at: place }, ['at', 'area', 'reach'], more)}`))
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** A sentence finds a line by its words: those in its name count most. Words that stand in most sentences count nothing. */
const EMPTY = new Set('a an the of in on at to for and or is are be it its this that with by from make set change please how what which should can i we you my our more less very too bit little'.split(' '))
const stem = (w: string) => w.replace(/(?:ing|ness|ed|er|es|s|ly)$/, '').replace(/(.)\1$/, '$1')
const wordsOf = (s: string) => s.toLowerCase().split(/[^\p{L}\p{N}\p{M}]+/u).filter((w) => w && !EMPTY.has(w)).map((w) => (w.length > 4 ? stem(w) : w))
export function rank<T extends { id: string; name: string; help?: string | null; area: string; words?: string[] }>(items: T[], q: string): T[] {
  const want = [...new Set(wordsOf(q))], quoted = (x: T) => /^(?:words|front)\./.test(x.id) // the name of a text is the text itself: that says less than the name of a thing
  if (!want.length) return items
  const like = (h: string, w: string) => w.length > 3 && h.length > 3 && Math.abs(h.length - w.length) < 4 && (h.startsWith(w) || w.startsWith(h))
  const hit = (have: string[], w: string) => (have.includes(w) ? 1 : have.some((h) => like(h, w)) ? 0.6 : 0)
  const rows = items.map((x) => { const name = wordsOf(x.name), k = quoted(x) ? 0.5 : 1, other = [...wordsOf(x.id), ...(x.words ?? []).flatMap(wordsOf), x.area], help = wordsOf(x.help ?? ''); return { x, hits: want.map((w) => k * Math.max(4 * hit(name, w), 3 * hit(other, w), hit(help, w))) } })
  // a word that few lines have says more than one that stands everywhere
  const things = rows.filter((r) => !quoted(r.x)), few = things.length ? things : rows
  const rare = want.map((_, i) => Math.log(1 + few.length / Math.max(1, few.filter((r) => r.hits[i] > 0).length)))
  return rows.map((r, i) => ({ x: r.x, i, n: r.hits.reduce((n, h, k) => n + h * rare[k], 0) })).filter((r) => r.n > 0).sort((a, b) => b.n - a.n || a.i - b.i).map((r) => r.x)
}

const EDITS = { type: 'array', minItems: 1, maxItems: 500, description: 'What is to change.', items: { type: 'object', properties: { id: text('The id of the control.'), at: PLACE, value: { description: 'The new value.' }, inherit: yes('True, in place of `value`: takes away what is set at this place, so that the wider value holds again.'), base: text('`base` of the control as it was read.') }, required: ['id', 'base'] } }
const GIVEN = obj({ changes: list(CHANGE), bases: FREE, 'dryRun?': B, 'held?': TAKEN, 'decideAt?': DECIDE_AT })
export const WHY = text('Why, in a sentence, for the person who decides.', { maxLength: 2000 }), DRY = yes('True: only try. Every check is made, before and after are shown, nothing is kept.'), JOB = text('The job this belongs to.')
type Edit = { type: 'value'; id: string; path: string; op: 'set' | 'unset'; value?: unknown; base: string }
/** Always a proposal, even where the person has allowed drafts. */
const propose = async (ask: Ask, a: Args, edits: Edit[]) => {
  const r = await ask<ChangesAnswer>('POST', at(a, '/changes'), { edits, proposal: true, ...only(a, ['why', 'dryRun', 'job']) })
  return { ...r, changes: r.changes.map((c) => briefChange(c)), ...decideAt(ask, a.museum, r.changes) }
}
/** Names something that only the one museum has. */
const OWN = new Set(['file', 'room', 'stand', 'item'])

export const CONTROLS: Tool[] = [
  { name: 'find_controls', title: 'Find what can be set', description: 'Everything of a museum that can be set, beside the texts and pictures of its records: light, sky, hours, walking, sound, quality, games, map, the look of things and more. An ordinary sentence in `q` finds the nearest ones, best first. Each comes with what holds now at the place `at`, where that comes from, its limits, and why it cannot be changed if it cannot.',
    input: { museum: MUSEUM, q: text('What is to change, in ordinary English words, for example “light in the hall at night”.', { maxLength: 500 }), at: PLACE, area: oneOf('Only this part.', [...AREAS]), reach: oneOf('Only what can differ by this.', [...REACHES]), set: yes('True: only what somebody has set.'), open: yes('True: only what this connection may propose.'), limit: limit(20, 200), cursor: CURSOR },
    required: ['museum'], scope: 'read', routes: ['GET /museums/:m/controls'], output: obj({ at: S, says: S, hours: list(S), qualities: list(S), items: list(LINE), next: SN, total: N }),
    run: async (ask, a) => {
      const r = await ask_(ask, a, a.at, a.set ? { set: '1' } : {}), all = rank(r.items, String(a.q ?? '')).filter((x) => !a.open || x.can), from = Math.max(0, Math.trunc(Number(a.cursor ?? 0)) || 0), to = from + Number(a.limit ?? 20)
      return { at: r.at, says: r.says, hours: r.hours, qualities: r.qualities, items: all.slice(from, to).map(row), next: to < all.length ? String(to) : null, total: all.length }
    } },
  { name: 'read_control', title: 'Read one control', description: 'One thing that can be set, whole: what holds at each place asked for, what would hold without it, and every place where somebody has set it, with the value.',
    input: { museum: MUSEUM, id: text('Its id, from find_controls.'), at: { type: 'array', minItems: 1, maxItems: 12, items: PLACE, description: 'The places; left out, the whole museum.' } }, required: ['museum', 'id'], scope: 'read', routes: ['GET /museums/:m/controls'],
    output: obj({ control: LINE, set: list(obj({ scope: S, says: S, value: ANY })), places: list(obj({ at: S, says: S, holds: obj({ ...HELD, inherited: orNull(obj(HELD)), draft: orNull(obj({ value: ANY })), base: SN }) })) }),
    run: async (ask, a) => {
      const got: Controls[] = []
      for (const p of (a.at as string[] | undefined) ?? ['museum']) got.push(await ask_(ask, { museum: a.museum }, p))
      const lines = got.map((r) => r.items.find((x) => x.id === a.id) ?? refuse('There is no such control here. find_controls gives the ids.', 'id'))
      return { control: row(lines[0]), set: lines[0].set, places: lines.map((l, i) => ({ at: got[i].at, says: got[i].says, holds: { value: l.value, says: l.says, from: l.from, inherited: l.inherited, draft: l.draft, base: l.base } })) }
    } },
  { name: 'propose_controls', card: true, title: 'Propose settings', description: 'Proposes values for what find_controls gives, up to 500 at once: all are kept, or none. Each for the whole museum or a narrower place, such as one room, one work, one language, one hour. `inherit` goes back to the wider value. `dryRun` shows before and after and keeps nothing. Always a proposal: a person takes or refuses it, and a person publishes.',
    input: { museum: MUSEUM, why: WHY, edits: EDITS, dryRun: DRY, job: JOB }, required: ['museum', 'edits', 'why'], scope: 'propose', routes: ['POST /museums/:m/changes'], does: { changes: true, again: false }, output: GIVEN,
    run: (ask, a) => propose(ask, a, (a.edits as { id: string; at?: string; value?: unknown; inherit?: boolean; base: string }[]).map((x, i) => {
      if ((x.value === undefined) === !x.inherit) refuse('Give either `value` or `inherit`: true.', `edits[${i}]`)
      return { type: 'value', id: x.id, path: x.at ?? 'museum', ...(x.inherit ? { op: 'unset' } : { op: 'set', value: x.value }), base: x.base }
    })) },
  { name: 'compare_controls', title: 'Compare settings', description: 'What is set differently at two places of a museum, or in two museums: two rooms, day and night, one museum and another. Only what differs is given.',
    input: { museum: MUSEUM, at: PLACE, otherMuseum: text('The second museum; left out, the same one.'), otherAt: PLACE, area: oneOf('Only this part.', [...AREAS]), limit: limit(100, 500) }, required: ['museum'], scope: 'read', routes: ['GET /museums/:m/controls'],
    output: obj({ one: S, other: S, items: list(obj({ id: S, area: S, name: S, one: obj(HELD), other: obj(HELD) })), total: N, onlyOne: list(S), onlyOther: list(S) }),
    run: async (ask, a) => {
      const [x, y] = await two(ask, a, a.at, a.otherMuseum ?? a.museum, a.otherAt), b = new Map(y.items.map((l) => [l.id, l])), ids = new Set(x.items.map((l) => l.id)), held = (l: ControlLine) => ({ value: l.value, says: l.says, from: l.from })
      const items = x.items.flatMap((l) => { const o = b.get(l.id); return o && !(same(l.value, o.value) && l.says === o.says) ? [{ id: l.id, area: l.area, name: l.name, one: held(l), other: held(o) }] : [] })
      return { one: x.says, other: y.says, items: items.slice(0, Number(a.limit ?? 100)), total: items.length, onlyOne: x.items.filter((l) => !b.has(l.id)).map((l) => l.id), onlyOther: y.items.filter((l) => !ids.has(l.id)).map((l) => l.id) }
    } },
  { name: 'copy_controls', card: true, title: 'Copy settings', description: 'Proposes for one place the values that hold at another: from room to room, from day to night, from one museum to another. Without `ids`, all that somebody has set exactly at the place copied from. What cannot be copied is named with the reason. `dryRun` shows before and after and keeps nothing. Always a proposal that a person takes or refuses.',
    input: { museum: { ...MUSEUM, description: 'The museum that is to change.' }, at: { ...PLACE, description: `The place that is to change. ${String(PLACE.description)}` }, fromMuseum: text('The museum copied from; left out, the same one.'), from: { ...PLACE, description: `The place copied from. ${String(PLACE.description)}` }, ids: IDS, why: WHY, dryRun: DRY, job: JOB },
    required: ['museum', 'why'], scope: 'propose', routes: ['GET /museums/:m/controls', 'POST /museums/:m/changes'], does: { changes: true, again: false }, output: { ...GIVEN, properties: { ...(GIVEN.properties as object), left: list(obj({ id: S, name: S, why: S })), alike: N }, required: [...(GIVEN.required as string[]), 'left', 'alike'] },
    run: async (ask, a) => {
      const from = a.fromMuseum ?? a.museum, other = from !== a.museum
      const [to, src] = await two(ask, a, a.at, from, a.from), have = new Map(to.items.map((l) => [l.id, l])), ids = a.ids as string[] | undefined
      if (!other && to.at === src.at) refuse('Both places are the same.', 'from')
      const strange = (ids ?? []).filter((id) => !src.items.some((l) => l.id === id))
      if (strange.length) refuse(`There is no such control there: ${strange.slice(0, 10).join(', ')}.`, 'ids')
      const left: { id: string; name: string; why: string }[] = [], edits: Edit[] = []
      let alike = 0
      for (const l of src.items.filter((x) => (ids ? ids.includes(x.id) : x.from === src.at || (x.by === 'record' && x.from === 'record' && src.at.startsWith('work:'))))) {
        const t = have.get(l.id), no = (why: string) => left.push({ id: l.id, name: l.name, why })
        if (!t) no('The other museum has nothing of this name.')
        else if (!t.can) no(t.people ? PEOPLES : t.why ?? 'This connection may not change it.')
        else if (l.says !== null || l.value === null) no('It is not one value there.')
        else if (other && OWN.has(String(l.form?.control))) no('It names something that only the other museum has.')
        else if (!t.edit || !t.base) no('This place does not have it.')
        else if (same(l.value, t.value)) alike++
        else edits.push({ type: 'value', id: l.id, path: to.at, op: 'set', value: l.value, base: t.base })
      }
      if (edits.length > 500) refuse(`${edits.length} values differ; at most 500 go at once. Name some in \`ids\`.`, 'ids')
      return { ...(edits.length ? await propose(ask, a, edits) : { changes: [], bases: {} }), left, alike }
    } },
]
const two = (ask: Ask, a: Args, one: unknown, museum: unknown, other: unknown) => Promise.all([ask_(ask, { museum: a.museum, area: a.area }, one ?? 'museum'), ask_(ask, { museum, area: a.area }, other ?? 'museum')])
