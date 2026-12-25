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

/* ------------------------------------------------------------------ tasks: a word that is asked about again and again */
const TASK = 'task:'
export interface Kept { person: string; tool: string; args: Record<string, unknown> }
export interface KeptTask { args: Record<string, unknown>; tool: string; at: string; ends: string; /** Once it has ended; it never changes again. */ over?: { status: 'completed' | 'cancelled'; at: string; result?: Record<string, unknown> } }
export async function giveTask(q: Q, k: Kept, seconds: number): Promise<{ id: string; at: string }> {
  const id = randomBytes(32).toString('base64url'), at = nowIso()
  await q.run('INSERT INTO sd_once (hash, person, tool, args, holds, at, ends) VALUES ($1, $2, $3, $4, $5, $6, $7)', [hashOf(id), k.person, TASK + k.tool, '', json({ args: k.args }), at, later(seconds)])
  return { id, at }
}
/** null: there is none for this person. */
export async function readTask(q: Q, id: string, person: string): Promise<KeptTask | null> {
  if (!/^[\w-]{43}$/.test(id)) return null
  const r = await q.one<{ tool: string; holds: Pick<KeptTask, 'args' | 'over'>; at: string; ends: string }>("SELECT tool, holds, at, ends FROM sd_once WHERE hash = $1 AND person = $2 AND tool LIKE 'task:%' AND ends > $3", [hashOf(id), person, nowIso()])
  return r ? { ...r.holds, tool: r.tool.slice(TASK.length), at: new Date(r.at).toISOString(), ends: new Date(r.ends).toISOString() } : null
}
/** The first end is the one that stays. */
export async function endTask(q: Q, id: string, person: string, over: NonNullable<KeptTask['over']>) {
  await q.run("UPDATE sd_once SET holds = holds || $3::jsonb, used_at = $4 WHERE hash = $1 AND person = $2 AND tool LIKE 'task:%' AND used_at IS NULL", [hashOf(id), person, json({ over }), nowIso()])
}

/** Whether this word comes for the first time. For words others make, which may count once only. */
export const firstTime = async (q: Q, k: { person: string; tool: string; word: string }, seconds: number): Promise<boolean> =>
  (await q.run("INSERT INTO sd_once (hash, person, tool, args, holds, at, ends) VALUES ($1, $2, $3, '', '{}', $4, $5) ON CONFLICT (hash) DO NOTHING", [hashOf(`${k.tool} ${k.word}`), k.person, k.tool, nowIso(), later(seconds)])) === 1
