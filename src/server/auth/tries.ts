/**
 * Limits against guessing, in the database, since servers share no memory. Nobody is locked out for ever: after some free tries each
 * further one has to wait, twice as long as the one before and at most `most`. An hour of quiet, or a right one, begins anew.
 * What is counted is a hash, so the table holds no address. It counts before the work is done: many at once are not one.
 */
import 'server-only'
import { createHash } from 'node:crypto'
import { HttpError } from '../errors'
import type { Q } from '../db'

/** `forgive`: after so many seconds one try is forgotten, for what many people share. */
export interface Limit { kind: string; free: number; wait: number; most: number; forgive?: number }
/** From one connection for one address; for one address from everywhere; from one connection for any. */
export const PAIR: Limit = { kind: 'pair', free: 5, wait: 15, most: 900 }
export const ADDRESS: Limit = { kind: 'address', free: 30, wait: 5, most: 60, forgive: 300 }
/** A whole school may stand behind one connection: what was right does not count, and what was wrong is forgotten one by one. */
export const PLACE: Limit = { kind: 'place', free: 60, wait: 5, most: 300, forgive: 60 }
/**
 * `until` when there is nothing to wait for. Not now(): that is when a request began, and of two at once the one that began first may
 * come second. It would find an end that lies ahead of it, and be told to wait although nothing was used up.
 */
const FREE = "timestamptz 'epoch'"
const keyOf = (s: string) => createHash('sha256').update(`sutradhar tries: ${s}`).digest('hex').slice(0, 40)

/** One more. Seconds to wait when it is too early, else 0. */
export async function count(q: Q, l: Limit, what: string): Promise<number> {
  const key = keyOf(what), f = l.forgive ?? 0
  // so many are forgotten since `at`, which moves on by just that time, so that no part of a minute is lost
  const gone = f ? `greatest(0, floor(extract(epoch FROM now() - sd_tries.at) / ${f}))::int` : '0', next = `(greatest(0, sd_tries.n - ${gone}) + 1)`
  const n = await q.run(
    `INSERT INTO sd_tries (kind, key, n, until, at) VALUES ($1, $2, 1, ${FREE}, now())
     ON CONFLICT (kind, key) DO UPDATE SET at = CASE WHEN sd_tries.at < now() - interval '1 hour' THEN now() ELSE ${f ? `sd_tries.at + make_interval(secs => ${gone} * ${f})` : 'now()'} END,
       n = CASE WHEN sd_tries.at < now() - interval '1 hour' THEN 1 ELSE ${next} END,
       until = CASE WHEN sd_tries.at < now() - interval '1 hour' OR ${next} < $3 THEN ${FREE} ELSE now() + make_interval(secs => least($5::float8, $4::float8 * power(2, least(${next} - $3, 20)))) END
     WHERE sd_tries.until <= now()`, [l.kind, key, l.free, l.wait, l.most])
  if (n) return 0
  const r = await q.one<{ s: number }>('SELECT ceil(extract(epoch FROM until - now()))::int AS s FROM sd_tries WHERE kind = $1 AND key = $2', [l.kind, key])
  return Math.max(1, r?.s ?? 1)
}
/** The last one was right, and does not count. */
export const giveBack = (q: Q, l: Limit, what: string) => q.run(`UPDATE sd_tries SET n = greatest(0, n - 1), until = ${FREE} WHERE kind = $1 AND key = $2`, [l.kind, keyOf(what)])
export const clear = (q: Q, l: Limit, what: string) => q.run('DELETE FROM sd_tries WHERE kind = $1 AND key = $2', [l.kind, keyOf(what)])
export const waitWords = (seconds: number) => (seconds < 90 ? `${seconds} seconds` : `${Math.ceil(seconds / 60)} minutes`)
export const tooMany = (seconds: number): never => { throw new HttpError(429, 'too_many', `Too many tries. Please wait ${waitWords(seconds)}, or sign in with Google.`, { wait: seconds }) }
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
