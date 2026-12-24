/** Two calls of the scheduler at once: one of them does the work. A lease and not a lock, as the work waits for others and a pooler shares connections. */
import 'server-only'
import { json, nowIso, type Db } from '../db'

const LEASE_MS = 600_000
/** null: somebody else is at it. One that was cut off holds the others up for ten minutes at most. */
export async function alone<T>(db: Db, what: string, f: () => Promise<T>): Promise<T | null> {
  const until = Date.now() + LEASE_MS, mine = json({ until, by: Math.random() })
  const got = await db.one("INSERT INTO sd_values (museum, scope, key, json, updated_at) VALUES ('*', 'clock', $1, $2, $3) ON CONFLICT (museum, scope, key) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at WHERE (sd_values.json->>'until')::numeric < $4 RETURNING key", [what, mine, nowIso(), Date.now()])
  if (!got) return null
  try { return await f() } finally { await db.run("UPDATE sd_values SET json = '{\"until\": 0}' WHERE museum = '*' AND scope = 'clock' AND key = $1 AND json = $2::jsonb", [what, mine]) }
}
