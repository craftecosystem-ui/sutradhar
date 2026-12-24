/**
 * Sutradhar's own tables. Names begin with `sd_`, and what has run is in `sd_migrations`; the museums' `_museum_migrations`
 * is never read or written. A step that has run may not change: add a new one.
 *
 * No table of ours has a foreign key to a table of the museums: that would put triggers on their table and change what
 * their own deletes do.
 */
import 'server-only'
import { createHash } from 'node:crypto'
import { MIGRATIONS } from './migrations'
import type { Db } from './types'

const LOCK = 72_2701
const sha = (sql: string) => createHash('sha256').update(sql).digest('hex')

/** What may stand in a step: only our own tables. The museums share this database, so a slip is refused before it runs. */
export function strayStatement(sql: string): string | null {
  const plain = sql.replace(/--.*$/gm, '')
  for (const s of plain.split(';').map((x) => x.trim()).filter(Boolean)) {
    if (/^(create table( if not exists)?|alter table( if exists)?|insert into|update|delete from|drop table( if exists)?) sd_/i.test(s) && !/\breferences\s+(?!sd_)/i.test(s)) continue
    if (/^create (unique )?index( if not exists)? sd_\w+ on sd_/i.test(s)) continue
    return s.slice(0, 120)
  }
  return null
}

export async function migrate(db: Db, steps = MIGRATIONS): Promise<string[]> {
  const ran: string[] = []
  for (const m of steps) {
    const stray = strayStatement(m.sql)
    if (stray) throw new Error(`[db] ${m.name} touches more than Sutradhar's own tables: ${stray}`)
    const did = await db.tx(async (q) => {
      await q.query('select pg_advisory_xact_lock($1)', [LOCK])
      await q.exec('create table if not exists sd_migrations (name text primary key, sha256 text not null, at timestamptz not null default now()); alter table sd_migrations enable row level security')
      const row = await q.one<{ sha256: string }>('select sha256 from sd_migrations where name = $1', [m.name])
      if (row) {
        if (row.sha256 !== sha(m.sql)) throw new Error(`[db] ${m.name} was changed after it ran. Put it back and add a new step.`)
        return false
      }
      await q.exec(m.sql)
      await q.run('insert into sd_migrations (name, sha256) values ($1, $2)', [m.name, sha(m.sql)])
      return true
    })
    if (did) ran.push(m.name)
  }
  return ran
}
