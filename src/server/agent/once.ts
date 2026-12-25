/**
 * What must happen once. A tool that has to wait for something (a file on its way) gives the program a random word and keeps
 * here, under the word's hash, for whom, for which tool and for which arguments it was given. The word says nothing by itself,
 * so nothing can be read out of it or changed in it; whoever sends it back must be that person with that same question.
 */
import 'server-only'
import { createHash, randomBytes } from 'node:crypto'
import { hashOf } from '../auth/session'
import { json, nowIso, type Q } from '../db'
import { stable } from '../museum/paths'

export interface Asked { person: string; tool: string; args: Record<string, unknown> }
const later = (seconds: number) => new Date(Date.now() + seconds * 1000).toISOString()
/** The same for the same values, whatever the order of keys and the spelling of numbers. */
const argsOf = (a: Record<string, unknown>) => createHash('sha256').update(stable(a)).digest('hex')

export async function giveWord(q: Q, a: Asked, holds: object, seconds: number): Promise<string> {
  const word = randomBytes(32).toString('base64url')
  await q.run('INSERT INTO sd_once (hash, person, tool, args, holds, at, ends) VALUES ($1, $2, $3, $4, $5, $6, $7)', [hashOf(word), a.person, a.tool, argsOf(a.args), json(holds), nowIso(), later(seconds)])
  return word
}
/** Uses the word up and gives what was kept. null: not ours, somebody else's, for another question, too old, or used. One statement, so of two at once only one gets it. */
export async function takeWord<T>(q: Q, word: string, a: Asked): Promise<T | null> {
  if (!/^[\w-]{43}$/.test(word)) return null
  const r = await q.one<{ holds: T }>('UPDATE sd_once SET used_at = $5 WHERE hash = $1 AND person = $2 AND tool = $3 AND args = $4 AND used_at IS NULL AND ends > $5 RETURNING holds', [hashOf(word), a.person, a.tool, argsOf(a.args), nowIso()])
  return r?.holds ?? null
}
