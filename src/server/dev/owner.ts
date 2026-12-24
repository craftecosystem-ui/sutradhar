/**
 * Part of `npm run local` (scripts/local.mjs): fills the database of this computer and signs a test owner in, before the server
 * opens it. It is a program of its own, so that the server itself has no way in without Google. Says the session on its last line.
 */
import 'server-only'
import { config } from '../config'
import { getDb } from '../db'
import { makeAccount, startSession, type UserRow } from '../auth/session'

const email = config.owners[0]
if (!config.local || config.live || config.databaseUrl || !email) throw new Error('Only for npm run local.')
const db = await getDb()
if (db.kind !== 'local') throw new Error('Only a database of this computer.')
const u = (await db.one<UserRow>('SELECT * FROM users WHERE email = $1', [email])) ?? (await makeAccount(db, email, 'Test owner', null))
await db.run('DELETE FROM sessions WHERE user_id = $1', [u.id])
const token = await startSession(db, new Headers(), u.id)
await db.close()
console.log(`session ${token}`)
