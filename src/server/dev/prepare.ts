/**
 * The shared tables in a local database, made with the museums' own migrations (copied byte for byte into
 * tests/fixtures/shared). Only for work on this computer and for tests: in the shared database the museums make them.
 */
import 'server-only'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import type { Db } from '../db/types'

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

export async function prepareLocal(db: Db): Promise<void> {
  if (db.kind !== 'local') throw new Error('Only a local database is filled with samples.')
  await makeSharedTables(db)
  await sampleRows(db)
}
