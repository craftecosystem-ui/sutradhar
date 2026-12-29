/** What is due by the clock: on a server a scheduler asks for it at /cron; on somebody's own computer it goes by itself. */
import 'server-only'
import { clearGiven } from '../agent/give'
import { tellPrograms } from '../agent/hooks'
import { goOnWithMakes } from '../agent/make'
import { goOnWithRuns } from '../agent/own'
import { config } from '../config'
import { getDb, type Db } from '../db'
import { sendMail } from '../mail'
import { alone } from './alone'
import { emptyBin } from './bin'
import { tidyDoor } from '../auth/door'
import { sendPost } from '../post'
import { copiesDue } from './copies'
import { goOnWithLinks } from './links'
import { tellOthers } from './outside'
import { tellTrouble } from './pace'
import { forget } from './privacy'
import { publishDue } from './publish'
import { looksDue } from './site'
import { beginRoutines } from './routines'

export async function doWhatIsDue(db: Db) {
  // whatever happens to one publication, the safety copies and the rest go on
  const items = await publishDue(db).catch((e) => { console.error('[sutradhar] the scheduler’s publications failed:', (e as { code?: string }).code ?? (e as Error).stack); return [] })
  // each for itself: one that fails holds up none of the others
  const also = async (what: string, f: (db: Db) => Promise<number>) => { try { return what === 'agents' || what === 'guide' || what === 'looking at links' ? await f(db) : await alone(db, what, () => f(db)) } catch (e) { console.error(`[sutradhar] the scheduler’s ${what} failed:`, (e as { code?: string }).code ?? (e as Error).stack); return null } }
  // the links and the sites last: whatever costs money or waits for somebody comes before them
  return { items, copies: await also('copies', copiesDue), forgotten: await also('cleaning', forget), told: await also('messages', tellOthers), events: await also('events to programs', tellPrograms), trouble: await also('trouble at visitors', tellTrouble), mails: await also('e-mails', sendMail), letters: await also('letters', sendPost), door: await also('door', tidyDoor), bin: await also('bin', emptyBin), given: await also('given', clearGiven), begun: await also('planned jobs', beginRoutines), agents: await also('agents', goOnWithRuns), guide: await also('guide', goOnWithMakes), links: await also('looking at links', goOnWithLinks), sites: await also('looking at the sites', looksDue) }
}

const EVERY = 60_000, g = globalThis as { __sutradharClock?: { on: boolean; timer?: ReturnType<typeof setTimeout>; round?: Promise<void> } }
/**
 * With SUTRADHAR_LOCAL, once a minute, one round after the other, in the database of this computer only: started from
 * instrumentation.ts. Says whether it goes. `every` is for tests.
 */
export function startClock(every = EVERY): boolean {
  if (!config.local || config.databaseUrl) return false
  void stopClock()
  const clock: NonNullable<typeof g.__sutradharClock> = { on: true }
  let first = true
  const next = (ms: number) => { if (clock.on) clock.timer = setTimeout(() => { clock.round = round() }, ms).unref() }
  const round = async () => {
    try { await doWhatIsDue(await getDb()); if (first) console.log('[sutradhar] the clock goes: what is planned happens by itself on this computer'); first = false }
    catch (e) { console.error('[sutradhar] the clock could not do its round:', (e as { code?: string }).code ?? (e as Error).stack) }
    next(every)
  }
  g.__sutradharClock = clock
  next(Math.min(every, 3000))
  return true
}
/** Ready when a round that was under way has ended. */
export async function stopClock(): Promise<void> {
  const clock = g.__sutradharClock
  g.__sutradharClock = undefined
  if (clock) { clock.on = false; clearTimeout(clock.timer); await clock.round }
}
