/**
 * The shared tables in a local database, made with the museums' own migrations (copied byte for byte into
 * tests/fixtures/shared). Only for work on this computer and for tests: in the shared database the museums make them.
 */
import 'server-only'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import type { Manifest } from '@/shared/manifest'
import { config } from '../config'
import { nowIso, type Db, type Param } from '../db/types'

const DIR = () => path.join(/* turbopackIgnore: true */ process.cwd(), 'tests/fixtures/shared')

export async function makeSharedTables(db: Db): Promise<void> {
  await db.exec('create table if not exists _museum_migrations (name text primary key, applied_at timestamptz not null default now()); alter table _museum_migrations add column if not exists sha256 text; alter table _museum_migrations enable row level security')
  for (const name of fs.readdirSync(DIR()).filter((f) => f.endsWith('.sql')).sort()) {
    if (await db.one('select 1 from _museum_migrations where name = $1', [name])) continue
    const sql = fs.readFileSync(path.join(DIR(), name), 'utf8')
    await db.tx(async (q) => {
      await q.exec(sql)
      await q.run('insert into _museum_migrations (name, sha256) values ($1, $2)', [name, createHash('sha256').update(sql.replace(/\r\n/g, '\n')).digest('hex')])
    })
  }
}

/** A few rows for each museum, so that a new local database has something to show. Plainly named as samples. */
export async function sampleRows(db: Db): Promise<void> {
  const at = '2026-12-01T09:00:00.000Z', ex = (id: string, title: string, site: string) => db.run(
    `insert into exhibitions (id, slug, title, subtitle, status, is_default, theme, exhibition_text, welcome, sort, created_at, updated_at, site)
     values ($1, $1, $2, '', 'published', 1, '{}', $3, '{"title":"Welcome","body":""}', 0, $4, $4, $5) on conflict (id) do nothing`, [id, title, JSON.stringify({ kicker: '', title, subtitle: '', intro: '' }), at, site])
  await ex('clay-traditions', 'Clay Traditions', 'clay')
  await ex('stone-mountain', 'The Carved Mountain', 'stone')
  const put = (e: string, c: string, id: string, item: object, sort: number) => db.run(
    'insert into content_items (exhibition_id, collection, id, json, sort, updated_at, updated_by) values ($1, $2, $3, $4, $5, $6, null) on conflict do nothing', [e, c, id, JSON.stringify({ id, ...item }), sort, at])
  for (const [e, name] of [['hand-block-printing', 'cloth'], ['clay-traditions', 'pot']] as const)
    for (let i = 1; i <= 3; i++) await put(e, 'artworks', `sample-${i}`, { title: `Sample ${name} ${i}`, description: 'A sample for work on this computer.' }, i)
  for (const [i, slot] of ['marble-n1', 'marble-n2', 'marble-n3'].entries())
    await put('stone-mountain', 'objects', `sample-${i + 1}`, { kind: 'stone-piece', title: `Sample sculpture ${i + 1}`, place: '', date: '', material: 'Marble', text: 'A sample for work on this computer.', slot, model: '/pieces/sample', height: 1.5, credit: 'Sample', license: 'CC0', confirmed: true, visible: true }, i)
}

type Rec = { id: string } & Record<string, unknown>
const asBuilt = <T>(id: string, file: string): T | null => { const f = path.join(/* turbopackIgnore: true */ process.cwd(), 'museums', id, file); return fs.existsSync(f) ? (JSON.parse(fs.readFileSync(f, 'utf8')) as T) : null }
/**
 * What the museums' own builds bring (museums/<id>/content.json, made by scripts/museums), each record in the table its
 * manifest names. Not the museums' database: what curators changed there is not in it. A museum without the file stays empty.
 */
export async function realRows(db: Db): Promise<void> {
  const at = nowIso()
  for (const site of fs.readdirSync(path.join(/* turbopackIgnore: true */ process.cwd(), 'museums')).sort()) {
    const m = asBuilt<Manifest>(site, 'manifest.json'), c = asBuilt<Record<string, Rec[]>>(site, 'content.json')
    if (!m || !c) continue
    const only = (type: string) => { const { id: _id, ...rest } = c[type]?.[0] ?? { id: '' }; return rest as Record<string, unknown> }
    await db.tx(async (q) => {
      const put = async (table: string, row: Record<string, Param>) => { const k = Object.keys(row); await q.run(`insert into ${table} (${k.join(', ')}) values (${k.map((_, i) => `$${i + 1}`).join(', ')}) on conflict do nothing`, Object.values(row)) }
      const cell = (v: unknown): Param => (typeof v === 'boolean' ? Number(v) : typeof v === 'object' && v !== null ? JSON.stringify(v) : (v as Param) ?? '')
      const home = m.exhibitions[0].id
      for (const e of c.exhibitions ?? []) {
        // the migrations have made some of them, without their words
        await q.run('delete from exhibitions where id = $1', [e.id])
        const t = m.types.find((x) => x.store.table === 'exhibitions' && x.store.column === '*'), columns = (t?.store as { columns?: Record<string, string> } | undefined)?.columns ?? {}
        const row: Record<string, Param> = { id: e.id, site, created_at: at, updated_at: at, exhibition_text: JSON.stringify({ kicker: '', title: e.title, subtitle: e.subtitle ?? '', intro: '' }), welcome: '{"title":"Welcome","body":""}' }
        for (const [field, col] of Object.entries(columns)) row[col] = cell(e[field])
        if (e.id === home) for (const s of m.types) if (s.store.table === 'exhibitions' && s.store.column !== '*' && c[s.id]?.length) row[s.store.column] = JSON.stringify(s.store.wrap ? only(s.id)[s.store.wrap] : only(s.id))
        await put('exhibitions', row)
      }
      for (const t of m.types) for (const [sort, r] of (c[t.id] ?? []).entries()) {
        const s = t.store
        if (s.table === 'content_items') await put('content_items', { exhibition_id: home, collection: s.collection, id: s.id ?? r.id, json: JSON.stringify(s.kind ? { kind: s.kind, ...r } : r), sort, updated_at: at })
        // one name for one maker in all museums: a stand-in that two builds bring belongs to the first
        if (s.table === 'artisans') await put('artisans', { id: r.id, site, created_at: at, updated_at: at, ...Object.fromEntries(Object.entries(s.columns).map(([f, col]) => [col, cell(r[f])])) })
      }
    })
  }
}

/** Two people who do not exist, in hand block: one with two comments and an enquiry, one with a comment that must stay. Once only: who was erased does not come back. */
async function inventedVisitors(db: Db): Promise<void> {
  const at = '2026-12-01T09:00:00.000Z', site = 'hand-block'
  if (await db.one("select 1 from users where id = 'invented-1'")) return
  await db.tx(async (q) => {
    const works = await q.query<{ id: string }>("select c.id from content_items c join exhibitions e on e.id = c.exhibition_id where e.site = $1 and c.collection = 'artworks' order by c.sort, c.id limit 2", [site])
    for (const [n, email, name] of [[1, 'visitor@example.org', 'An invented visitor'], [2, 'second.visitor@example.org', 'A second invented visitor']] as const) await q.run("insert into users (id, email, display_name, password_hash, created_at) values ($1, $2, $3, '', $4)", [`invented-${n}`, email, name, at])
    for (const [n, who, work, body] of [[1, 1, 0, 'My grandmother had a cloth like this one.'], [2, 1, 1, 'Which block was cut first?'], [3, 2, 0, 'The blue is wonderful.']] as const) await q.run("insert into comments (id, user_id, item_kind, item_id, body, created_at, site) values ($1, $2, 'artwork', $3, $4, $5, $6)", [`invented-${n}`, `invented-${who}`, works[work]?.id ?? '', body, at, site])
    await q.run("insert into market_enquiries (id, site, ref, purpose, name, email, message, created_at, updated_at) values ('invented-1', $1, 'INVENTED', 'ask', 'An invented visitor', 'visitor@example.org', 'Do you teach printing?', $2, $2)", [site, at])
  })
}

/** SUTRADHAR_LOCAL_CONTENT=real, for a new local database: the museums as they are built, in place of the samples. */
export async function prepareLocal(db: Db): Promise<void> {
  if (db.kind !== 'local') throw new Error('Only a local database is filled here.')
  await makeSharedTables(db)
  if (config.localContent !== 'real') await sampleRows(db)
  else if (!(await db.one('select 1 from content_items limit 1'))) await realRows(db)
  if (config.localVisitor) await inventedVisitors(db)
}
