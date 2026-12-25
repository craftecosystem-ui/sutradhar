/**
 * Runs one of our commands on the live shared database, whose address it takes from the stone museum's .env.local and
 * never prints:   node scripts/deploy/with-live.mjs access      counts the shared access list; reads only
 *                 node scripts/deploy/with-live.mjs migrate     makes Sutradhar's own tables (sd_*)
 *                 node scripts/deploy/with-live.mjs narrow      counts narrowed connections and helpers; reads only
 *                 node scripts/deploy/with-live.mjs narrow end  ends them, before going back to a version from before 012
 */
import { spawnSync } from 'node:child_process'
import { live } from './values.mjs'

const WHAT = { access: 'scripts/deploy/access.ts', migrate: 'scripts/db-migrate.ts', narrow: 'scripts/deploy/narrow.ts' }, script = WHAT[process.argv[2]]
if (!script) { console.error(`Say one of: ${Object.keys(WHAT).join(', ')}`); process.exit(1) }
const env = { ...process.env }
for (const n of ['DATABASE_URL', 'DIRECT_DATABASE_URL', 'DATABASE_SSL', 'DATABASE_CA_CERT', 'MASTER_ADMIN_EMAILS']) { env[n] = live('stone', n).value; if (!env[n]) delete env[n] }
if (!env.DATABASE_URL && !env.DIRECT_DATABASE_URL) { console.error('The address of the database was not found.'); process.exit(1) }
process.exit(spawnSync(process.execPath, ['--conditions=react-server', '--import', 'tsx', script, ...process.argv.slice(3)], { env, stdio: 'inherit' }).status ?? 1)
