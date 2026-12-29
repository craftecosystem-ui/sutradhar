/** Across museums: what was done, and search. Only in museums the person may read. */
import 'server-only'
import type { Hit, LogEntry, Page } from '@/shared/types'
import type { Call } from '../api/call'
import type { Param } from '../db'
import { bad } from '../errors'
import { apart, beside } from './alike'
import { isDown, orderOf, wordsIn } from './order'
import { getAt, roomOf, titleOf } from './paths'
import { museums } from './registry'
import { readAll } from './stores'

const mine = async (c: Call, asked?: string | null) => {
  const all = (await museums(c.db)).filter((m) => c.who.rights.in(m.id).rights.includes('read'))
  return asked ? all.filter((m) => m.id === asked) : all
}

/** GET /log?museum&action&by&kind&id&cursor&limit. Ours and the studios' own, newest first. */
export async function logs(c: Call): Promise<Page<LogEntry>> {
  const p = c.url.searchParams, list = await mine(c, p.get('museum')), limit = Math.min(200, Math.max(1, Number(p.get('limit')) || 50)), every = !p.get('museum') && c.who.rights.everywhere.includes('read')
  if (!list.length) return { items: [], next: null, total: 0 }
  const params: Param[] = list.map((m) => m.id), IN = `(${params.map((_, i) => `$${i + 1}`).join(', ')})`
  let ours = `${every ? '(museum IS NULL OR ' : '('}museum IN ${IN})`, theirs = `site IN ${IN} AND detail->>'via' IS DISTINCT FROM 'sutradhar'`
  const and = (a: string, b: string, v: Param) => { params.push(v); ours += ` AND ${a} $${params.length}`; theirs += ` AND ${b} $${params.length}` }
  // who has access, and who asked for it, is for those who decide it: never for an agent
  if (c.who.agent || !(c.who.rights.everywhere.includes('people') || list.some((m) => c.who.rights.in(m.id).rights.includes('people')))) ours += " AND action NOT IN ('access', 'role', 'password')"
  if (p.get('by')) and('by_email =', 'actor_email =', p.get('by'))
  if (p.get('kind')) and('kind =', 'target_kind =', p.get('kind'))
  if (p.get('id')) and('item =', 'target_id =', p.get('id'))
  if (p.get('agent') === '1') { ours += ' AND agent IS NOT NULL'; theirs += ' AND false' }
  for (const w of wordsIn(p, 'LINE', (v) => { params.push(v); return `$${params.length}` })) { ours += ' AND ' + w.replace('LINE', 'line'); theirs += ' AND ' + w.replace('LINE', 'summary') }
  // by time alone: two tables stand beside each other here, and only their indexes on time keep a long history quick
  const up = !!orderOf(p, { made: 'at' }, 'id') && !isDown(p), way = up ? 'ASC' : 'DESC', past = up ? '>' : '<'
  if (p.get('cursor')) {
    const [at, src, id] = p.get('cursor')!.split('~')
    if (Number.isNaN(Date.parse(at)) || !Number(id)) return bad('That page cannot be found.', 'cursor')
    params.push(at, src, Number(id))
    const n = params.length
    ours += ` AND (at, 'here', id) ${past} ($${n - 2}::timestamptz, $${n - 1}::text, $${n}::bigint)`; theirs += ` AND (at, 'studio', id) ${past} ($${n - 2}::timestamptz, $${n - 1}::text, $${n}::bigint)`
  }
  const rows = await c.db.query<{ src: 'here' | 'studio'; id: number; at: string; museum: string | null; by: string | null; agent: string | null; action: string; kind: string; item: string; line: string }>(
    `SELECT * FROM (
       (SELECT 'here' AS src, id, at, museum, by_email AS by, agent, action, kind, item, line FROM sd_log WHERE ${ours} ORDER BY at ${way}, id ${way} LIMIT ${limit + 1})
       UNION ALL (SELECT 'studio', id, at, site, actor_email, NULL, action, target_kind, target_id, summary FROM audit_log WHERE ${theirs} ORDER BY at ${way}, id ${way} LIMIT ${limit + 1})
     ) x ORDER BY at ${way}, src ${way}, id ${way} LIMIT ${limit + 1}`, params)
  const page = rows.slice(0, limit), last = page.at(-1)
  return { items: page.map((r) => ({ id: `${r.src}-${r.id}`, at: r.at, museum: r.museum, by: r.by, agent: r.agent, action: r.action, record: r.kind ? { kind: r.kind, id: r.item } : null, line: r.line, from: r.src })), next: rows.length > limit && last ? `${last.at}~${last.src}~${last.id}` : null }
}

const MOST = 40
export async function search(c: Call): Promise<{ items: Hit[] }> {
  const q = (c.url.searchParams.get('q') ?? '').trim().toLowerCase().slice(0, 100), out: (Hit & { rank: number })[] = []
  if (q.length < 2) return { items: [] }
  const words = q.split(/\s+/), list = await mine(c, c.url.searchParams.get('museum'))
  // a title that begins with it, then a title that has it, then anything else
  const has = (t: string) => words.every((w) => t.toLowerCase().includes(w))
  const add = (h: Hit, more = '') => { const t = h.title.toLowerCase(), all = `${t} ${h.id.toLowerCase()} ${more.toLowerCase()}`; if (words.every((w) => all.includes(w))) out.push({ ...h, rank: t.startsWith(q) ? 0 : words.every((w) => t.includes(w)) ? 1 : 2 }) }
  for (const m of list) {
    add({ kind: 'museum', museum: m.id, type: null, id: m.id, title: m.name, line: m.craft }, m.craft)
    const man = m.manifest
    if (man) {
      for (const r of apart(man.rooms.map((r) => ({ ...r, title: r.name, line: m.name })), [(r) => man.levels.find((l) => l.id === r.level)?.name, (r) => { const n = beside(r, man.rooms); return n && `beside ${n}` }])) add({ kind: 'room', museum: m.id, type: null, id: r.id, title: r.name, line: r.line })
      for (const s of man.settings) add({ kind: 'setting', museum: m.id, type: s.type, id: s.id, title: s.label, line: `${m.name}, ${s.heading}` }, s.help ?? '')
      const ex = (await c.db.query<{ id: string; title: string }>('SELECT id, title FROM exhibitions WHERE site = $1 ORDER BY is_default DESC, sort', [m.id]))
      for (const t of man.types.filter((x) => x.many)) for (const e of t.of === 'exhibition' ? ex : [null]) for (const s of await readAll(c.db, m, t, e?.id ?? null)) {
        const room = roomOf(man, t, s.item).room, title = titleOf(t, s.item, s.id), field = has(title) ? undefined : t.fields.find((f) => !f.path.includes('[]') && !f.path.includes('*') && has(String(getAt(s.item, f.path) ?? '')))?.path
        add({ kind: 'record', museum: m.id, type: t.id, id: s.id, title, ...(field ? { field } : {}), line: [t.name, room && man.rooms.find((r) => r.id === room)?.name, m.name].filter(Boolean).join(', ') }, JSON.stringify(s.item))
      }
    }
    const like = `%${words[0].replace(/[\\%_]/g, '\\$&')}%`
    for (const f of await c.db.query<{ id: string; filename: string; folder: string }>("SELECT id, filename, folder FROM media WHERE site = $1 AND lower(filename) LIKE $2 ESCAPE '\\' ORDER BY created_at DESC LIMIT 50", [m.id, like])) add({ kind: 'file', museum: m.id, type: null, id: f.id, title: f.filename, line: `${m.name}, ${f.folder}` })
    for (const t of await c.db.query<{ id: string; title: string }>("SELECT id, title FROM sd_tasks WHERE museum = $1 AND lower(title) LIKE $2 ESCAPE '\\' LIMIT 50", [m.id, like])) add({ kind: 'task', museum: m.id, type: null, id: t.id, title: t.title, line: m.name })
    for (const t of await c.db.query<{ id: string; words: string; room: string }>("SELECT id, words, room FROM sd_points WHERE museum = $1 AND lower(words) LIKE $2 ESCAPE '\\' LIMIT 50", [m.id, like])) add({ kind: 'point', museum: m.id, type: null, id: t.id, title: t.words.slice(0, 120), line: `${m.name}, ${man?.rooms.find((r) => r.id === t.room)?.name ?? t.room}` })
  }
  const records = out.filter((h) => h.kind === 'record')
  apart(records, []).forEach((h, i) => { records[i].line = h.line })
  return { items: out.sort((a, b) => a.rank - b.rank || a.title.localeCompare(b.title)).slice(0, MOST).map(({ rank: _rank, ...h }) => h) }
}
