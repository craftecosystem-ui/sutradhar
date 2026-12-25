/**
 * Before going back to a version from before 012_helpers: that version does not know what a connection is kept to, and would let
 * a narrowed one do all its person may. So the narrowed connections and the helpers are ended first. Without a word it only counts;
 * with `end` it counts, ends them, and counts again. It prints no name and no address. Connections without limits go on.
 */
import { pathToFileURL } from 'node:url'
import { isNarrow, limitsOf } from '../../src/server/auth/limits'
import type { Db, Q } from '../../src/server/db/types'
import { openServer } from '../../src/server/db/server'

interface Found { connections: string[]; asks: string[]; helpers: { id: string; museum: string; name: string }[]; helperTokens: string[] }
const lock = (on: boolean) => (on ? ' FOR UPDATE' : '')
async function find(q: Q, hold: boolean): Promise<Found> {
  const narrow = (rows: { id: string; limits: unknown }[]) => rows.filter((r) => isNarrow(limitsOf(r.limits))).map((r) => r.id)
  // helpers and questions first, as the running site takes them, so that neither waits for the other
  const helpers = await q.query<Found['helpers'][number]>(`SELECT id, museum, name FROM sd_helpers WHERE ended_at IS NULL ORDER BY id${lock(hold)}`)
  // a question that was answered with limits still becomes a connection, and by an older version a wide one
  const asks = narrow(await q.query(`SELECT id, limits FROM sd_asks WHERE limits IS NOT NULL ORDER BY id${lock(hold)}`))
  const tokens = await q.query<{ id: string; app: string | null; limits: unknown }>(`SELECT id, app, limits FROM sd_tokens WHERE revoked_at IS NULL AND (limits IS NOT NULL OR app LIKE 'helper:%') ORDER BY id${lock(hold)}`)
  const ofHelper = (t: { app: string | null }) => !!t.app?.startsWith('helper:')
  return { helpers, asks, connections: narrow(tokens.filter((t) => !ofHelper(t))), helperTokens: tokens.filter(ofHelper).map((t) => t.id) }
}
const says = (f: Found) => `${f.connections.length} narrowed connections, ${f.asks.length} narrowed answers that are not yet a connection or have just become one, ${f.helpers.length} helpers with ${f.helperTokens.length} tokens`

export async function endNarrow(db: Db, end: boolean): Promise<string[]> {
  const n = await db.one<{ n: number }>("SELECT count(*)::int AS n FROM information_schema.columns WHERE table_schema = current_schema() AND ((table_name = 'sd_tokens' AND column_name = 'limits') OR (table_name = 'sd_asks' AND column_name = 'limits') OR (table_name = 'sd_helpers' AND column_name = 'id'))")
  if (n?.n !== 3) return ['012_helpers has not run here: there is nothing to end.']
  if (!end) return [`There are: ${says(await db.tx(async (q) => { await q.exec('SET TRANSACTION READ ONLY'); return find(q, false) }))}.`, 'Nothing was changed. To end them: the same command with the word "end".']
  const f = await db.tx(async (q) => {
    const x = await find(q, true), at = new Date().toISOString()
    for (const h of x.helpers) {
      await q.run("UPDATE sd_helpers SET ended_at = $2, ended_by = 'deployment', secret = NULL WHERE id = $1", [h.id, at])
      await q.run("INSERT INTO sd_log (at, museum, by_id, by_email, agent, action, kind, item, line) VALUES ($1, $2, NULL, NULL, NULL, 'disconnect', 'helper', $3, $4)", [at, h.museum, h.id, `Ended the helper ${h.name}: Sutradhar went back to an older version`.slice(0, 500)])
    }
    for (const id of x.asks) await q.run('DELETE FROM sd_asks WHERE id = $1', [id])
    for (const id of [...x.connections, ...x.helperTokens]) await q.run('UPDATE sd_tokens SET revoked_at = $2 WHERE id = $1', [id, at])
    return x
  })
  const left = await db.tx((q) => find(q, false)), none = !left.connections.length && !left.asks.length && !left.helpers.length && !left.helperTokens.length
  return [`Ended: ${says(f)}.`, none ? 'None is left.' : `Meanwhile new ones came: ${says(left)}. Run it again.`, 'While the newer version runs, people can make new ones. Go back at once, then run this once more.']
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const word = process.argv[2], url = process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL
  if (word !== undefined && word !== 'end') { console.error('Say nothing to count, or "end" to end them.'); process.exit(1) }
  if (!url) { console.error('DIRECT_DATABASE_URL or DATABASE_URL must be set.'); process.exit(1) }
  const db = openServer({ url, ssl: process.env.DATABASE_SSL, caCert: process.env.DATABASE_CA_CERT, max: 1 })
  // an error of the database may quote a row or an address
  try { for (const l of await endNarrow(db, word === 'end')) console.log(l) } catch (e) { console.error(`It did not work, and nothing was ended (${(e as { code?: string }).code ?? 'no code'}).`); process.exitCode = 1 } finally { await db.close() }
}
