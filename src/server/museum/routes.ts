import 'server-only'
import type { MuseumCard } from '@/shared/types'
import type { Call, Route } from '../api/call'
import type { Access } from '@/shared/types'
import type { Q } from '../db'
import { bad, HttpError, notReady } from '../errors'
import { look, MUSEUM_SORTS, MUSEUM_STATE } from '@/shared/order'
import { config } from '../config'
import { timingSafeEqual } from 'node:crypto'
import { decide, edit, HAS_ITS_DAY, listChanges, withdraw } from './changes'
import { binRoutes } from './bin'
import { doWhatIsDue } from './clock'
import { backToBuild, batches, cancel, check, publish, putBack } from './publish'
import { history, listRecords, oneRecord, trash } from './records'
import { lookOnly, museums, type MuseumInfo } from './registry'
import * as every from './everywhere'
import * as files from './files'
import * as values from './values'
import * as visitors from './visitors'
import * as work from './work'
import { make, open } from './made'
import { copyRoutes } from './copies'
import { outsideRoutes } from './outside'
import { agentHookRoutes } from '../agent/hooks'
import { privacyRoutes } from './privacy'
import { paceRoutes } from './pace'
import { previewRoutes } from './preview'
import { ruleRoutes } from './rules'
import { makeRoutes } from '../agent/make'
import { mineRoutes } from '../agent/mine'
import { serviceRoutes } from '../agent/services'
import { remarkRoutes } from './remarks'
import { askerRoutes } from '../agent/askers'
import { limitRoutes } from '../agent/limits'
import { linkRoutes } from './links'
import { holdRoutes } from './holds'
import { routineRoutes } from './routines'
import { talkRoutes } from './talk'
import { houseRoutes } from './house'
import { stopRoutes } from '../agent/stop'
import { everythingRoutes } from './everything'
import { storyRoutes } from './stories'
import { patchMuseum } from './settings'

/** What waits, by museum, in one question a table. */
type Counts = MuseumCard['counts'] & { takeOff: number; changedAt: string | null }
const NOTHING: Counts = { records: 0, drafts: 0, proposals: 0, points: 0, tasks: 0, stories: 0, takeOff: 0, changedAt: null }
async function waiting(q: Q): Promise<Map<string, Counts>> {
  const out = new Map<string, Counts>()
  const of = (m: string) => { const c = out.get(m) ?? { ...NOTHING }; out.set(m, c); return c }
  const add = (m: string, k: Exclude<keyof Counts, 'changedAt'>, n: number) => { of(m)[k] += n }
  const [items, changes, points, tasks, stories, off, last] = await Promise.all([
    q.query<{ m: string; n: number }>("SELECT e.site AS m, count(*) AS n FROM content_items ci JOIN exhibitions e ON e.id = ci.exhibition_id WHERE ci.collection IN ('artworks', 'exhibits', 'infographics', 'videos', 'objects') GROUP BY e.site UNION ALL SELECT v.museum, count(*) FROM sd_values v JOIN sd_museums x ON x.id = v.museum WHERE x.manifest IS NOT NULL AND v.scope = 'museum' AND position('/' in v.key) > 0 GROUP BY v.museum"),
    q.query<{ m: string; s: string; n: number }>("SELECT museum AS m, state AS s, count(*) AS n FROM sd_changes WHERE state IN ('draft', 'proposed') AND NOT " + HAS_ITS_DAY + ' GROUP BY museum, state'),
    q.query<{ m: string; n: number }>("SELECT museum AS m, count(*) AS n FROM sd_points WHERE state IN ('open', 'working', 'proposed') GROUP BY museum"),
    q.query<{ m: string; n: number }>("SELECT museum AS m, count(*) AS n FROM sd_tasks WHERE col <> 'done' GROUP BY museum"),
    q.query<{ m: string; n: number }>("SELECT museum AS m, count(*) AS n FROM sd_stories WHERE state IN ('sent', 'no') GROUP BY museum"),
    q.query<{ m: string; n: number }>("SELECT e.museum AS m, count(*) AS n FROM sd_story_ends e WHERE EXISTS (SELECT 1 FROM sd_site_checks k WHERE k.story = e.story AND k.confirmed_at IS NULL) OR EXISTS (SELECT 1 FROM sd_story_places p WHERE p.story = e.story AND p.answer = 'yes' AND p.cleared_at IS NULL) GROUP BY e.museum"),
    // drafted, gone out, its card, or in the museum’s own studio: whatever “Latest changes” names. What was only proposed, or refused, has changed nothing
    q.query<{ m: string; at: string }>(`SELECT museum AS m, max(at) AS at FROM (SELECT museum, at FROM sd_changes WHERE state IN ('draft', 'published') UNION ALL SELECT museum, at FROM sd_batches WHERE state = 'published' AND at IS NOT NULL
      UNION ALL SELECT museum, at FROM sd_log WHERE action = 'museum' AND museum IS NOT NULL UNION ALL SELECT s.site, l.at FROM (SELECT DISTINCT site FROM exhibitions) s, LATERAL (SELECT at FROM audit_log a WHERE a.site = s.site ORDER BY id DESC LIMIT 1) l) x GROUP BY museum`),
  ])
  for (const r of items) add(r.m, 'records', r.n)
  for (const r of changes) add(r.m, r.s === 'draft' ? 'drafts' : 'proposals', r.n)
  for (const r of points) add(r.m, 'points', r.n)
  for (const r of tasks) add(r.m, 'tasks', r.n)
  for (const r of stories) add(r.m, 'stories', r.n)
  for (const r of off) add(r.m, 'takeOff', r.n)
  for (const r of last) of(r.m).changedAt = r.at
  return out
}
export const cardOf = (m: MuseumInfo, access: Access, { takeOff, changedAt, ...counts }: Counts = NOTHING): MuseumCard => ({
  id: m.id, name: m.name, craft: m.craft, state: m.state, address: m.address, picture: m.picture, opened: m.opened, made: m.made, changedAt, place: m.place, access, ready: !!m.manifest, why: m.why, lookOnly: lookOnly(m),
  counts, takeOff,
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
    const p = c.url.searchParams, sort = p.get('sort') || undefined, state = p.get('state') || undefined
    if (sort && !(MUSEUM_SORTS as readonly string[]).includes(sort)) return bad(`“sort” is one of ${MUSEUM_SORTS.join(', ')}.`, 'sort')
    if (state && !Object.hasOwn(MUSEUM_STATE, state)) return bad(`“state” is one of ${Object.keys(MUSEUM_STATE).join(', ')}.`, 'state')
    const [all, counts] = await Promise.all([museums(c.db), waiting(c.db)])
    return { items: look(all.map((m) => cardOf(m, c.who.rights.in(m.id), counts.get(m.id))).filter((m) => m.access.rights.includes('read')), { sort, down: sort ? p.get('down') === '1' : true, state, craft: p.get('craft')?.trim(), q: p.get('q')?.trim() }) }
  } },
  { method: 'GET', path: '/museums/:m', for: 'read', agents: 'read', writes: null, run: one },
  { method: 'GET', path: '/museums/:m/manifest', for: 'read', agents: 'read', writes: null, run: async (c) => c.museum.manifest ?? notReady(c.museum.why ?? 'Not made yet.') },
  { method: 'GET', path: '/museums/:m/records', for: 'read', agents: 'read', now: true, writes: null, run: listRecords },
  { method: 'GET', path: '/museums/:m/records/:type/:id', for: 'read', agents: 'read', now: true, writes: null, run: oneRecord },
  { method: 'GET', path: '/museums/:m/history', for: 'read', agents: 'read', writes: null, run: history },
  { method: 'GET', path: '/museums/:m/trash', for: 'read', agents: 'read', writes: null, run: trash },
  { method: 'GET', path: '/museums/:m/changes', for: 'read', agents: 'read', writes: null, run: listChanges },
  // which right an edit needs depends on what it changes (changes.ts, rightFor)
  { method: 'POST', path: '/museums/:m/changes', for: 'read', agents: 'propose', writes: 'changes', run: edit },
  { method: 'POST', path: '/museums/:m/changes/decide', for: 'read', agents: 'draft', writes: 'changes', run: decide },
  { method: 'DELETE', path: '/museums/:m/changes/:id', for: 'read', agents: 'propose', writes: 'changes', run: withdraw },
  { method: 'POST', path: '/museums/:m/check', for: 'read', agents: 'read', now: true, writes: null, run: check },
  { method: 'POST', path: '/museums/:m/publish', for: 'publish', agents: 'never', fresh: true, writes: 'content', run: publish },
  { method: 'GET', path: '/museums/:m/batches', for: 'read', agents: 'read', writes: null, run: batches },
  { method: 'POST', path: '/museums/:m/build/back', for: 'publish', agents: 'never', fresh: true, writes: 'content', run: backToBuild },
  { method: 'POST', path: '/museums/:m/batches/:n/back', for: 'publish', agents: 'never', fresh: true, writes: 'content', run: putBack },
  { method: 'DELETE', path: '/museums/:m/batches/:n', for: 'publish', agents: 'never', writes: 'batches', run: cancel },
  { method: 'POST', path: '/museums', for: { everywhere: 'types' }, agents: 'never', fresh: true, writes: 'museum', run: async (c) => { c.museum = await make(c); c.access = c.who.rights.in(c.museum.id); return one(c) } },
  { method: 'PATCH', path: '/museums/:m', for: 'settings', agents: 'never', fresh: true, writes: 'museum', run: async (c) => { c.museum = await patchMuseum(c); return one(c) } },

  { method: 'GET', path: '/museums/:m/values', for: 'read', agents: 'read', writes: null, run: values.list },
  { method: 'GET', path: '/museums/:m/values/:scope/:key', for: 'read', agents: 'read', writes: null, run: values.one },
  { method: 'PUT', path: '/museums/:m/values/:scope/:key', for: 'settings', agents: 'never', writes: 'values', run: values.put },
  { method: 'GET', path: '/museums/:m/readings', for: 'read', agents: 'read', writes: null, run: values.readings },
  { method: 'PUT', path: '/museums/:m/readings/:type/:id/:lang', for: 'words', agents: 'never', writes: 'values', run: values.mark },
  { method: 'DELETE', path: '/museums/:m/readings/:type/:id/:lang', for: 'words', agents: 'never', writes: 'values', run: values.unmark },

  { method: 'GET', path: '/museums/:m/files', for: 'read', agents: 'read', writes: null, run: files.list },
  { method: 'GET', path: '/museums/:m/files/options', for: 'read', agents: 'read', writes: null, run: files.options },
  { method: 'GET', path: '/museums/:m/files/:id', for: 'read', agents: 'read', writes: null, run: files.get },
  // a place in the store and no row: nothing of a museum changes until /done
  { method: 'POST', path: '/museums/:m/files', for: 'works', agents: 'draft', writes: null, files: true, run: files.start },
  { method: 'POST', path: '/museums/:m/files/done', for: 'works', agents: 'draft', writes: 'files', run: files.done },
  { method: 'PATCH', path: '/museums/:m/files/:id', for: 'works', agents: 'draft', writes: 'values', run: files.note },
  { method: 'DELETE', path: '/museums/:m/files/:id', for: 'works', agents: 'draft', writes: 'files', run: files.remove },
  { method: 'GET', path: '/museums/:m/files/bytes/:folder/:name', for: 'read', agents: 'read', writes: null, run: files.bytes },
  { method: 'PUT', path: '/museums/:m/files/bytes/:folder/:name', for: 'works', agents: 'draft', writes: null, files: true, run: files.putBytes },

  { method: 'GET', path: '/museums/:m/figures', for: 'figures', agents: 'read', writes: null, run: visitors.figures },
  { method: 'GET', path: '/museums/:m/comments', for: 'figures', agents: 'read', writes: null, run: visitors.comments },
  { method: 'PATCH', path: '/museums/:m/comments/:id', for: 'publish', agents: 'never', writes: 'visitors', run: visitors.patchComment },
  { method: 'DELETE', path: '/museums/:m/comments/:id', for: 'publish', agents: 'never', writes: 'visitors', run: visitors.deleteComment },
  { method: 'GET', path: '/museums/:m/prints', for: 'figures', agents: 'read', writes: null, run: visitors.prints },
  { method: 'GET', path: '/museums/:m/prints/:id/image', for: 'figures', agents: 'read', writes: null, run: visitors.printImage },
  { method: 'PATCH', path: '/museums/:m/prints/:id', for: 'publish', agents: 'never', writes: 'visitors', run: visitors.patchPrint },
  { method: 'DELETE', path: '/museums/:m/prints/:id', for: 'publish', agents: 'never', writes: 'visitors', run: visitors.deletePrint },
  // names, addresses and orders of visitors: for people only
  { method: 'GET', path: '/museums/:m/enquiries', for: 'shop', agents: 'never', writes: null, run: visitors.enquiries },
  { method: 'PATCH', path: '/museums/:m/enquiries/:id', for: 'shop', agents: 'never', writes: 'visitors', run: visitors.patchEnquiry },
  { method: 'DELETE', path: '/museums/:m/enquiries/:id', for: 'shop', agents: 'never', writes: 'visitors', run: visitors.deleteEnquiry },

  { method: 'GET', path: '/museums/:m/points', for: 'read', agents: 'read', writes: null, run: work.points },
  { method: 'GET', path: '/museums/:m/points/:id', for: 'read', agents: 'read', writes: null, run: work.point },
  { method: 'POST', path: '/museums/:m/points', for: 'read', agents: 'propose', writes: 'points', run: work.addPoint },
  { method: 'PATCH', path: '/museums/:m/points/:id', for: 'read', agents: 'propose', writes: 'points', run: work.patchPoint },
  { method: 'GET', path: '/museums/:m/walks', for: 'read', agents: 'read', writes: null, run: work.walks },
  { method: 'POST', path: '/museums/:m/walks', for: 'read', agents: 'never', writes: 'walks', run: work.walk },
  { method: 'GET', path: '/museums/:m/tasks', for: 'read', agents: 'read', writes: null, run: work.tasks },
  { method: 'POST', path: '/museums/:m/tasks', for: 'read', agents: 'propose', writes: 'tasks', run: work.addTask },
  { method: 'PATCH', path: '/museums/:m/tasks/:id', for: 'read', agents: 'propose', writes: 'tasks', run: work.patchTask },
  { method: 'DELETE', path: '/museums/:m/tasks/:id', for: 'read', agents: 'draft', writes: 'tasks', run: work.deleteTask },
  { method: 'GET', path: '/museums/:m/jobs', for: 'read', agents: 'read', writes: null, run: work.jobs },
  { method: 'POST', path: '/museums/:m/jobs', for: 'read', agents: 'never', writes: 'jobs', run: work.addJob },
  { method: 'PATCH', path: '/museums/:m/jobs/:id', for: 'read', agents: 'propose', writes: 'jobs', run: work.patchJob },

  ...everythingRoutes, ...binRoutes, ...paceRoutes, ...previewRoutes, ...storyRoutes, ...ruleRoutes, ...copyRoutes, ...privacyRoutes, ...outsideRoutes, ...agentHookRoutes, ...serviceRoutes, ...mineRoutes, ...makeRoutes, ...stopRoutes, ...houseRoutes, ...talkRoutes, ...routineRoutes, ...remarkRoutes, ...holdRoutes, ...limitRoutes, ...askerRoutes, ...linkRoutes,
  { method: 'GET', path: '/v1/museums/:id', for: 'open', agents: 'read', writes: null, run: open },
  { method: 'GET', path: '/log', for: 'signed-in', agents: 'read', writes: null, run: every.logs },
  { method: 'GET', path: '/search', for: 'signed-in', agents: 'read', writes: null, run: every.search },
  // the scheduler's address: it has a word of its own, not a person
  { method: 'GET', path: '/cron', for: 'open', agents: 'never', writes: 'content', run: async (c) => {
    const a = Buffer.from(c.req.headers.get('authorization') ?? ''), b = Buffer.from(`Bearer ${config.cronSecret}`)
    if (!config.cronSecret || a.length !== b.length || !timingSafeEqual(a, b)) throw new HttpError(401, 'sign_in', 'This address is for the scheduler.')
    return doWhatIsDue(c.db)
  } },
]
