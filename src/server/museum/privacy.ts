/** Visitors' data: how long it is kept, and what there is of one person, to give it to them or to erase it. Only in this museum. */
import 'server-only'
import type { VisitorData, VisitorsKeep } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { forgetStrayKeys } from '../agent/askers'
import { isAddress } from '../auth/session'
import { config } from '../config'
import { json, nowIso, type Db, type Q } from '../db'
import { bad, notReady } from '../errors'
import { actorOf, log, studioLog } from './log'
import { forgetPace } from './pace'
import { museums } from './registry'
import { filesOf } from './storage'

const DAY = 86400_000, KEEP: VisitorsKeep = { figures: null, comments: null }
const keepOf = async (q: Q, m: string): Promise<VisitorsKeep> => ({ ...KEEP, ...(await q.one<{ json: Partial<VisitorsKeep> }>("SELECT json FROM sd_values WHERE museum = $1 AND scope = 'visitors' AND key = 'keep'", [m]))?.json })
async function put(c: Call): Promise<VisitorsKeep> {
  const b = await c.json(), was = await keepOf(c.db, c.museum.id), a = actorOf(c.who, c.museum.id)
  const days = (k: keyof VisitorsKeep, least: number) => (b[k] === undefined ? was[k] : b[k] === null ? null : Number.isInteger(b[k]) && (b[k] as number) >= least && (b[k] as number) <= 3650 ? (b[k] as number) : bad(`From ${least} to 3650 days, or null for no end.`, k))
  const now: VisitorsKeep = { figures: days('figures', 30), comments: days('comments', 30) }
  await c.db.run("INSERT INTO sd_values (museum, scope, key, json, updated_by, updated_at) VALUES ($1, 'visitors', 'keep', $2, $3, $4) ON CONFLICT (museum, scope, key) DO UPDATE SET json = excluded.json, updated_by = excluded.updated_by, updated_at = excluded.updated_at", [c.museum.id, json(now), a.email, nowIso()])
  await log(c.db, c.museum.id, a, 'visitors', `Keeps figures ${now.figures ? `for ${now.figures} days` : 'without end'}, comments ${now.comments ? `for ${now.comments} days` : 'until somebody deletes them'}`)
  return now
}
/** For the scheduler. Nothing goes unless an owner has set a time. */
export async function forget(db: Db): Promise<number> {
  let n = 0
  for (const m of await museums(db)) {
    if (config.lookOnly(m.id)) continue
    const k = await keepOf(db, m.id)
    if (k.figures) n += await db.run('DELETE FROM analytics_events WHERE site = $1 AND received_at < $2', [m.id, Date.now() - k.figures * DAY])
    if (k.comments) n += await db.run('DELETE FROM comments WHERE site = $1 AND created_at < $2', [m.id, new Date(Date.now() - k.comments * DAY).toISOString()])
    if (k.comments) n += await db.run(`DELETE FROM sd_bin WHERE museum = $1 AND kind = 'comment' AND (${ROW}->>'created_at')::timestamptz < $2`, [m.id, new Date(Date.now() - k.comments * DAY).toISOString()])
  }
  // whoever has given up their account took their comments with them: also those in the bin
  n += await db.run(`DELETE FROM sd_bin WHERE kind = 'comment' AND NOT EXISTS (SELECT 1 FROM users u WHERE u.id = ${ROW}->>'user_id')`)
  await forgetStrayKeys(db)
  return n + (await forgetPace(db))
}

/** The one row of something of a visitor's in the bin. */
const ROW = "holds->0->'rows'->0"
interface Print { id: string; storage_key: string; session_id: string; display_name: string; motif: string; created_at: string }
type Enquiry = Record<string, unknown> & { id: string }
interface Comment { id: string; item_kind: string; item_id: string; body: string; created_at: string }
async function of(q: Q, m: string, email: string) {
  const u = await q.one<{ id: string; display_name: string }>('SELECT id, display_name FROM users WHERE email = $1', [email])
  // what somebody here has deleted is theirs as long as it lies in the bin
  const bin = await q.query<{ id: string; kind: string; r: never }>(`SELECT id, kind, ${ROW} AS r FROM sd_bin WHERE museum = $1 AND ((kind IN ('comment', 'print') AND ${ROW}->>'user_id' = $2) OR (kind = 'enquiry' AND lower(${ROW}->>'email') = $3)) ORDER BY at`, [m, u?.id ?? '', email])
  const binned = <T>(kind: string): T[] => bin.filter((b) => b.kind === kind).map((b) => b.r as T)
  return {
    binned: bin.map((b) => b.id),
    user: u, enquiries: [...(await q.query<Enquiry>('SELECT id, ref, purpose, name, email, phone, message, items, wish, created_at FROM market_enquiries WHERE site = $1 AND lower(email) = $2 ORDER BY created_at', [m, email])), ...binned<Enquiry>('enquiry').map(({ id, ref, purpose, name, email, phone, message, items, wish, created_at }) => ({ id, ref, purpose, name, email, phone, message, items, wish, created_at }))],
    comments: [...(u ? await q.query<Comment>('SELECT id, item_kind, item_id, body, created_at FROM comments WHERE site = $1 AND user_id = $2 ORDER BY created_at', [m, u.id]) : []), ...binned<Comment>('comment')],
    prints: [...(u ? await q.query<Print>('SELECT id, storage_key, session_id, display_name, motif, created_at FROM visitor_prints WHERE site = $1 AND user_id = $2 ORDER BY created_at', [m, u.id]) : []), ...binned<Print>('print')],
  }
}
const LEFT = ['Figures hold no name or address, so what belongs to one person cannot be found in them.', 'The account itself is shared by all museums and stays.']
/** Also reading it is written down: whose data was asked for is not, only that it was. */
async function person(c: Call): Promise<VisitorData> {
  const b = await c.json(), email = typeof b.email === 'string' && isAddress(b.email.trim().toLowerCase()) ? b.email.trim().toLowerCase() : bad('Whose? Give an address.', 'email'), m = c.museum.id, a = actorOf(c.who, m)
  if (b.erase !== undefined && typeof b.erase !== 'boolean') return bad('“erase” is true or false.', 'erase')
  if (!b.erase) {
    const x = await of(c.db, m, email)
    await log(c.db, m, a, 'visitors', 'Took out the data of one visitor')
    // the accounts are of all museums: of one that has left nothing here, not even that there is one is said
    const here = x.comments.length + x.prints.length + x.enquiries.length > 0
    return { email, name: (here && x.user?.display_name) || null, comments: x.comments.map((r) => ({ id: r.id, about: r.item_kind ? `${r.item_kind}/${r.item_id}` : null, text: r.body, at: r.created_at })), prints: x.prints.map((r) => ({ id: r.id, name: r.display_name, motif: r.motif, at: r.created_at })), enquiries: x.enquiries as VisitorData['enquiries'], erased: false, left: LEFT }
  }
  const files = filesOf(m)
  const gone = await c.db.tx(async (q) => {
    const x = await of(q, m, email)
    if (x.prints.length && !files) return notReady('The place for this museum’s files is not set up here, so the pictures cannot be erased.')
    if (x.user) { await q.run('DELETE FROM comments WHERE site = $1 AND user_id = $2', [m, x.user.id]); await q.run('DELETE FROM visitor_prints WHERE site = $1 AND user_id = $2', [m, x.user.id]) }
    await q.run('DELETE FROM market_enquiries WHERE site = $1 AND lower(email) = $2', [m, email])
    for (const id of x.binned) await q.run('DELETE FROM sd_bin WHERE museum = $1 AND id = $2', [m, id])
    const line = `Erased the data of one visitor: ${x.comments.length} comments, ${x.prints.length} prints, ${x.enquiries.length} enquiries`
    await studioLog(q, m, a, { action: 'visitors.erase', kind: 'visitor', id: '', line })
    await log(q, m, a, 'visitors', line)
    return x
  })
  const stay: string[] = []
  for (const p of gone.prints) await files!.remove(p.storage_key).catch(() => { stay.push(`The picture ${p.storage_key} could not be erased. Tell whoever looks after the files.`) })
  return { email, name: null, comments: [], prints: [], enquiries: [], erased: true, left: [...stay, ...LEFT] }
}
export const privacyRoutes: Route[] = [
  { method: 'GET', path: '/museums/:m/visitors/keep', for: 'read', agents: 'never', writes: null, run: (c) => keepOf(c.db, c.museum.id) },
  { method: 'PUT', path: '/museums/:m/visitors/keep', for: 'people', agents: 'never', fresh: true, writes: 'values', run: put },
  { method: 'POST', path: '/museums/:m/visitors/person', for: 'people', agents: 'never', fresh: true, writes: 'visitors', run: person },
]
