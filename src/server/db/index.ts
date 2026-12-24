import 'server-only'
import fs from 'node:fs'
import path from 'node:path'
import { config } from '../config'
import { migrate } from './migrate'
import type { Db } from './types'

export type { Db, Param, Q, Row, Tx } from './types'
export { json, nowIso, stampAfter } from './types'

/** Survives the reloads of `next dev` and is reused by a warm server. */
const g = globalThis as { __sutradharDb?: Promise<Db> }

async function open(): Promise<Db> {
  if (config.databaseUrl) {
    const { openServer } = await import('./server')
    // Its tables are made by `npm run db:migrate`, on purpose, never by a visitor's request.
    return openServer({ url: config.databaseUrl, ssl: config.databaseSsl, caCert: config.databaseCaCert, max: config.databasePoolMax })
  }
  if (config.production && !config.local) throw new Error('DATABASE_URL is not set')
  const { openLocal } = await import('./local')
  const dir = path.join(/* turbopackIgnore: true */ process.cwd(), config.dataDir, 'pg')
  fs.mkdirSync(dir, { recursive: true })
  const db = await openLocal(dir)
  const { prepareLocal } = await import('../dev/prepare')
  await prepareLocal(db)
  await migrate(db)
  return db
}
export function getDb(): Promise<Db> {
  g.__sutradharDb ??= open().catch((e: unknown) => { g.__sutradharDb = undefined; throw e })
  return g.__sutradharDb
}
/** Tests give their own. */
export const setDb = (db: Db | undefined) => { g.__sutradharDb = db && Promise.resolve(db) }
