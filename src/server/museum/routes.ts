import 'server-only'
import type { MuseumCard } from '@/shared/types'
import type { Call, Route } from '../api/call'
import type { Access } from '@/shared/types'
import type { Q } from '../db'
import { HttpError, notReady } from '../errors'
import { config } from '../config'
import { timingSafeEqual } from 'node:crypto'
import { decide, edit, listChanges, withdraw } from './changes'
import { batches, cancel, check, publish, publishDue, putBack } from './publish'
import { history, listRecords, oneRecord, trash } from './records'
import { museums, type MuseumInfo } from './registry'

/** What waits, by museum, in one question a table. */
async function waiting(q: Q): Promise<Map<string, MuseumCard['counts']>> {
  const out = new Map<string, MuseumCard['counts']>()
  const add = (m: string, k: keyof MuseumCard['counts'], n: number) => { const c = out.get(m) ?? { records: 0, drafts: 0, proposals: 0, points: 0, tasks: 0 }; c[k] += n; out.set(m, c) }
  const [items, changes, points, tasks] = await Promise.all([
    q.query<{ m: string; n: number }>("SELECT e.site AS m, count(*) AS n FROM content_items ci JOIN exhibitions e ON e.id = ci.exhibition_id WHERE ci.collection IN ('artworks', 'exhibits', 'infographics', 'videos', 'objects') GROUP BY e.site"),
    q.query<{ m: string; s: string; n: number }>("SELECT museum AS m, state AS s, count(*) AS n FROM sd_changes WHERE state IN ('draft', 'proposed') GROUP BY museum, state"),
    q.query<{ m: string; n: number }>("SELECT museum AS m, count(*) AS n FROM sd_points WHERE state IN ('open', 'working', 'proposed') GROUP BY museum"),
    q.query<{ m: string; n: number }>("SELECT museum AS m, count(*) AS n FROM sd_tasks WHERE col <> 'done' GROUP BY museum"),
  ])
  for (const r of items) add(r.m, 'records', r.n)
  for (const r of changes) add(r.m, r.s === 'draft' ? 'drafts' : 'proposals', r.n)
  for (const r of points) add(r.m, 'points', r.n)
  for (const r of tasks) add(r.m, 'tasks', r.n)
  return out
}
export const cardOf = (m: MuseumInfo, access: Access, counts?: MuseumCard['counts']): MuseumCard => ({
  id: m.id, name: m.name, craft: m.craft, state: m.state, address: m.address, picture: m.picture, sort: m.sort, access, ready: !!m.manifest, why: m.why,
  counts: counts ?? { records: 0, drafts: 0, proposals: 0, points: 0, tasks: 0 },
})
async function one(c: Call) {
  const [counts, ex, last] = await Promise.all([
    waiting(c.db),
    c.db.query<{ id: string; slug: string; title: string; status: 'draft' | 'published'; is_default: number }>('SELECT id, slug, title, status, is_default FROM exhibitions WHERE site = $1 ORDER BY is_default DESC, sort, created_at', [c.museum.id]),
    c.db.one<{ n: number | null }>("SELECT max(number) AS n FROM sd_batches WHERE museum = $1 AND state = 'published'", [c.museum.id]),
  ])
  return {
    ...cardOf(c.museum, c.access, counts.get(c.museum.id)), publishing: c.museum.manifest?.publishing?.mode ?? 'at-once', live: last?.n ?? null,
    exhibitions: ex.map((e) => ({ id: e.id, slug: e.slug, title: e.title, status: e.status, isDefault: Number(e.is_default) === 1 })),
  }
}

export const museumRoutes: Route[] = [
  { method: 'GET', path: '/museums', for: 'signed-in', agents: 'read', writes: null, run: async (c) => {
    const [all, counts] = await Promise.all([museums(c.db), waiting(c.db)])
    return { items: all.map((m) => cardOf(m, c.who.rights.in(m.id), counts.get(m.id))).filter((m) => m.access.rights.includes('read')) }
  } },
  { method: 'GET', path: '/museums/:m', for: 'read', agents: 'read', writes: null, run: one },
  { method: 'GET', path: '/museums/:m/manifest', for: 'read', agents: 'read', writes: null, run: async (c) => c.museum.manifest ?? notReady(c.museum.why ?? 'Not made yet.') },
  { method: 'GET', path: '/museums/:m/records', for: 'read', agents: 'read', writes: null, run: listRecords },
  { method: 'GET', path: '/museums/:m/records/:type/:id', for: 'read', agents: 'read', writes: null, run: oneRecord },
  { method: 'GET', path: '/museums/:m/history', for: 'read', agents: 'read', writes: null, run: history },
  { method: 'GET', path: '/museums/:m/trash', for: 'read', agents: 'read', writes: null, run: trash },
  { method: 'GET', path: '/museums/:m/changes', for: 'read', agents: 'read', writes: null, run: listChanges },
  // which right an edit needs depends on what it changes (changes.ts, rightFor)
  { method: 'POST', path: '/museums/:m/changes', for: 'read', agents: 'propose', writes: 'changes', run: edit },
  { method: 'POST', path: '/museums/:m/changes/decide', for: 'read', agents: 'draft', writes: 'changes', run: decide },
  { method: 'DELETE', path: '/museums/:m/changes/:id', for: 'read', agents: 'propose', writes: 'changes', run: withdraw },
  { method: 'POST', path: '/museums/:m/check', for: 'read', agents: 'read', writes: null, run: check },
  { method: 'POST', path: '/museums/:m/publish', for: 'publish', agents: 'never', writes: 'content', run: publish },
  { method: 'GET', path: '/museums/:m/batches', for: 'read', agents: 'read', writes: null, run: batches },
  { method: 'POST', path: '/museums/:m/batches/:n/back', for: 'publish', agents: 'never', writes: 'content', run: putBack },
  { method: 'DELETE', path: '/museums/:m/batches/:n', for: 'publish', agents: 'never', writes: 'batches', run: cancel },
  // the scheduler's address: it has a word of its own, not a person
  { method: 'GET', path: '/cron', for: 'open', agents: 'never', writes: 'content', run: async (c) => {
    const a = Buffer.from(c.req.headers.get('authorization') ?? ''), b = Buffer.from(`Bearer ${config.cronSecret}`)
    if (!config.cronSecret || a.length !== b.length || !timingSafeEqual(a, b)) throw new HttpError(401, 'sign_in', 'This address is for the scheduler.')
    return { items: await publishDue(c.db) }
  } },
]
