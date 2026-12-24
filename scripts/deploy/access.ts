/** Counts the museums' shared access list, which gives roles here from the first minute. Reads only, and prints no address. */
import { pathToFileURL } from 'node:url'
import type { Db } from '../../src/server/db/types'
import { openServer } from '../../src/server/db/server'

const AS: Record<string, string> = { curator: 'Curator here, in every museum', admin: 'Editor here, in every museum: may publish', master: 'no role by this row: owners come from MASTER_ADMIN_EMAILS' }
export async function tally(db: Db, owners: string[]): Promise<string[]> {
  const rows = await db.tx(async (q) => { await q.exec('SET TRANSACTION READ ONLY'); return q.query<{ pattern: string; role: string }>('SELECT lower(pattern) AS pattern, role FROM access_list') })
  const named = [...new Set(owners.map((o) => o.trim().toLowerCase()).filter((o) => o.includes('@')))], out: string[] = []
  for (const role of [...new Set([...Object.keys(AS), ...rows.map((r) => r.role)])]) {
    const of = rows.filter((r) => r.role === role), whole = of.filter((r) => r.pattern.startsWith('@')).length
    out.push(`${role}: ${of.length - whole} people, ${whole} whole domains (${AS[role] ?? 'no role here'})`)
  }
  const there = named.filter((o) => rows.some((r) => r.pattern === o)).length
  out.push(`Owners in the settings: ${named.length}. In the list: ${there}. ${named.length && there === named.length ? 'Every owner is in it.' : 'NOT every owner is in it.'}`)
  out.push(`"master" rows in the list for somebody who is not an owner in the settings: ${rows.filter((r) => r.role === 'master' && !named.includes(r.pattern)).length}`)
  return out
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const url = process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL
  if (!url) { console.error('DIRECT_DATABASE_URL or DATABASE_URL must be set.'); process.exit(1) }
  const db = openServer({ url, ssl: process.env.DATABASE_SSL, caCert: process.env.DATABASE_CA_CERT, max: 1 })
  // an error of the database may quote a row or an address
  try { for (const l of await tally(db, (process.env.MASTER_ADMIN_EMAILS ?? '').split(','))) console.log(l) } catch (e) { console.error(`It could not be read (${(e as { code?: string }).code ?? 'no code'}).`); process.exitCode = 1 } finally { await db.close() }
}
