/**
 * An empty database for one test file. PGlite in memory; or, with SUTRADHAR_TEST_POSTGRES, a new database in a real Postgres that
 * runs on this very computer (a throw-away one: CI's service container), through the same driver as in production.
 */
import { randomBytes } from 'node:crypto'
import type { Db } from '../../src/server/db'
import { openLocal } from '../../src/server/db/local'
import { openServer } from '../../src/server/db/server'

export async function openTest(): Promise<Db> {
  const home = process.env.SUTRADHAR_TEST_POSTGRES
  if (!home) return openLocal()
  const at = new URL(home)
  // never by mistake the museums' own
  if (!['localhost', '127.0.0.1'].includes(at.hostname)) throw new Error('SUTRADHAR_TEST_POSTGRES must be on this computer.')
  const name = `sd_test_${randomBytes(6).toString('hex')}`, admin = openServer({ url: home, ssl: 'disable', max: 1 })
  await admin.exec(`create database ${name}`)
  at.pathname = `/${name}`
  const db = openServer({ url: at.href, ssl: 'disable', max: 8 })
  // `local`: it may be filled with samples and signed in to without Google. Everything else is the server's own way
  return { ...db, kind: 'local', close: async () => { await db.close(); await admin.exec(`drop database if exists ${name} with (force)`); await admin.close() } }
}
