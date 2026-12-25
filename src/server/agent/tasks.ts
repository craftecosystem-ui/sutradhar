/**
 * Tasks (io.modelcontextprotocol/tasks): a question whose answer is a person's, kept for a week. Nothing runs meanwhile: each
 * time the program asks, the tool is asked again with the program's own token, so a right that was taken away counts at once.
 */
import 'server-only'
import type { Db } from '../db'
import { Protocol } from './kit/caller'
import { endTask, giveTask, readTask, type KeptTask } from './once'
import type { Answer } from './tools'

const WEEK = 7 * 24 * 3600, PAUSE = 30_000, MOST = 100
type Again = (tool: string, args: Record<string, unknown>) => Promise<Answer | null>
const waitsFor = (a: Answer | null) => !!a && !a.isError && a.structuredContent?.decided === false
const says = (a: Answer | null) => { const v = a?.structuredContent as { waiting?: number; items?: unknown[] } | undefined; return `${v?.waiting ?? 0} of ${v?.items?.length ?? 0} still wait.` }
const form = (id: string, at: string, more: object) => ({ taskId: id, status: 'working', createdAt: at, lastUpdatedAt: at, ttlMs: WEEK * 1000, pollIntervalMs: PAUSE, ...more })

/** The answer now, or a task where it still waits and there is room for one more. */
export async function asTask(db: Db, person: string, tool: string, args: Record<string, unknown>, now: Answer) {
  if (!waitsFor(now)) return now
  const open = await db.one<{ n: number }>("SELECT count(*)::int AS n FROM sd_once WHERE person = $1 AND tool LIKE 'task:%' AND used_at IS NULL AND ends > now()", [person])
  if ((open?.n ?? 0) >= MOST) return now
  const { id, at } = await giveTask(db, { person, tool, args }, WEEK)
  return { resultType: 'task', ...form(id, at, { statusMessage: says(now) }) }
}
const ended = (id: string, k: KeptTask) => { const { status, at, result } = k.over!; return form(id, k.at, { status, lastUpdatedAt: at, ...(result ? { result } : {}) }) }
/** null: there is none for this person. */
export async function seeTask(db: Db, person: string, id: string, again: Again): Promise<object | null> {
  const k = await readTask(db, id, person)
  if (!k) return null
  if (k.over) return ended(id, k)
  const now = await again(k.tool, k.args)
  if (waitsFor(now)) return form(id, k.at, { statusMessage: says(now) })
  await endTask(db, id, person, { status: 'completed', at: new Date().toISOString(), result: { resultType: 'complete', ...now } })
  const done = await readTask(db, id, person)
  return done?.over ? ended(id, done) : null
}
const unknown = () => new Protocol(-32602, 'There is no such task, or it is too old.')
export const getTask = async (db: Db, person: string, id: unknown, again: Again) => { const t = typeof id === 'string' ? await seeTask(db, person, id, again) : null; if (!t) throw unknown(); return t }
export async function cancelTask(db: Db, person: string, id: unknown) {
  if (typeof id !== 'string' || !(await readTask(db, id, person))) throw unknown()
  await endTask(db, id, person, { status: 'cancelled', at: new Date().toISOString() })
}
/** None of ours asks anything back; an answer to nothing is passed over, as the protocol says. */
export async function tellTask(db: Db, person: string, id: unknown) { if (typeof id !== 'string' || !(await readTask(db, id, person))) throw unknown() }
