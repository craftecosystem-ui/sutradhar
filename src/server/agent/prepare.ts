/**
 * What an agent makes ready and a person presses: a publication (which changes, what it is called, when it should go out),
 * a wish for other rules before publishing, and a wish for how the museum writes. All only wait. Nothing here publishes, plans or changes a rule: the person opens
 * it on the usual screen, sees the changes as they are then with everything that is different since, and presses there with
 * their own right, where all is checked once more.
 */
import 'server-only'
import { createHash, randomUUID } from 'node:crypto'
import type { HouseText, Prepared, PreparedDifference, PreparedNow } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { json, nowIso } from '../db'
import { bad, clash, HttpError, notAllowed, notFound } from '../errors'
import { changesBy, readIds } from '../museum/changes'
import type { ChangeRow } from '../museum/drafts'
import { houseOf, readHouse } from '../museum/house'
import { working } from '../museum/work'
import { actorOf, log } from '../museum/log'
import { stable } from '../museum/paths'
import { check } from '../museum/publish'
import { readRules, rulesNow } from '../museum/rules'

interface Row { id: string; museum: string; kind: Prepared['kind']; person: string; email: string; agent: string | null; why: string; note: string; wished: string | null; ids: number[]; rules: string[] | null; seen: Seen; state: Prepared['state']; at: string; ended_by: string | null }
/** What was looked at: each change and each record by a mark of its content, and what the checks said. */
interface Seen { changes: Record<string, { title: string; mark: string }>; records: Record<string, { title: string; mark: string }>; problems: string[]; rules?: string[]; /** The wish itself, and the version it was written beside. */ house?: HouseText & { base: string } }
const mark = (v: unknown) => createHash('sha256').update(stable(v)).digest('hex').slice(0, 24)
const markOf = (c: ChangeRow) => mark([c.type, c.exhibition, c.item, c.path, c.op, c.after]), waits = (c: ChangeRow) => c.state === 'draft' || c.state === 'proposed'
const text = (v: unknown, field: string, max: number) => (v === undefined || v === null ? '' : typeof v === 'string' && v.length <= max ? v.trim() : bad(`A text of at most ${max} letters.`, field))
const MOST = 20

const rowsOf = (c: Call, ids: number[]) => c.db.query<ChangeRow>(`SELECT * FROM sd_changes WHERE museum = $1 AND id IN (${ids.map((_, i) => `$${i + 2}`).join(', ')}) ORDER BY id`, [c.museum.id, ...ids])
/** The museum's own checks of these changes, as publishing would ask them. */
const checked = (c: Call, ids: number[]) => check({ ...c, json: async () => ({ ids }) })
const recordsOf = (a: Awaited<ReturnType<typeof check>>): Seen['records'] => Object.fromEntries(a.records.map((r) => [`${r.type}/${r.exhibition ?? ''}/${r.id}`, { title: r.title, mark: mark(r.before) }]))

/** `done` by itself once none of its changes waits any more. */
function toPrepared(r: Row, now: ChangeRow[]): Prepared {
  const open = now.filter(waits)
  return {
    id: r.id, museum: r.museum, kind: r.kind, by: r.email, agent: r.agent, why: r.why, note: r.note, wished: r.wished, ids: r.ids, rules: r.rules, at: r.at,
    state: r.state === 'waiting' && r.kind === 'publication' && !open.length ? 'done' : r.state, waiting: open.length, untaken: open.filter((x) => x.state === 'proposed').length,
  }
}
async function find(c: Call): Promise<Row> {
  return (await c.db.one<Row>('SELECT * FROM sd_prepared WHERE museum = $1 AND id = $2', [c.museum.id, c.params.id])) ?? notFound('There is nothing prepared under this id.')
}
async function list(c: Call): Promise<{ items: Prepared[] }> {
  const rows = await c.db.query<Row>("SELECT * FROM sd_prepared WHERE museum = $1 AND (state = 'waiting' OR at > now() - interval '30 days') ORDER BY at DESC, id LIMIT 100", [c.museum.id]), ids = [...new Set(rows.flatMap((r) => r.ids))]
  const all = new Map((ids.length ? await rowsOf(c, ids) : []).map((x) => [x.id, x]))
  return { items: rows.map((r) => toPrepared(r, r.ids.flatMap((i) => all.get(i) ?? []))) }
}

async function prepare(c: Call): Promise<PreparedNow> {
  // it goes into what an owner has to decide, and into the log
  working(c)
  const b = await c.json(), kind = b.kind === 'publication' || b.kind === 'rules' || b.kind === 'house' ? b.kind : bad('“kind” is publication, rules or house.', 'kind'), why = text(b.why, 'why', 2000) || bad('Say why, for the person who decides.', 'why')
  const row: Row = { id: randomUUID(), museum: c.museum.id, kind, person: c.who.person.id, email: c.who.person.email, agent: c.who.agent?.name ?? null, why, note: '', wished: null, ids: [], rules: null, seen: { changes: {}, records: {}, problems: [] }, state: 'waiting', at: nowIso(), ended_by: null }
  if (kind === 'rules') {
    row.rules = await readRules(c.db, c.museum, b.on)
    row.seen.rules = await rulesNow(c.db, c.museum.id)
    if (stable([...row.rules].sort()) === stable([...row.seen.rules].sort())) return bad('Those are the rules already.', 'on')
  } else if (kind === 'house') {
    const is = await houseOf(c.db, c.museum.id), h = readHouse(c.museum, { style: b.style ?? is.style, glossary: b.glossary ?? is.glossary })
    if (stable(h) === stable({ style: is.style, glossary: is.glossary })) return bad('That is how it writes already.', 'style')
    row.seen.house = { ...h, base: is.base }
  } else {
    row.ids = readIds(b.ids); row.note = text(b.note, 'note', 200)
    if (b.wished !== undefined && b.wished !== null) {
      const t = typeof b.wished === 'string' ? Date.parse(b.wished) : NaN
      row.wished = Number.isNaN(t) ? bad('That is not a time.', 'wished') : t < Date.now() ? bad('That time has passed.', 'wished') : new Date(t).toISOString()
    }
    const rows = await c.db.tx((q) => changesBy(q, c, row.ids)), gone = rows.find((x) => !waits(x))
    if (gone) return clash(`Change ${gone.id} to “${gone.title}” does not wait any more.`)
    const a = await checked(c, row.ids)
    row.seen = { changes: Object.fromEntries(rows.map((x) => [x.id, { title: x.title, mark: markOf(x) }])), records: recordsOf(a), problems: a.problems.map((p) => p.message) }
  }
  await c.db.tx(async (q) => {
    const n = (await q.one<{ n: number }>("SELECT count(*) AS n FROM sd_prepared WHERE museum = $1 AND person = $2 AND state = 'waiting'", [row.museum, row.person]))!.n
    if (n >= MOST) throw new HttpError(429, 'too_many', `${MOST} of yours wait here already. Take one back first.`)
    await q.run('INSERT INTO sd_prepared (id, museum, kind, person, email, agent, why, note, wished, ids, rules, seen, state, at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)', [row.id, row.museum, row.kind, row.person, row.email, row.agent, row.why, row.note, row.wished, json(row.ids), row.rules && json(row.rules), json(row.seen), row.state, row.at])
    await log(q, row.museum, actorOf(c.who, row.museum), 'prepare', row.kind === 'rules' ? 'Wishes other rules before publishing' : row.kind === 'house' ? 'Wishes another way of writing' : `Prepared a publication of ${row.ids.length} ${row.ids.length === 1 ? 'change' : 'changes'}${row.note ? `: ${row.note}` : ''}`, { kind: 'prepared', id: row.id })
  })
  c.status = 201
  return now(c, row)
}

/** As it is at this moment, and what is no longer as it was when it was prepared. */
async function now(c: Call, r: Row): Promise<PreparedNow> {
  const rows = r.ids.length ? await rowsOf(c, r.ids) : [], p = toPrepared(r, rows), changed: PreparedDifference[] = []
  if (r.kind === 'rules') {
    const today = await rulesNow(c.db, r.museum)
    if (stable([...today].sort()) !== stable([...(r.seen.rules ?? [])].sort())) changed.push({ what: 'rules', change: null, title: '', message: 'The rules were changed after this was wished.' })
    return { ...p, changed, check: null, house: null, adds: r.rules!.filter((x) => !today.includes(x)), takesAway: today.filter((x) => !r.rules!.includes(x)) }
  }
  if (r.kind === 'house') {
    const { base, ...wish } = r.seen.house!
    if ((await houseOf(c.db, r.museum)).base !== base) changed.push({ what: 'house', change: null, title: '', message: 'How this museum writes was changed after this was wished.' })
    return { ...p, changed, check: null, house: wish, adds: [], takesAway: [] }
  }
  const by = new Map(rows.map((x) => [x.id, x]))
  for (const id of r.ids) {
    const was = r.seen.changes[id], x = by.get(id), title = was?.title ?? String(id)
    if (!x || !waits(x)) changed.push({ what: 'gone', change: id, title, message: `The change to “${title}” no longer waits${x ? ` (${x.state})` : ''}.` })
    else if (markOf(x) !== was?.mark) changed.push({ what: 'value', change: id, title, message: `The change to “${title}” says something else now.` })
  }
  const open = rows.filter(waits).map((x) => x.id), a = p.state === 'waiting' && open.length ? await checked(c, open) : null
  if (a) {
    for (const [k, x] of Object.entries(recordsOf(a))) if (r.seen.records[k] && r.seen.records[k].mark !== x.mark) changed.push({ what: 'record', change: null, title: x.title, message: `“${x.title}” itself was changed meanwhile.` })
    for (const x of a.problems) if (!r.seen.problems.includes(x.message)) changed.push({ what: 'check', change: null, title: '', message: `New in the check: ${x.message}` })
  }
  return { ...p, changed, check: a, house: null, adds: [], takesAway: [] }
}

/** Ends it: a person when it is done or not wanted, an agent only what it made itself. */
async function end(c: Call): Promise<Prepared> {
  const b = await c.json(), r = await find(c), state = b.state === 'done' || b.state === 'set_aside' ? b.state : bad('“state” is done or set_aside.', 'state')
  if (c.who.agent && (state !== 'set_aside' || r.person !== c.who.person.id || r.agent !== c.who.agent.name)) return notAllowed('A connection only takes back what it prepared itself.')
  if (!c.who.agent && r.person !== c.who.person.id) c.need(r.kind === 'rules' ? 'people' : r.kind === 'house' ? 'words' : 'publish')
  const rows = r.ids.length ? await rowsOf(c, r.ids) : []
  return c.db.tx(async (q) => {
    if (!(await q.run("UPDATE sd_prepared SET state = $3, ended_by = $4, ended_at = $5 WHERE museum = $1 AND id = $2 AND state = 'waiting'", [r.museum, r.id, state, c.who.person.email, nowIso()]))) return clash('This was ended already.')
    await log(q, r.museum, actorOf(c.who, r.museum), 'prepare', `${state === 'done' ? 'Done with' : 'Set aside'} what was prepared${r.note ? `: ${r.note}` : ''}`, { kind: 'prepared', id: r.id })
    return { ...toPrepared(r, rows), state }
  })
}

export const prepareRoutes: Route[] = [
  { method: 'GET', path: '/museums/:m/prepared', for: 'read', agents: 'read', writes: null, run: list },
  { method: 'POST', path: '/museums/:m/prepared', for: 'read', agents: 'propose', writes: 'prepared', run: prepare },
  { method: 'GET', path: '/museums/:m/prepared/:id', for: 'read', agents: 'read', writes: null, run: async (c) => now(c, await find(c)) },
  { method: 'PATCH', path: '/museums/:m/prepared/:id', for: 'read', agents: 'propose', writes: 'prepared', run: end },
]
