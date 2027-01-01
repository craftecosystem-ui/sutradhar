/** Walk and review (points and rooms walked), tasks, and jobs for agents. All in tables of our own. */
import 'server-only'
import { randomUUID } from 'node:crypto'
import type { Job, JobState, Page, Point, PointState, Task, Walk } from '@/shared/types'
import type { Call } from '../api/call'
import { readyMake, startMake } from '../agent/make'
import { ownsAll } from '../agent/askers'
import { EVERY } from '../auth/access'
import { goOnRun, readyRun, startRun } from '../agent/own'
import { json, nowIso, type Param, type Q } from '../db'
import { bad, clash, notAllowed, notFound, personOnly } from '../errors'
import { toBin } from './bin'
import { actorOf, log, type Actor } from './log'
import { fromOf, named, orderOf, wordsIn } from './order'

/** Everybody but a viewer. */
export const working = (c: Call) => { if (!c.access.rights.some((r) => r !== 'read')) notAllowed('Your role is to look. Ask an owner for more.') }
const text = (v: unknown, field: string, max: number, was = ''): string => (v === undefined ? was : typeof v !== 'string' ? bad('That is not a text.', field) : v.length > max ? bad(`At most ${max} letters.`, field) : v.trim())
const small = (v: unknown, field: string, was: unknown = null) => (v === undefined ? was : JSON.stringify(v).length > 20_000 ? bad('That is too long.', field) : v)
const by = (c: Call) => actorOf(c.who, c.museum.id)
const jsonOrNull = (v: unknown) => (v === null || v === undefined ? null : json(v))

/* ------------------------------------------------------------------ points */
interface PointRow { id: string; museum: string; room: string; verdict: string; kind: string; words: string; mends: string; place: never; look: never; hour: string | null; quality: string | null; picture: string | null; has: boolean; record: Point['record']; state: PointState; job: string | null; by_email: string; agent: string | null; at: string; updated_at: string }
const POINT = 'id, museum, room, verdict, kind, words, mends, place, look, hour, quality, picture IS NOT NULL AS has, record, state, job, by_email, agent, at, updated_at'
const toPoint = (r: PointRow): Point => ({ id: r.id, museum: r.museum, room: r.room, verdict: r.verdict, kind: r.kind, words: r.words, mends: r.mends, place: r.place, look: r.look, hour: r.hour, quality: r.quality, picture: r.picture ?? null, hasPicture: r.has, record: r.record, state: r.state, job: r.job, by: r.by_email, agent: r.agent, at: r.at, updatedAt: r.updated_at })
const POINT_STATES: PointState[] = ['open', 'working', 'proposed', 'done', 'left']
const PICTURE = /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+=*$/

export async function points(c: Call): Promise<Page<Point>> {
  const p = c.url.searchParams, params: Param[] = [c.museum.id], where = ['museum = $1'], limit = Math.min(500, Math.max(1, Number(p.get('limit')) || 200)), from = Math.max(0, Number(p.get('cursor')) || 0)
  const states = (p.get('state') ?? '').split(',').filter((s) => POINT_STATES.includes(s as PointState))
  if (states.length) { where.push(`state IN (${states.map((s) => { params.push(s); return `$${params.length}` }).join(', ')})`) }
  for (const [k, col] of Object.entries({ room: 'room', mends: 'mends', job: 'job', by: 'by_email' })) if (p.get(k)) { params.push(p.get(k)); where.push(`${col} = $${params.length}`) }
  where.push(...wordsIn(p, 'words, kind', (v) => { params.push(v); return `$${params.length}` }))
  const order = orderOf(p, { made: 'at', changed: 'updated_at', by: named('by_email'), room: named('room'), kind: named('kind'), state: 'state' }, 'at DESC, id') ?? 'at DESC, id'
  const W = where.join(' AND '), rows = await c.db.query<PointRow>(`SELECT ${POINT} FROM sd_points WHERE ${W} ORDER BY ${order} LIMIT ${limit + 1} OFFSET ${from}`, params), n = await c.db.one<{ n: number }>(`SELECT count(*) AS n FROM sd_points WHERE ${W}`, params)
  return { items: rows.slice(0, limit).map(toPoint), next: rows.length > limit ? String(from + limit) : null, total: n!.n }
}
export async function point(c: Call): Promise<Point> {
  const r = await c.db.one<PointRow>(`SELECT ${POINT}, picture FROM sd_points WHERE museum = $1 AND id = $2`, [c.museum.id, c.params.id])
  return r ? toPoint(r) : notFound('There is no such point.')
}
function readPoint(c: Call, b: Record<string, unknown>, was?: Point) {
  const room = text(b.room, 'room', 60, was?.room), rooms = c.museum.manifest?.rooms ?? []
  if (b.room !== undefined && room && rooms.length && !rooms.some((r) => r.id === room)) bad('There is no such room.', 'room')
  const state = (b.state ?? was?.state ?? 'open') as PointState
  if (!POINT_STATES.includes(state)) bad(`“state” is one of ${POINT_STATES.join(', ')}.`, 'state')
  if (typeof b.picture === 'string' && (b.picture.length > 3 * 1024 * 1024 || !PICTURE.test(b.picture))) bad('A picture is a PNG or JPEG of at most 2 MB.', 'picture')
  const rec = b.record as { type?: unknown; id?: unknown } | null | undefined
  if (rec && (typeof rec.type !== 'string' || typeof rec.id !== 'string' || rec.id.length > 100)) bad('Name the record by its type and id.', 'record')
  return {
    room, state, verdict: text(b.verdict, 'verdict', 40, was?.verdict), kind: text(b.kind, 'kind', 40, was?.kind), words: text(b.words, 'words', 4000, was?.words), mends: text(b.mends, 'mends', 200, was?.mends),
    place: small(b.place, 'place', was?.place), look: small(b.look, 'look', was?.look), hour: b.hour === undefined ? (was?.hour ?? null) : b.hour === null ? null : text(b.hour, 'hour', 20), quality: b.quality === undefined ? (was?.quality ?? null) : b.quality === null ? null : text(b.quality, 'quality', 20),
    picture: b.picture === undefined ? undefined : ((b.picture as string | null) || null), record: rec === undefined ? (was?.record ?? null) : rec && { type: rec.type, id: rec.id },
  }
}
export async function addPoint(c: Call): Promise<Point> {
  working(c)
  const x = readPoint(c, await c.json(4 * 1024 * 1024)), a = by(c), at = nowIso()
  if (!x.words && !x.kind) return bad('Say what it is about.', 'words')
  const r = await c.db.tx(async (q) => {
    const row = (await q.one<PointRow>(
      `INSERT INTO sd_points (id, museum, room, verdict, kind, words, mends, place, look, hour, quality, picture, record, state, by_email, agent, at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $17) RETURNING ${POINT}, picture`,
      [randomUUID(), c.museum.id, x.room, x.verdict, x.kind, x.words, x.mends, jsonOrNull(x.place), jsonOrNull(x.look), x.hour, x.quality, x.picture ?? null, jsonOrNull(x.record), x.state, a.email, a.agent, at]))!
    await log(q, c.museum.id, a, 'point', `Made a point${x.room ? ` in ${c.museum.manifest?.rooms.find((y) => y.id === x.room)?.name ?? x.room}` : ''}: ${x.words.slice(0, 200)}`, { kind: 'point', id: row.id })
    return row
  })
  c.status = 201
  return toPoint(r)
}
const STATE_SAYS: Record<string, string> = { open: 'Opened a point again', working: 'Took a point in hand', proposed: 'Proposed something for a point', done: 'A point is mended', left: 'Left a point as it is' }
export async function patchPoint(c: Call): Promise<Point> {
  working(c)
  const b = await c.json(4 * 1024 * 1024), a = by(c)
  return c.db.tx(async (q) => {
    const was = await q.one<PointRow>(`SELECT ${POINT} FROM sd_points WHERE museum = $1 AND id = $2 FOR UPDATE`, [c.museum.id, c.params.id])
    if (!was) return notFound('There is no such point.')
    const x = readPoint(c, b, toPoint(was))
    // that something is right again is for a person to say
    if (a.agent && x.state !== was.state && (x.state === 'done' || x.state === 'left')) return notAllowed('A person says when a point is done. Set it to “proposed”.')
    const r = (await q.one<PointRow>(
      `UPDATE sd_points SET room = $3, verdict = $4, kind = $5, words = $6, mends = $7, place = $8, look = $9, hour = $10, quality = $11, record = $12, state = $13, updated_at = $14${x.picture === undefined ? '' : ', picture = $15'}
       WHERE museum = $1 AND id = $2 RETURNING ${POINT}, picture`,
      [c.museum.id, was.id, x.room, x.verdict, x.kind, x.words, x.mends, jsonOrNull(x.place), jsonOrNull(x.look), x.hour, x.quality, jsonOrNull(x.record), x.state, nowIso(), ...(x.picture === undefined ? [] : [x.picture])]))!
    if (x.state !== was.state) await log(q, c.museum.id, a, 'point', `${STATE_SAYS[x.state] ?? 'Changed a point'}: ${x.words.slice(0, 200)}`, { kind: 'point', id: was.id })
    return toPoint(r)
  })
}

/* ------------------------------------------------------------------ rooms walked */
export async function walks(c: Call): Promise<{ items: Walk[] }> {
  return { items: await c.db.query<Walk & object>('SELECT DISTINCT ON (room) room, verdict, by_email AS by, at FROM sd_walks WHERE museum = $1 ORDER BY room, at DESC, id DESC', [c.museum.id]) }
}
export async function walk(c: Call): Promise<Walk> {
  working(c)
  const b = await c.json(), room = String(b.room ?? ''), a = by(c), name = c.museum.manifest?.rooms.find((r) => r.id === room)?.name ?? bad('There is no such room.', 'room')
  if (b.verdict !== 'right' && b.verdict !== 'points') return bad('It is “right” or has “points”.', 'verdict')
  const verdict = b.verdict
  return c.db.tx(async (q) => {
    const r = (await q.one<Walk & object>('INSERT INTO sd_walks (museum, room, verdict, by_email, at) VALUES ($1, $2, $3, $4, $5) RETURNING room, verdict, by_email AS by, at', [c.museum.id, room, verdict, a.email, nowIso()]))!
    await log(q, c.museum.id, a, 'walk', `Walked ${name}: ${verdict === 'right' ? 'all right' : 'there are points'}`, { kind: 'room', id: room })
    return r
  })
}

/* ------------------------------------------------------------------ tasks */
interface TaskRow { id: string; museum: string; title: string; who: string | null; due: string | Date | null; col: string; sort: number; link: Task['link']; by_email: string; agent: string | null; at: string; updated_at: string }
const TASK = "id, museum, title, who, to_char(due, 'YYYY-MM-DD') AS due, col, sort, link, by_email, agent, at, updated_at"
const toTask = (r: TaskRow): Task => ({ id: r.id, museum: r.museum, title: r.title, who: r.who, due: r.due as string | null, column: r.col, sort: r.sort, link: r.link, by: r.by_email, agent: r.agent, at: r.at, updatedAt: r.updated_at })
const dayOk = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v)
function readTask(b: Record<string, unknown>, was?: Task) {
  const l = b.link as Task['link'] | undefined, column = text(b.column, 'column', 40, was?.column ?? 'todo')
  if (!/^[a-z0-9-]{1,40}$/.test(column)) bad('That is not a column.', 'column')
  if (l && (!['record', 'point', 'job'].includes(l.kind) || typeof l.id !== 'string' || l.id.length > 100 || (l.type !== undefined && typeof l.type !== 'string'))) bad('A task may be linked to a record, a point or a job.', 'link')
  return {
    title: text(b.title, 'title', 300, was?.title) || bad('Say what is to be done.', 'title'), column, sort: b.sort === undefined ? was?.sort : Number.isFinite(b.sort) ? (b.sort as number) : bad('That is not a number.', 'sort'),
    who: b.who === undefined ? (was?.who ?? null) : b.who === null ? null : text(b.who, 'who', 200) || null, due: b.due === undefined ? (was?.due ?? null) : b.due === null || b.due === '' ? null : typeof b.due === 'string' && dayOk(b.due) ? b.due : bad('That is not a day.', 'due'),
    link: l === undefined ? (was?.link ?? null) : l && { kind: l.kind, id: l.id, ...(l.type ? { type: l.type } : {}) },
  }
}
export async function tasks(c: Call): Promise<{ items: Task[] }> {
  const p = c.url.searchParams, params: Param[] = [c.museum.id], where = ['museum = $1'], put = (v: string) => { params.push(v); return `$${params.length}` }
  if (p.get('column')) where.push(`col = ${put(p.get('column')!)}`)
  if (p.get('who')) where.push(`lower(who) = ${put(p.get('who')!.toLowerCase())}`)
  where.push(...wordsIn(p, 'title, who', put))
  const order = orderOf(p, { name: named('title'), made: 'at', changed: 'updated_at', due: 'due', who: named('who'), by: named('by_email') }, 'col, sort, at, id') ?? 'col, sort, at'
  return { items: (await c.db.query<TaskRow>(`SELECT ${TASK} FROM sd_tasks WHERE ${where.join(' AND ')} ORDER BY ${order} LIMIT 2000`, params)).map(toTask) }
}
export async function addTask(c: Call): Promise<Task> {
  working(c)
  const x = readTask(await c.json()), a = by(c)
  const r = await c.db.tx(async (q) => {
    const row = (await q.one<TaskRow>(`INSERT INTO sd_tasks (id, museum, title, who, due, col, sort, link, by_email, agent, at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, coalesce($7, (SELECT coalesce(max(sort), 0) + 1 FROM sd_tasks WHERE museum = $2 AND col = $6)), $8, $9, $10, $11, $11) RETURNING ${TASK}`, [randomUUID(), c.museum.id, x.title, x.who, x.due, x.column, x.sort ?? null, jsonOrNull(x.link), a.email, a.agent, nowIso()]))!
    await log(q, c.museum.id, a, 'task', `New task: ${x.title}`, { kind: 'task', id: row.id })
    return row
  })
  c.status = 201
  return toTask(r)
}
export async function patchTask(c: Call): Promise<Task> {
  working(c)
  const b = await c.json(), a = by(c)
  return c.db.tx(async (q) => {
    const was = await q.one<TaskRow>(`SELECT ${TASK} FROM sd_tasks WHERE museum = $1 AND id = $2 FOR UPDATE`, [c.museum.id, c.params.id])
    if (!was) return notFound('There is no such task.')
    const x = readTask(b, toTask(was)), r = (await q.one<TaskRow>(`UPDATE sd_tasks SET title = $3, who = $4, due = $5, col = $6, sort = $7, link = $8, updated_at = $9 WHERE museum = $1 AND id = $2 RETURNING ${TASK}`, [c.museum.id, was.id, x.title, x.who, x.due, x.column, x.sort!, jsonOrNull(x.link), nowIso()]))!
    if (x.column !== was.col) await log(q, c.museum.id, a, 'task', `Moved “${x.title}” to ${x.column}`, { kind: 'task', id: was.id })
    return toTask(r)
  })
}
export async function deleteTask(c: Call) {
  working(c)
  await c.db.tx(async (q) => {
    const r = (await q.one<{ title: string }>('SELECT title FROM sd_tasks WHERE museum = $1 AND id = $2', [c.museum.id, c.params.id])) ?? notFound('There is no such task.')
    await toBin(q, c.museum.id, by(c), { kind: 'task', item: c.params.id, title: r.title }, [['museum = $1 AND id = $2', [c.museum.id, c.params.id]]])
    await log(q, c.museum.id, by(c), 'task', `Put the task “${r.title}” in the bin`, { kind: 'task', id: c.params.id })
  })
  return { ok: true }
}

/* ------------------------------------------------------------------ jobs */
export interface JobRow { own: boolean; id: string; museum: string; request: string; place: never; agent: string | null; state: JobState; steps: Job['steps']; cost_limit: number | string | null; cost: number | string | null; by_email: string; at: string; updated_at: string; trial?: boolean; kind?: 'guide' | 'translate' | null; /** Over all museums: `museum` is '*', so that nothing that asks for one museum's jobs finds it, and this is where it was asked and is paid. */ home?: string | null }
/** With what a service makes in it, if it is such a job. */
export const JOB = "*, (SELECT coalesce(tasks->0->>'kind', 'guide') FROM sd_makes k WHERE k.job = sd_jobs.id) AS kind"
const num = (v: number | string | null) => (v === null ? null : Number(v))
export const toJob = (r: JobRow): Job => ({ own: r.own, ...(r.kind ? { kind: r.kind } : {}), ...(r.trial ? { trial: true } : {}), ...(r.home ? { wide: true } : {}), id: r.id, museum: r.home ?? r.museum, request: r.request, where: r.place, agent: r.agent, state: r.state, steps: r.steps, limit: num(r.cost_limit), cost: num(r.cost), by: r.by_email, at: r.at, updatedAt: r.updated_at })
/** The jobs of a museum, `$1`; for an owner of every museum, and never for a program, also those over all museums that were asked here. */
export const jobsOf = (c: Pick<Call, 'who'>) => (!c.who.agent && ownsAll(c.who.rights) ? `(museum = $1 OR (museum = '${EVERY}' AND home = $1))` : 'museum = $1')
/** What may follow what. An agent takes a job, tells its steps, and ends in "proposed": a person says it is done. */
const NEXT: Record<JobState, JobState[]> = { waiting: ['running', 'paused', 'stopped'], running: ['proposed', 'paused', 'failed', 'stopped'], proposed: ['done', 'waiting', 'stopped'], failed: ['waiting'], stopped: ['waiting'], paused: ['waiting', 'stopped'], done: [] }
const FOR_AGENTS: JobState[] = ['running', 'proposed', 'failed']

export async function jobs(c: Call): Promise<Page<Job>> {
  const u = c.url.searchParams, s = u.get('state'), from = fromOf(u), p: Param[] = [c.museum.id], put = (v: string) => { p.push(v); return `$${p.length}` }
  const W = [jobsOf(c), ...(s ? [`state = ${put(Object.hasOwn(NEXT, s) ? s : bad('There is no such state.', 'state'))}`] : []), ...(u.get('by') ? [`by_email = ${put(u.get('by')!)}`] : []), ...wordsIn(u, 'request, agent', put)].join(' AND ')
  const order = orderOf(u, { made: 'at', changed: 'updated_at', name: named('request'), by: named('by_email'), state: 'state' }, 'at DESC, id') ?? 'at DESC, id'
  const rows = await c.db.query<JobRow>(`SELECT ${JOB} FROM sd_jobs WHERE ${W} ORDER BY ${order} LIMIT 51 OFFSET ${from}`, p), n = await c.db.one<{ n: number }>(`SELECT count(*) AS n FROM sd_jobs WHERE ${W}`, p)
  return { items: rows.slice(0, 50).map(toJob), next: rows.length > 50 ? String(from + 50) : null, total: n!.n }
}
export async function addJob(c: Call): Promise<Job> {
  working(c)
  const b = await c.json(), a = by(c), request = text(b.request, 'request', 8000) || bad('Say what is to be done.', 'request'), limit = b.limit === undefined || b.limit === null ? null : typeof b.limit === 'number' && b.limit >= 0 && b.limit <= 1e7 ? b.limit : bad('That is not an amount.', 'limit')
  const own = b.own === true
  // it costs the museum money
  if (own && a.agent) return personOnly()
  if (own) c.fresh()
  const trial = b.trial === true
  if (trial && !own) return bad('Only the museum’s own agent makes a trial.', 'trial')
  const wide = b.wide === true
  if (wide && (!own || trial)) return bad('Over all museums only the museum’s own agent looks, and it changes nothing in any case.', 'wide')
  if (wide && !ownsAll(c.who.rights)) return notAllowed('Only an owner of every museum can ask about all of them.')
  const r = await c.db.tx(async (q) => {
    const row = (await q.one<JobRow>('INSERT INTO sd_jobs (id, museum, request, place, cost_limit, by_email, at, updated_at, own, trial, home) VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8, $9, $10) RETURNING *', [randomUUID(), wide ? EVERY : c.museum.id, request, wide ? null : jsonOrNull(small(b.where, 'where')), limit, a.email, nowIso(), own, trial, wide ? c.museum.id : null]))!
    if (own) await readyRun(q, c.museum.id, row.id, c.who.person.id, { by: 'person', who: a.email, at: nowIso(), text: request })
    const points = !trial && !wide && Array.isArray(b.points) ? b.points.filter((x): x is string => typeof x === 'string').slice(0, 200) : []
    for (const id of points) await q.run("UPDATE sd_points SET job = $3, state = 'working', updated_at = $4 WHERE museum = $1 AND id = $2", [c.museum.id, id, row.id, nowIso()])
    await log(q, c.museum.id, a, 'job', wide ? 'Asked the museum’s own agent about all museums' : `Asked an agent: ${request.slice(0, 200)}`, { kind: 'job', id: row.id })
    return row
  })
  if (own) await startRun(c.db, r.id)
  c.status = 201
  return toJob(r)
}
export async function patchJob(c: Call): Promise<Job> {
  working(c)
  const b = await c.json(), a = by(c)
  const out = await c.db.tx(async (q) => {
    const was = await q.one<JobRow>(`SELECT * FROM sd_jobs WHERE ${jobsOf(c)} AND id = $2 FOR UPDATE`, [c.museum.id, c.params.id])
    if (!was) return notFound('There is no such job.')
    const state = (b.state ?? was.state) as JobState, moves = state !== was.state
    if (moves && !NEXT[was.state].includes(state)) return clash(`This job is ${was.state}: it cannot become ${String(state)}.`)
    if (a.agent) {
      if (was.own) return clash('The museum’s own agent has this job.')
      if (moves && !FOR_AGENTS.includes(state)) return notAllowed('A person decides that.')
      if (was.agent && was.agent !== a.agent) return clash(`${was.agent} has this job.`)
      if (!moves && was.state !== 'running') return clash(`This job is ${was.state}. Stop working on it.`)
    }
    if (was.own && moves && state === 'running') return clash('It begins by itself.')
    if (!was.own && moves && state === 'paused') return clash('An agent from outside is stopped, not paused.')
    // begun again, it costs money again
    if (was.own && moves && state === 'waiting') c.fresh()
    let pays: string | null = null
    if (was.own && moves && state === 'waiting') {
      const made = await readyMake(q, was.id, c.who.person.id)
      pays = made ? made.pays : await (was.state === 'paused' ? goOnRun : readyRun)(q, c.museum.id, was.id, c.who.person.id)
    }
    const step = text(b.step, 'step', 1000), steps = [...was.steps, ...(step ? [{ at: nowIso(), text: step }] : []), ...(moves ? [{ at: nowIso(), text: { waiting: 'Waits again', running: 'Begun', proposed: 'Has made proposals', done: 'Done', failed: 'Did not work', stopped: 'Stopped', paused: 'Paused' }[state] }] : []), ...(pays ? [{ at: nowIso(), text: pays }] : [])].slice(-200)
    const cost = b.cost === undefined ? num(was.cost) : a.agent && typeof b.cost === 'number' && b.cost >= (num(was.cost) ?? 0) ? b.cost : bad('What it has cost is told by the agent, and only rises.', 'cost'), limit = num(was.cost_limit)
    const over = limit !== null && cost !== null && cost > limit && state === 'running'
    if (over) steps.push({ at: nowIso(), text: 'Stopped: it reached the limit of its cost' })
    const now: JobState = over ? 'stopped' : state, r = (await q.one<JobRow>('UPDATE sd_jobs SET state = $3, steps = $4, cost = $5, agent = $6, updated_at = $7 WHERE museum = $1 AND id = $2 RETURNING *', [was.museum, was.id, now, json(steps), cost, now === 'waiting' ? null : (a.agent ?? was.agent), nowIso()]))!
    if (now !== was.state) await moved(q, was, now, a)
    return toJob((await q.one<JobRow>(`SELECT ${JOB} FROM sd_jobs WHERE id = $1`, [r.id]))!)
  })
  // each finds only what is its own
  if (out.own && out.state === 'waiting') { await startRun(c.db, out.id); await startMake(c.db, out.id) }
  return out
}
export async function moved(q: Q, j: JobRow, now: JobState, a: Pick<Actor, 'id' | 'email' | 'agent'>) {
  await log(q, j.home ?? j.museum, a, 'job', `A job is ${now}: ${j.home ? 'about all museums' : j.request.slice(0, 200)}`, { kind: 'job', id: j.id })
  const p = { proposed: 'proposed', done: 'done', failed: 'open', stopped: 'open' }[now as string]
  if (p) await q.run("UPDATE sd_points SET state = $3, updated_at = $4 WHERE museum = $1 AND job = $2 AND state IN ('working', 'proposed')", [j.museum, j.id, p, nowIso()])
}
/** The museum's own agent ends its job, unless a person has stopped it meanwhile. */
export async function endJob(q: Q, id: string, state: JobState, said?: string, from: JobState[] = ['running']): Promise<void> {
  const j = await q.one<JobRow>(`UPDATE sd_jobs SET state = $2, steps = steps || $3::jsonb, updated_at = $4 WHERE id = $1 AND state IN (${from.map((s) => `'${s}'`).join(', ')}) RETURNING *`, [id, state, json(said ? [{ at: nowIso(), text: said.slice(0, 4000) }] : []), nowIso()])
  if (j) await moved(q, j, state, { id: null, email: j.by_email, agent: j.agent })
}
