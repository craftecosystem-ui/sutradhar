/** What takes a museum longer than one answer: its whole check, and a publication that is still being checked. */
import type { Batch, Batches, CheckAnswer } from '../../shared/types'
import { api, path } from './api'

export type Wait = (ms: number) => Promise<void>
const sleep: Wait = (ms) => new Promise((ok) => setTimeout(ok, ms))
const EVERY = 3000
const MOST = 100 // five minutes

/** Asks again until the whole check is made. `onPart` gets what is quick to say at once. */
export async function wholeCheck(museum: string, body: { ids?: number[] }, onPart?: (a: CheckAnswer) => void, ask = api, wait = sleep): Promise<CheckAnswer> {
  for (let n = 0; ; n++) {
    const a = await ask<CheckAnswer>(path(['museums', museum, 'check']), { method: 'POST', body })
    if (a.whole !== false) return a
    onPart?.(a)
    // what blocks already will not become good by waiting
    if (!a.ok || n >= MOST) return a
    await wait(EVERY)
  }
}
/** The publication as it ended. One that is still being checked after five minutes comes back as it is. */
export async function settled(museum: string, b: Batch, ask = api, wait = sleep): Promise<Batch> {
  for (let n = 0; b.checking && n < MOST; n++) {
    await wait(EVERY)
    b = (await ask<Batches>(path(['museums', museum, 'batches']))).items.find((x) => x.number === b.number) ?? b
  }
  return b
}
export const outcome = (b: Batch): { text: string; bad: boolean } =>
  b.checking ? { text: `Publication ${b.number} is still being checked. It goes out by itself; see “Earlier publications”.`, bad: false }
  : b.state === 'failed' ? { text: `Publication ${b.number} did not go out. ${b.failure ?? ''}`.trim(), bad: true }
  : b.state === 'published' ? { text: `Publication ${b.number} is on show now.`, bad: false }
  : { text: `Publication ${b.number} is planned.`, bad: false }
