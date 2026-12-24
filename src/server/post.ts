/**
 * The outbox. A letter is written down first and then sent, in the answer's own time, so that nobody's request fails because of it; what
 * did not go out is tried again. The text may hold a link that opens something, so it lies there sealed and is thrown away once it is
 * sent or too late. Without SUTRADHAR_SEAL nothing is kept, and there is one try. Whether an address was refused stands on the roster.
 */
import 'server-only'
import { randomUUID } from 'node:crypto'
import { boxOf } from '@/shared/address'
import { canSeal, seal, unseal } from './auth/seal'
import { nowIso, type Db, type Q } from './db'
import { canMail, deliver, type Letter } from './mail'
import { afterAnswer } from './museum/whole'

const TRIES = 8, AAD = '*:post'
/** The address itself is at fault; another try is of no use, and too many of them would close our account. */
const REFUSED = new Set(['MessageRejected', 'BadRequestException'])
const nameOf = (e: unknown) => String((e as Error)?.name ?? 'Error').slice(0, 60)

/** Say false: no letter goes out from this server, or this one could not be written down. Never throws. */
export async function post(db: Db, kind: string, l: Letter, ends: string | null = null): Promise<boolean> {
  if (!canMail()) return false
  try {
    const id = randomUUID(), kept = canSeal()
    await db.run('INSERT INTO sd_outbox (id, address, kind, sealed, state, tries, next_at, ends, at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $7)', [id, boxOf(l.to), kind, kept ? seal(AAD, JSON.stringify(l)) : null, kept ? 'waiting' : 'sending', kept ? 0 : 1, nowIso(), ends])
    await afterAnswer(kept ? sendPost(db, id) : attempt(db, id, l, TRIES))
    return true
  } catch (e) { console.error('[sutradhar] a letter could not be written down:', (e as { code?: string }).code ?? nameOf(e)); return false }
}
async function attempt(db: Db, id: string, l: Letter, tries: number): Promise<boolean> {
  try { await deliver(l) } catch (e) {
    const name = nameOf(e), refused = REFUSED.has(name), last = refused || tries >= TRIES
    // only the kind of error: Amazon's words quote the address
    console.error('[sutradhar] a letter did not go out:', name)
    await db.run("UPDATE sd_outbox SET state = $2, error = $3, next_at = now() + make_interval(mins => $4::int), sealed = CASE WHEN $5::boolean THEN NULL ELSE sealed END WHERE id = $1", [id, refused ? 'refused' : last ? 'failed' : 'waiting', name, Math.min(60, 2 ** (tries - 1)), last])
    return false
  }
  await db.run("UPDATE sd_outbox SET state = 'sent', sent_at = $2, sealed = NULL, error = NULL WHERE id = $1", [id, nowIso()])
  return true
}
/** One letter, or all that are due. Each is taken by one server; one that stopped in the middle is taken again after a quarter of an hour. */
export async function sendPost(db: Db, id?: string): Promise<number> {
  if (!canMail()) return 0
  await db.run("UPDATE sd_outbox SET state = 'late', sealed = NULL WHERE state IN ('waiting', 'sending') AND ends < now()")
  let n = 0
  for (let i = 0; i < (id ? 1 : 50); i++) {
    const r = await db.one<{ id: string; sealed: string; tries: number }>(
      `UPDATE sd_outbox SET state = 'sending', tries = tries + 1, next_at = now() + interval '15 minutes' WHERE id = (
         SELECT id FROM sd_outbox WHERE state IN ('waiting', 'sending') AND sealed IS NOT NULL AND next_at <= now() AND ($1::text IS NULL OR id = $1) ORDER BY next_at LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING id, sealed, tries`, [id ?? null])
    if (!r) break
    let l: Letter
    try { l = JSON.parse(unseal(AAD, r.sealed)) as Letter } catch { await db.run("UPDATE sd_outbox SET state = 'failed', sealed = NULL, error = 'Sealed' WHERE id = $1", [r.id]); continue }
    if (await attempt(db, r.id, l, r.tries)) n++
  }
  return n
}
export interface Sent { state: string; at: string }
/** What became of the last letter to each address. */
export async function lastPost(q: Q): Promise<Map<string, Sent>> {
  const rows = await q.query<{ address: string; state: string; at: string }>('SELECT DISTINCT ON (address) address, state, at FROM sd_outbox ORDER BY address, at DESC')
  return new Map(rows.map((r) => [r.address, { state: r.state, at: r.at }]))
}
export const forgetPost = (q: Q) => q.run("DELETE FROM sd_outbox WHERE at < now() - interval '180 days' AND state NOT IN ('waiting', 'sending')")
