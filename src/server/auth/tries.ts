/**
 * Limits against guessing, in the database, since servers share no memory. Nobody is locked out for ever: after some free tries each
 * further one has to wait, twice as long as the one before and at most `most`. An hour of quiet, or a right one, begins anew.
 * What is counted is a hash, so the table holds no address. It counts before the work is done: many at once are not one.
 */
import 'server-only'
import { createHash } from 'node:crypto'
import { HttpError } from '../errors'
import type { Q } from '../db'

export interface Limit { kind: string; free: number; wait: number; most: number }
/** From one connection for one address; for one address from everywhere; from one connection for any. */
export const PAIR: Limit = { kind: 'pair', free: 5, wait: 15, most: 900 }
export const ADDRESS: Limit = { kind: 'address', free: 30, wait: 5, most: 60 }
export const PLACE: Limit = { kind: 'place', free: 60, wait: 5, most: 300 }
const keyOf = (s: string) => createHash('sha256').update(`sutradhar tries: ${s}`).digest('hex').slice(0, 40)

/** One more. Seconds to wait when it is too early, else 0. */
export async function count(q: Q, l: Limit, what: string): Promise<number> {
  const key = keyOf(what)
  const n = await q.run(
    `INSERT INTO sd_tries (kind, key, n, until, at) VALUES ($1, $2, 1, now(), now())
     ON CONFLICT (kind, key) DO UPDATE SET at = now(),
       n = CASE WHEN sd_tries.at < now() - interval '1 hour' THEN 1 ELSE sd_tries.n + 1 END,
       until = CASE WHEN sd_tries.at < now() - interval '1 hour' OR sd_tries.n + 1 < $3 THEN now() ELSE now() + make_interval(secs => least($5::float8, $4::float8 * power(2, least(sd_tries.n + 1 - $3, 20)))) END
     WHERE sd_tries.until <= now()`, [l.kind, key, l.free, l.wait, l.most])
  if (n) return 0
  const r = await q.one<{ s: number }>('SELECT ceil(extract(epoch FROM until - now()))::int AS s FROM sd_tries WHERE kind = $1 AND key = $2', [l.kind, key])
  return Math.max(1, r?.s ?? 1)
}
export const clear = (q: Q, l: Limit, what: string) => q.run('DELETE FROM sd_tries WHERE kind = $1 AND key = $2', [l.kind, keyOf(what)])
export const tooMany = (seconds: number): never => { throw new HttpError(429, 'too_many', `Too many tries. Please wait ${seconds < 90 ? `${seconds} seconds` : `${Math.ceil(seconds / 60)} minutes`}, or sign in with Google.`, { wait: seconds }) }
/** At most `max` in an hour, for what sends letters or makes rows. */
export async function hourly(q: Q, kind: string, what: string, max: number): Promise<boolean> {
  const n = await q.run(
    `INSERT INTO sd_tries (kind, key, n, until, at) VALUES ($1, $2, 1, now() + interval '1 hour', now())
     ON CONFLICT (kind, key) DO UPDATE SET n = CASE WHEN sd_tries.until <= now() THEN 1 ELSE sd_tries.n + 1 END, until = CASE WHEN sd_tries.until <= now() THEN now() + interval '1 hour' ELSE sd_tries.until END, at = now()
     WHERE sd_tries.until <= now() OR sd_tries.n < $3`, [kind, keyOf(what), max])
  return n > 0
}
/** For the scheduler. */
export const forgetTries = (q: Q) => q.run("DELETE FROM sd_tries WHERE at < now() - interval '1 day' AND until < now()")
