/** A shared database as the museums made it, in memory, with something in every museum. Never opens another one. */
import { openTest } from './base'
import { setDb, type Db } from '../../src/server/db'
import { migrate } from '../../src/server/db/migrate'
import { makeSharedTables } from '../../src/server/dev/prepare'
import { handle } from '../../src/server/api/handle'
import { setReader } from '../../src/server/museum/site'
import { accountOf, startSession } from '../../src/server/auth/session'

export const OWNER = 'owner@example.org'
process.env.MASTER_ADMIN_EMAILS = OWNER
// no test ever asks the site of a real museum
setReader(async () => { throw new Error('no net in tests') })

export async function emptyWorld(): Promise<Db> {
  const db = await openTest()
  await makeSharedTables(db)
  await migrate(db)
  setDb(db)
  return db
}

let n = 0
/** A person with a proved address, signed in. Returns their cookie. */
export async function signIn(db: Db, email: string): Promise<string> {
  const u = await accountOf(db, { sub: `google-${email}-${++n}`.replace(/-\d+$/, ''), email, name: email.split('@')[0] })
  return `sutradhar_session=${await startSession(db, new Headers(), u.id)}`
}

export interface Answer<T = any> { status: number; body: T; headers: Headers } // eslint-disable-line @typescript-eslint/no-explicit-any
/** Asks the API as the browser would. `as`: a cookie, or "Bearer …" for an agent. */
export async function ask<T = any>(method: string, path: string, as?: string | null, body?: unknown, extra: Record<string, string> = {}): Promise<Answer<T>> { // eslint-disable-line @typescript-eslint/no-explicit-any
  const url = new URL(`http://localhost:3400/api${path}`)
  const headers: Record<string, string> = { host: 'localhost:3400', ...(as?.startsWith('Bearer ') ? { authorization: as } : as ? { cookie: as } : {}), ...(body === undefined || body instanceof Uint8Array ? {} : { 'content-type': 'application/json' }), ...extra }
  const res = await handle(new Request(url, { method, headers, body: body === undefined ? undefined : body instanceof Uint8Array ? new Uint8Array(body) : JSON.stringify(body) }), url.pathname.split('/').slice(2).map(decodeURIComponent))
  const text = await res.text()
  return { status: res.status, body: (res.headers.get('content-type')?.includes('json') ? JSON.parse(text) : text) as T, headers: res.headers }
}
