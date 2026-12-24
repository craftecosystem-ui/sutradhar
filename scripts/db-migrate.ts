/** Makes Sutradhar's own tables in the shared database: `npm run db:migrate`. A step on purpose, never done by the running site. */
import { openServer } from '../src/server/db/server'
import { migrate } from '../src/server/db/migrate'

const url = process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL
if (!url) { console.error('DIRECT_DATABASE_URL or DATABASE_URL must be set.'); process.exit(1) }
const db = openServer({ url, ssl: process.env.DATABASE_SSL, caCert: process.env.DATABASE_CA_CERT, max: 1 })
try {
  const ran = await migrate(db)
  console.log(ran.length ? `Ran: ${ran.join(', ')}` : 'Nothing to do.')
} finally { await db.close() }
