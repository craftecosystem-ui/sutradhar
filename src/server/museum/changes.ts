/** Edits. Nothing here touches a table of the museums: a change waits in `sd_changes` until somebody publishes it. */
import 'server-only'
import type { Line } from '@/shared/control'
import type { ContentType } from '@/shared/manifest'
import { isScope, readScope } from '@/shared/reach'
import type { Change, ChangeOp, ChangesAnswer, Conflict, Hold, Json, MadeBy, Page, Right } from '@/shared/types'
import { countActs, isOwn } from '../agent/limits'
import type { Call } from '../api/call'
import { json, nowIso, type Param, type Tx } from '../db'
import { clash, bad, HttpError, notAllowed, notFound } from '../errors'
import { putUpItself, staysUp } from './built'
import { isValue, lineFor, personOnly, rightsFor, VALUE, valuesOfMuseum, wrongScope, wrongValue } from './controls'
import { apply, baseOf, conflictOf, isStale, lockMuseum, openChanges, readBase, toChange, type ChangeRow } from './drafts'
import { goneOf, needConsent, putPlace, refuse } from './consent'
import { holdOf } from './holds'
import { log } from './log'
import { measure, measures } from './measure'
import { fromOf, named, orderOf, wordsIn } from './order'
import { getAt, stepsOf, overlap, placeOf, RECORD_ID, same, setAt, titleOf } from './paths'
import { atVersion, gateFor, placeIn, tryClean } from './records'
import { readOne, typeIn, typesOf } from './stores'

export const ID = RECORD_ID
/** Who edits, and where: a call, or a part of one that goes over several museums. */
export type Asker = Pick<Call, 'db' | 'who' | 'museum' | 'access'>
const OPS: readonly ChangeOp[] = ['set', 'unset', 'create', 'delete', 'restore']
const MOST = 500

/** The right a change needs. Words in another language need only `words`. */
export function rightFor(c: Pick<Call, 'museum'>, t: ContentType, path: string, op: ChangeOp, id = ''): Right[] {
  if (isValue(t)) { const l = t.lines.get(id); return l ? rightsFor(l, path) : [] }
  if (t.store.table === 'market_listings') return ['shop']
  if (t.settingsOnly || (t.store.table === 'exhibitions' && t.store.column === '*')) return ['settings']
  if (path && typesOf(c.museum).settings.some((s) => s.type === t.id && s.path === path)) return ['settings']
  return (op === 'set' || op === 'unset') && placeOf(t, path)?.translation ? ['words', 'works'] : ['works']
}
export function mayEdit(c: Asker, t: ContentType, path: string, op: ChangeOp, id = '') {
  if (!rightFor(c, t, path, op, id).some((r) => c.access.rights.includes(r))) notAllowed('Your role does not include changing this.')
  if (c.who.agent && isValue(t) && t.lines.get(id)?.people) personOnly()
  const l = c.who.agent?.limits
  if (l?.types && !l.types.includes(t.id)) notAllowed(`This connection is kept to other kinds of record than “${t.name}”.`)
  if (l?.langs) { const p = path && (op === 'set' || op === 'unset') ? placeOf(t, path) : null; if (!p?.lang || !l.langs.includes(p.lang)) notAllowed(`This connection only changes words in: ${l.langs.join(', ')}.`) }
  if (l?.areas) {
    // a line of the ledger, also when it is asked for by the record it lies in, or with the whole of that record
    const at = path.replace(/^i18n\.[^.]+\./, ''), lines = isValue(t) ? [t.lines.get(id)].filter((x) => !!x) : [...(valuesOfMuseum(c.museum)?.lines.values() ?? [])].filter((x) => { const r = 'record' in x.by ? (x.by.record as { type: string; path: string }) : null; return r?.type === t.id && (at === '' || overlap(at, r.path)) }), out = lines.find((x) => !l.areas!.includes(x.area))
    if (out) notAllowed(`This agent is kept to other areas than “${out.name}”.`)
    // what is in no area at all is open only where an owner has named its kind too
    if (!lines.length && !l.types) notAllowed(`This agent is kept to: ${l.areas.join(', ')}. This place is in none of them.`)
  }
  // a price is money, and taking a record away is for a person
  if (c.who.agent && (op === 'delete' || t.store.table === 'market_listings')) throw new HttpError(403, 'person_only', 'Only a person may do this: publishing, deleting for good, money, and who has access.')
}

export interface Edit { t: ContentType; id: string; ex: string | null; path: string; op: ChangeOp; value: Json; base: string; at: number }
export async function readEdit(c: Asker, v: unknown, i: number): Promise<Edit> {
  let e = v as Record<string, unknown> | null
  const at = `edits[${i}]`
  if (typeof e !== 'object' || e === null) return bad('An edit cannot be read.', at)
  if (e.type === VALUE) {
    const t = typeIn(c.museum, VALUE)
    if (isValue(t)) {
      const l = lineFor(t, e.id, c.museum.name)
      if (c.who.agent && l.people) personOnly()
      if (c.who.agent?.limits.areas && !c.who.agent.limits.areas.includes(l.area)) return notAllowed(`This agent is kept to other areas than “${l.name}”.`)
      if ('value' in l.by) return readValue(c, t, l, e, i)
      // it lies in a record: that is what is changed
      const r = (l.by as { record: { type: string; path: string; id?: string } }).record, where = readScope(String(e.path ?? '')), of = typeIn(c.museum, r.type), row = of.store.table === 'exhibitions' && of.store.column === '*'
      if (!stepsOf(r.path)) return bad(`“${l.name}” is in every entry of a list: change it in its record.`, `${at}.id`)
      const work = r.id ?? (row ? where?.exhibition : where?.work?.type === r.type ? where.work.id : undefined)
      if (!work && of.many) return bad(row ? 'Say of which: “exhibition:<id>”.' : `Say of which: “work:${r.type}/<id>”.`, `${at}.path`)
      const lang = where?.lang, wrong = (e.op ?? 'set') === 'set' ? await wrongValue(c.db, c.museum, l, e.value) : null
      if (lang && !l.form?.translations?.languages.includes(lang)) return bad(`“${l.name}” is not kept in this language.`, `${at}.path`)
      if (wrong) return bad(wrong, `${at}.value`)
      e = { ...e, type: r.type, id: work, ...(where?.exhibition && !row ? { exhibition: where.exhibition } : {}), path: lang ? l.form!.translations!.path.replace('{lang}', lang) : r.path }
    }
  }
  const t = typeIn(c.museum, String(e.type ?? '')), op = (e.op ?? 'set') as ChangeOp
  if (!OPS.includes(op)) return bad(`“op” is one of ${OPS.join(', ')}.`, `${at}.op`)
  if (typeof e.base !== 'string' || !e.base) return bad('Say which version you started from.', `${at}.base`)
  const id = t.many ? e.id : t.id
  if (typeof id !== 'string' || !ID.test(id)) return bad('The id may use letters, digits, “-”, “_” and “.”.', `${at}.id`)
  const ex = await placeIn(c.db, c.museum, t, typeof e.exhibition === 'string' ? e.exhibition : null)
  let path = typeof e.path === 'string' ? e.path : '', value = (e.value ?? null) as Json
  if (op === 'create' || op === 'delete' || op === 'restore') {
    path = ''
    if (!t.many && op === 'create') return bad('There is only one of these.', `${at}.op`)
    if (op === 'delete') value = null
    else if (op === 'restore') value = (typeof value === 'number' ? await atVersion(c.db, c.museum, t, ex, id, value) : bad('Say which version, by its number.', `${at}.value`)) as Json
    else {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) return bad('Send the new record.', `${at}.value`)
      value = { ...(t.blank as object), ...value, id, ...(t.store.table === 'content_items' && t.store.kind ? { kind: t.store.kind } : {}) } as Json
    }
  } else {
    const p = path && placeOf(t, path)
    if (!p) return bad(`${t.name} has no field “${path}” that ${c.museum.name} reads.`, `${at}.path`)
    if (p.field.readOnly) return bad(`“${p.field.label}” is set by the museum itself.`, path)
    if (op === 'set' && value === null) return bad('To take a value away, send op "unset".', path)
    if (op === 'unset') value = null
  }
  if (JSON.stringify(value).length > 512 * 1024) return bad('That is too long.', path || at)
  mayEdit(c, t, path, op)
  const own = op === 'delete' && putUpItself(c.museum, t, id)
  if (own) return clash(staysUp(titleOf(t, own, id)))
  return { t, id, ex, path, op, value, base: e.base, at: i }
}

async function readValue(c: Asker, t: ContentType & Parameters<typeof wrongScope>[2], l: Line, e: Record<string, unknown>, i: number): Promise<Edit> {
  const at = `edits[${i}]`, op = (e.op ?? 'set') as ChangeOp, path = typeof e.path === 'string' ? e.path : ''
  if (op !== 'set' && op !== 'unset') return bad('A value is set, or unset to go back to the inherited one.', `${at}.op`)
  if (typeof e.base !== 'string' || !e.base) return bad('Say which version you started from.', `${at}.base`)
  mayEdit(c, t, path, op, l.id)
  // one that was set when the museum still had that room can always go
  const no = op === 'unset' ? (isScope(path) ? null : 'Say where it is set.') : await wrongScope(c.db, c.museum, t, l, path)
  if (no) return bad(no, `${at}.path`)
  if (op === 'set') { const wrong = e.value === undefined || e.value === null ? 'To take a value away, send op "unset".' : await wrongValue(c.db, c.museum, l, e.value); if (wrong) return bad(wrong, `${at}.value`) }
  return { t, id: l.id, ex: null, path, op, value: (op === 'set' ? e.value : null) as Json, base: e.base, at: i }
}

/** With a new model goes its size, as the server measures it. */
async function measured(c: Call, e: Edit): Promise<Edit[]> {
  if (!measures(e.t)) return [e]
  // a version put back was measured when it was made
  if (e.op === 'create') {
    const { dims: _said, ...rest } = e.value as Record<string, Json>, dims = await measure(c.db, c.museum.id, rest.model)
    return [{ ...e, value: (dims ? { ...rest, dims } : rest) as Json }]
  }
  if (e.path !== 'model') return [e]
  const dims = e.op === 'set' ? await measure(c.db, c.museum.id, e.value) : null
  return [e, { ...e, path: 'dims', op: dims ? 'set' : 'unset', value: (dims ?? null) as Json }]
}

const insert = (q: Tx, c: Asker, e: Edit, x: { title: string; before: Json; state: 'draft' | 'proposed'; stamp: string; why: string | null; job: string | null; made?: MadeBy }) =>
  q.one<ChangeRow>(
    `INSERT INTO sd_changes (museum, exhibition, type, item, title, path, before, after, op, state, base, why, by_id, by_email, agent, job, at, made)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18) RETURNING *`,
    [c.museum.id, e.ex, e.t.id, e.id, x.title, e.path, json(x.before), json(e.value), e.op, x.state, x.stamp, x.why, c.who.person.id, c.who.person.email, c.who.agent?.name ?? null, x.job, nowIso(), x.made ? json(x.made) : null])

export const undo = (q: Tx, c: Asker, ids: number[]) => (ids.length ? q.run(`UPDATE sd_changes SET state = 'undone', decided_by = $2, decided_at = $3 WHERE museum = $1 AND id IN (${ids.map((_, i) => `$${i + 4}`).join(', ')})`, [c.museum.id, c.who.person.email, nowIso(), ...ids]) : 0)
/** Drafts that the new one makes meaningless: of the same place, or of something inside it. */
const replaced = (open: ChangeRow[], path: string) => open.filter((x) => x.state === 'draft' && (path === '' || (x.path !== '' && x.path.length >= path.length && overlap(path, x.path)))).map((x) => x.id)

/** Refuses what the museum's own studio would refuse, so nobody works on something that can never be published. */
async function checkDraft(c: Asker, t: ContentType, stored: ReturnType<typeof apply>, draft: ReturnType<typeof apply>, paths: string[], restoring: boolean) {
  if (!draft) return
  const gate = await gateFor(c.museum), r = tryClean(gate, t, draft, stored, { restoring, admin: c.access.rights.includes('publish') && !c.who.agent })
  if (!r.problem) return
  const field = r.problem.field ?? ''
  // an old fault in another field does not stop this edit; publishing will name it
  if (stored && paths.every((p) => p !== '' && (!field || !overlap(p, field))) && tryClean(gate, t, stored, stored).problem?.field === field) return
  throw new HttpError(r.adminOnly ? 403 : 400, r.adminOnly ? 'not_allowed' : 'refused', r.problem.message, { field, problems: [r.problem] })
}

export async function edit(c: Call): Promise<ChangesAnswer> {
  const b = await c.json(4 * 1024 * 1024)
  if (!Array.isArray(b.edits) || !b.edits.length) return bad('Send { edits: […] }.', 'edits')
  if (b.edits.length > MOST) return bad(`At most ${MOST} edits at once.`, 'edits')
  const edits: Edit[] = []
  for (const [i, e] of b.edits.entries()) edits.push(...(await measured(c, await readEdit(c, e, i))))
  return put(c, edits, b)
}
/** Edits that have been read, as drafts or proposals. `b`: { proposal, why, job, dryRun } of the request. */
export async function put(c: Asker, edits: Edit[], b: Record<string, unknown>, made?: MadeBy): Promise<ChangesAnswer> {
  // an agent proposes, unless its person has allowed it to make drafts
  const proposed = b.proposal === true || (!!c.who.agent && !c.who.agent.scopes.includes('draft'))
  const why = typeof b.why === 'string' ? b.why.slice(0, 2000) : null, job = typeof b.job === 'string' ? b.job.slice(0, 100) : null
  const stories = b.stories === undefined ? [] : Array.isArray(b.stories) && b.stories.length <= 20 && b.stories.every((x) => typeof x === 'string') ? [...new Set(b.stories as string[])] : bad('“stories” names the stories of makers this was made from.', 'stories')
  if (b.dryRun === true) return tried(c, edits, { proposed, why, job, made, stories })
  return c.db.tx(async (q) => { await lockMuseum(q, c.museum.id); return keep(q, c, edits, { proposed, why, job, made, stories }) })
}
class Tried extends Error { constructor(readonly answer: ChangesAnswer) { super('only tried') } }
/** Goes the whole way and turns back at the end: the same checks and the same refusals, and nothing is kept or logged. */
async function tried(c: Asker, edits: Edit[], o: Parameters<typeof keep>[3]): Promise<ChangesAnswer> {
  try { return await c.db.tx(async (q): Promise<ChangesAnswer> => { await lockMuseum(q, c.museum.id); throw new Tried(await keep(q, c, edits, o)) }) }
  catch (e) { if (e instanceof Tried) return { ...e.answer, changes: e.answer.changes.map((x) => ({ ...x, id: 0 })), bases: {}, dryRun: true }; throw e }
}
export const JOB_OVER = 'This job does not run any more.'
/** Writes edits down as drafts or proposals: all, or none. The museum is locked. */
export async function keep(q: Tx, c: Asker, edits: Edit[], o: { proposed: boolean; why: string | null; job: string | null; /** A machine wrote it. */ made?: MadeBy; /** Stories of makers it was made from; `letter`: it is the very words. */ stories?: string[]; letter?: true }): Promise<ChangesAnswer> {
  const { why, job } = o, held: Hold[] = [], gone = await goneOf(q, c.museum.id)
  for (const e of edits) refuse(gone, e.t, { type: e.t.id, exhibition: e.ex, id: e.id }, e, !!c.who.agent || !!o.made)
  for (const id of o.stories ?? []) {
    const s = (await q.one<{ invite: string; state: string }>('SELECT invite, state FROM sd_stories WHERE museum = $1 AND id = $2', [c.museum.id, id])) ?? notFound('There is no such story.')
    if (s.state !== 'yes') return clash('The maker has not said yes to these words.')
    await needConsent(q, s.invite, 'site')
    if (c.who.agent) await needConsent(q, s.invite, 'agents')
  }
  let begins = false
  if (c.who.agent && job) {
    // what was stopped or taken back stays so, whatever was still under way
    const j = await q.one<{ own: boolean; state: string }>('SELECT own, state FROM sd_jobs WHERE museum = $1 AND id = $2', [c.museum.id, job])
    // by its key and not by its name, which any program can give itself
    if (j?.own && c.who.agent.key !== job && !isOwn(c.who.agent)) return clash('This job is with the museum’s own agent.')
    if (j && (j.own ? !['running', 'paused'].includes(j.state) : j.state === 'stopped')) return clash(JOB_OVER)
    begins = !!j && !j.own && j.state === 'waiting'
  }
  const changes: ChangeRow[] = [], bases: Record<string, string> = {}, conflicts: Conflict[] = [], groups = Map.groupBy(edits, (e) => `${e.t.id}|${e.ex}|${e.id}`)
  for (const group of groups.values()) {
    const { t, ex, id } = group[0], s = await readOne(q, c.museum, t, ex, id)
    let open = await openChanges(q, c.museum.id, { type: t.id, exhibition: ex, id })
    const seenUpTo = open.at(-1)?.id ?? 0, made: ChangeRow[] = [], taken = c.who.agent ? await holdOf(q, c.museum.id, t.id, ex, id, true) : null
    if (taken) held.push(taken)
    // a person works there: whatever an agent may do elsewhere, here it proposes
    const proposed = o.proposed || !!taken
    for (const e of group) {
      const b = readBase(e.base), before = (s.item ? getAt(s.item, e.path) : undefined) ?? null, title = titleOf(t, apply(t, id, s.item, open.filter((x) => x.state === 'draft')) ?? (e.value as never), id)
      const over = open.findLast((x) => x.state === 'draft' && x.id > b.seen && x.id <= seenUpTo && (!c.who.agent || x.by_id !== c.who.person.id || x.agent !== c.who.agent.name) && overlap(x.path, e.path) && !same(x.after, e.value))
      if (b.stamp !== s.stamp || over) { conflicts.push(conflictOf(t, s, { path: e.path, before, after: e.value, exhibition: ex, title }, open, over)); if (over && b.stamp === s.stamp && over.by_id === c.who.person.id && !over.agent) conflicts.at(-1)!.mine = true; continue }
      if (e.op !== 'create' && e.op !== 'restore' && !s.item && t.many && !open.some((x) => x.op === 'create' || x.op === 'restore')) return notFound('There is no such record. It may have been deleted.')
      if (!proposed) {
        const gone = replaced(open, e.path)
        await undo(q, c, gone)
        open = open.filter((x) => !gone.includes(x.id))
        // back to what is published: then nothing waits
        const now = apply(t, id, s.item, open.filter((x) => x.state === 'draft'))
        if (e.op === 'delete' ? !s.item : same(now && (getAt(now, e.path) ?? null), e.value) && (now !== null || e.value === null)) continue
      }
      if (e.op === 'set') { const now = apply(t, id, s.item, open.filter((x) => x.state === 'draft')) ?? { id }; if (!setAt(now, e.path, e.value)) return bad('There is no such place in this record.', e.path) }
      const row = (await insert(q, c, e, { title, before, state: proposed ? 'proposed' : 'draft', stamp: s.stamp, why, job, made: o.made }))!
      open.push(row); made.push(row)
    }
    const counted = open.filter((x) => x.state === 'draft' || made.includes(x))
    if (group.length && made.length) await checkDraft(c, t, s.item, apply(t, id, s.item, counted), group.map((e) => e.path), group.some((e) => e.op === 'restore'))
    changes.push(...made)
    bases[`${t.id}/${id}`] = baseOf(s, open)
  }
  for (const story of o.stories ?? []) for (const x of changes) if (x.path && x.op === 'set') await putPlace(q, { museum: c.museum.id, story, type: x.type, item: x.item, exhibition: x.exhibition, path: x.path, title: x.title, kind: o.letter ? 'words' : 'summary', answer: 'yes', by_email: c.who.person.email })
  if (conflicts.length) throw new HttpError(409, 'conflict', conflicts[0].mine ? `You changed “${conflicts[0].title}” in another window meanwhile.` : conflicts[0].by ? `${conflicts[0].by} changed “${conflicts[0].title}” meanwhile.` : `“${conflicts[0].title}” was changed meanwhile.`, { conflicts })
  // what describes pictures is under the same limits as the museum's own agent
  if (changes.length && (isOwn(c.who.agent) || o.made?.how === 'description')) await countActs(q, c.museum.id, changes.length)
  for (const proposed of [false, true]) {
    const some = changes.filter((x) => (x.state === 'proposed') === proposed), what = [...new Set(some.map((x) => x.title))]
    if (some.length) await log(q, c.museum.id, { id: c.who.person.id, email: c.who.person.email, agent: c.who.agent?.name ?? null }, proposed ? 'propose' : 'edit', `${proposed ? 'Proposed' : 'Made'} ${some.length} ${some.length === 1 ? 'change' : 'changes'} to ${what.length > 3 ? `${what.length} records` : what.map((x) => `“${x}”`).join(', ')}`, some.length === 1 ? { kind: some[0].type, id: some[0].item } : undefined)
  }
  // proposals are there: whoever looks must not read that the job still waits for its agent, and no other agent may take it
  if (begins && changes.length) await q.run("UPDATE sd_jobs SET state = 'running', agent = $3, steps = steps || $4::jsonb, updated_at = $5 WHERE museum = $1 AND id = $2 AND state = 'waiting'", [c.museum.id, job, c.who.agent!.name, json([{ at: nowIso(), text: 'Begun' }]), nowIso()])
  return { changes: changes.map((x) => toChange(c.museum, x)), bases, ...(held.length ? { held } : {}) }
}

/** That a draft already has its day: it is in a publication that is planned. Of a row of sd_changes named `sd_changes`. */
export const HAS_ITS_DAY = "EXISTS (SELECT 1 FROM sd_batches b WHERE b.museum = sd_changes.museum AND b.state = 'planned' AND b.change_ids @> to_jsonb(sd_changes.id))"
const CHANGE_WAYS = { made: 'id', changed: 'coalesce(decided_at, at)', name: named('title'), by: named('by_email'), kind: 'type', state: 'state' }
export async function listChanges(c: Call): Promise<Page<Change>> {
  const p = c.url.searchParams, states = (p.get('state') ?? 'draft,proposed').split(',').filter((s) => ['proposed', 'draft', 'published', 'refused', 'undone'].includes(s)), limit = Math.min(500, Math.max(1, Number(p.get('limit')) || 200))
  if (!states.length) return bad('“state” is one of proposed, draft, published, refused, undone.', 'state')
  const params: Param[] = [c.museum.id, ...states], where = [`museum = $1 AND state IN (${states.map((_, i) => `$${i + 2}`).join(', ')})`]
  const and = (sql: string, v: Param) => { params.push(v); where.push(sql.replace('?', `$${params.length}`)) }
  if (p.get('job')) and('job = ?', p.get('job'))
  if (p.get('mine') === '1') and('by_id = ?', c.who.person.id)
  if (p.get('by')) and('by_email = ?', p.get('by'))
  if (p.get('type')) and('type = ?', p.get('type'))
  where.push(...wordsIn(p, 'title, item, path, why', (v) => { params.push(v); return `$${params.length}` }))
  const order = orderOf(p, CHANGE_WAYS, 'id DESC'), from = order ? fromOf(p) : 0
  if (p.get('planned') === '0') where.push(`NOT ${HAS_ITS_DAY}`)
  const total = (await c.db.one<{ n: number }>(`SELECT count(*) AS n FROM sd_changes WHERE ${where.join(' AND ')}`, params))!.n
  if (Number(p.get('cursor')) && !order) and('id < ?', Number(p.get('cursor')))
  const rows = await c.db.query<ChangeRow>(`SELECT * FROM sd_changes WHERE ${where.join(' AND ')} ORDER BY ${order ?? 'id DESC'} LIMIT ${limit + 1} OFFSET ${from}`, params), page = rows.slice(0, limit), stale = new Map<string, boolean>()
  for (const x of page) if (x.state === 'draft' || x.state === 'proposed') {
    const t = typesOf(c.museum).types.find((y) => y.id === x.type) ?? (x.type === VALUE ? valuesOfMuseum(c.museum) : null)
    stale.set(String(x.id), !t || isStale(await readOne(c.db, c.museum, t, x.exhibition, x.item), x))
  }
  const days = new Map<number, string>()
  if (page.some((x) => x.state === 'draft')) for (const b of await c.db.query<{ change_ids: number[]; planned_for: string }>("SELECT change_ids, planned_for FROM sd_batches WHERE museum = $1 AND state = 'planned'", [c.museum.id])) for (const i of b.change_ids) days.set(Number(i), b.planned_for)
  const { stoodAt } = await import('./everything'), now = await stoodAt(c.db, c.museum, page.map((x) => ({ ...x, id: Number(x.id) })))
  return { items: page.map((x) => ({ ...toChange(c.museum, x, stale.get(String(x.id)) ?? false), ...(now.has(Number(x.id)) ? { now: now.get(Number(x.id)) } : {}), ...(x.state === 'draft' && days.has(Number(x.id)) ? { planned: days.get(Number(x.id)) } : {}) })), next: rows.length > limit ? String(order ? from + limit : page.at(-1)!.id) : null, total }
}

/** Takes proposals as drafts, or refuses them. */
export async function decide(c: Call): Promise<ChangesAnswer> {
  const b = await c.json(), ids = readIds(b.ids)
  if (typeof b.take !== 'boolean') return bad('Send { ids, take: true or false }.', 'take')
  return c.db.tx(async (q) => {
    await lockMuseum(q, c.museum.id)
    const rows = await changesBy(q, c, ids), gone = await goneOf(q, c.museum.id)
    const out: ChangeRow[] = [], bases: Record<string, string> = {}, conflicts: Conflict[] = []
    for (const x of rows) {
      if (x.state !== 'proposed') throw new HttpError(409, 'conflict', `“${x.title}” has been decided already.`)
      const t = typeIn(c.museum, x.type)
      mayEdit(c, t, x.path, x.op, x.item)
      if (b.take) refuse(gone, t, { type: x.type, exhibition: x.exhibition, id: x.item }, { path: x.path, op: x.op, value: x.after }, !!x.agent || !!x.made)
      const taken = c.who.agent && (await holdOf(q, c.museum.id, x.type, x.exhibition, x.item, true))
      if (taken) return clash(`${taken.by} has taken over “${x.title}” and decides about it.`)
      const s = await readOne(q, c.museum, t, x.exhibition, x.item), open = await openChanges(q, c.museum.id, { type: x.type, exhibition: x.exhibition, id: x.item })
      if (b.take) {
        // the record was saved since, but not in this place: the proposal still says the same
        const moved = isStale(s, x) && !same((s.item ? getAt(s.item, x.path) : null) ?? null, x.before)
        if (moved || (x.op === 'create' && s.item)) { conflicts.push(conflictOf(t, s, x, open)); continue }
        await undo(q, c, replaced(open, x.path))
        // it comes last, after any draft made meanwhile
        const row = (await q.one<ChangeRow>(
          `INSERT INTO sd_changes (museum, exhibition, type, item, title, path, before, after, op, state, base, why, by_id, by_email, agent, job, at, decided_by, decided_at, made)
           SELECT museum, exhibition, type, item, title, path, before, after, op, 'draft', $2, why, by_id, by_email, agent, job, at, $3, $4, made || jsonb_build_object('taken', $3::text) FROM sd_changes WHERE id = $1 RETURNING *`, [x.id, s.stamp, c.who.person.email, nowIso()]))!
        await q.run("UPDATE sd_changes SET state = 'undone', decided_by = $2, decided_at = $3 WHERE id = $1", [x.id, c.who.person.email, nowIso()])
        const now = await openChanges(q, c.museum.id, { type: x.type, exhibition: x.exhibition, id: x.item })
        await checkDraft(c, t, s.item, apply(t, x.item, s.item, now.filter((y) => y.state === 'draft')), [x.path], x.op === 'restore')
        bases[`${x.type}/${x.item}`] = baseOf(s, now)
        out.push(row)
      } else out.push((await q.one<ChangeRow>("UPDATE sd_changes SET state = 'refused', decided_by = $2, decided_at = $3 WHERE id = $1 RETURNING *", [x.id, c.who.person.email, nowIso()]))!)
    }
    if (conflicts.length) throw new HttpError(409, 'conflict', `“${conflicts[0].title}” was changed after this was proposed.`, { conflicts })
    await log(q, c.museum.id, { id: c.who.person.id, email: c.who.person.email, agent: c.who.agent?.name ?? null }, b.take ? 'take' : 'refuse', `${b.take ? 'Took' : 'Refused'} ${rows.length} ${rows.length === 1 ? 'proposal' : 'proposals'}`)
    return { changes: out.map((x) => toChange(c.museum, x)), bases }
  })
}

export function readIds(v: unknown, field = 'ids'): number[] {
  return Array.isArray(v) && v.length && v.length <= MOST && v.every((x) => Number.isInteger(x) && x > 0) ? [...new Set(v as number[])].sort((a, b) => a - b) : bad(`Send between 1 and ${MOST} numbers.`, field)
}
export async function changesBy(q: Tx, c: Pick<Call, 'museum'>, ids: number[]): Promise<ChangeRow[]> {
  const rows = await q.query<ChangeRow>(`SELECT * FROM sd_changes WHERE museum = $1 AND id IN (${ids.map((_, i) => `$${i + 2}`).join(', ')}) ORDER BY id`, [c.museum.id, ...ids])
  return rows.length === ids.length ? rows : notFound('One of these changes does not exist here.')
}

/** Takes back a change that waits. One's own, or anybody's for who may publish. */
export function withdraw(c: Call): Promise<{ ok: true }> {
  const id = Number(c.params.id)
  if (!Number.isInteger(id)) return Promise.resolve(notFound())
  return c.db.tx(async (q) => {
    await lockMuseum(q, c.museum.id)
    const [x] = await changesBy(q, c, [id]), agent = c.who.agent?.name ?? null
    if (x.state !== 'draft' && x.state !== 'proposed') throw new HttpError(409, 'conflict', 'This change does not wait any more.')
    if (agent ? x.by_id !== c.who.person.id || x.agent !== agent : x.by_id !== c.who.person.id && !c.access.rights.includes('publish')) notAllowed('This change is somebody else’s.')
    await undo(q, c, [id])
    await log(q, c.museum.id, { id: c.who.person.id, email: c.who.person.email, agent }, 'withdraw', `Took back a change to “${x.title}”`, { kind: x.type, id: x.item })
    return { ok: true as const }
  })
}
