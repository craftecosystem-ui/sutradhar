/** "I take over": a person works on a record alone. Agents are told, and whatever they send for it stays beside as a proposal, also from one that may write drafts. */
import 'server-only'
import type { ContentType } from '@/shared/manifest'
import type { Hold } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { namesOf } from '../auth/access'
import { nowIso, type Q } from '../db'
import { bad, clash, notAllowed, notFound } from '../errors'
import { apply, openChanges } from './drafts'
import { actorOf, log } from './log'
import { titleOf } from './paths'
import { placeIn } from './records'
import { readOne, typeIn } from './stores'
import { working } from './work'

interface Row { type: string; item: string; exhibition: string; title: string; by_id: string; by_email: string; at: string }
const toHold = (r: Row): Hold => ({ record: { type: r.type, id: r.item, exhibition: r.exhibition || null }, title: r.title, by: r.by_email, byName: null, at: r.at })
const named = async (q: Q, rows: Row[]): Promise<Hold[]> => { const name = await namesOf(q, rows.map((r) => r.by_email)); return rows.map((r) => ({ ...toHold(r), byName: name(r.by_email) })) }
const KEY = 'museum = $1 AND type = $2 AND item = $3 AND exhibition = $4'

export const holdsOf = async (q: Q, museum: string): Promise<Hold[]> => named(q, await q.query<Row>('SELECT * FROM sd_holds WHERE museum = $1 ORDER BY at DESC, type, item', [museum]))
/** An agent is told a name and never an address. */
export async function holdOf(q: Q, museum: string, type: string, ex: string | null, id: string, agent: boolean): Promise<Hold | null> {
  const r = await q.one<Row>(`SELECT * FROM sd_holds WHERE ${KEY}`, [museum, type, id, ex ?? ''])
  if (!r) return null
  const [h] = await named(q, [r])
  return agent ? { ...h, by: h.byName ?? 'Somebody who works here' } : h
}

async function which(c: Call): Promise<{ t: ContentType; id: string; ex: string | null; key: string[] }> {
  const t = typeIn(c.museum, c.params.type), id = t.many ? c.params.id : t.id, ex = await placeIn(c.db, c.museum, t, c.url.searchParams.get('exhibition'))
  return { t, id, ex, key: [c.museum.id, t.id, id, ex ?? ''] }
}
async function put(c: Call): Promise<Hold> {
  working(c)
  const { t, id, ex, key } = await which(c), a = actorOf(c.who, c.museum.id)
  return c.db.tx(async (q) => {
    const s = await readOne(q, c.museum, t, ex, id), now = apply(t, id, s.item, (await openChanges(q, c.museum.id, { type: t.id, exhibition: ex, id })).filter((x) => x.state === 'draft'))
    if (!now) return notFound('There is no such record.')
    const title = titleOf(t, now, id).slice(0, 300)
    const made = await q.run('INSERT INTO sd_holds (museum, type, item, exhibition, title, by_id, by_email, at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (museum, type, item, exhibition) DO NOTHING', [...key, title, a.id, a.email, nowIso()])
    const r = (await q.one<Row>(`SELECT * FROM sd_holds WHERE ${KEY}`, key)) ?? clash('This was let go just now. Please try again.')
    if (r.by_id !== a.id) return clash(`${r.by_email} has taken over “${r.title}”.`)
    if (made) await log(q, c.museum.id, a, 'take-over', `Took over “${title}”: agents only propose there`, { kind: t.id, id })
    return (await named(q, [r]))[0]
  })
}
async function drop(c: Call): Promise<{ ok: true }> {
  working(c)
  // also when the record or its kind is gone meanwhile
  const ex = c.url.searchParams.get('exhibition'), a = actorOf(c.who, c.museum.id)
  await c.db.tx(async (q) => {
    const all = await q.query<Row>('SELECT * FROM sd_holds WHERE museum = $1 AND type = $2 AND item = $3 FOR UPDATE', [c.museum.id, c.params.type, c.params.id]), r = ex ? all.find((x) => x.exhibition === ex) : all.length > 1 ? bad('Say in which exhibition.', 'exhibition') : all[0]
    if (!r) return notFound('Nobody has taken this over.')
    if (r.by_id !== a.id && !c.access.rights.includes('publish')) return notAllowed(`${r.by_email} has taken this over. They, or somebody who may publish, let it go.`)
    await q.run(`DELETE FROM sd_holds WHERE ${KEY}`, [c.museum.id, r.type, r.item, r.exhibition])
    await log(q, c.museum.id, a, 'let-go', `Let go of “${r.title}”${r.by_id === a.id ? '' : `, which ${r.by_email} had taken over`}`, { kind: r.type, id: r.item })
  })
  return { ok: true }
}
export const holdRoutes: Route[] = [
  { method: 'GET', path: '/museums/:m/holds', for: 'read', agents: 'never', writes: null, run: async (c) => ({ items: await holdsOf(c.db, c.museum.id) }) },
  { method: 'PUT', path: '/museums/:m/holds/:type/:id', for: 'read', agents: 'never', writes: 'holds', run: put },
  { method: 'DELETE', path: '/museums/:m/holds/:type/:id', for: 'read', agents: 'never', writes: 'holds', run: drop },
]
