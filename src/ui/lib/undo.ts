/** The last publication taken back: visitors get what stood there before it, as a publication of its own. */
import type { Batch, Batches } from '../../shared/types'
import { api, path } from './api'
import { settled } from './slow'

export async function undoPublication(museum: string, number: number, ask: typeof api = api, end = settled): Promise<Batch> {
  const out: Batch[] = []
  let cursor: string | null = null
  do {
    const p: Batches = await ask<Batches>(path(['museums', museum, 'batches'], { cursor }))
    out.push(...p.items.filter((b) => b.state === 'published'))
    cursor = p.next
  } while (cursor && out.length < 2)
  // whoever published meanwhile keeps what they did
  if (out[0]?.number !== number) throw new Error(`Not undone: something was published after publication ${number}. Look at “Earlier publications”.`)
  const b = await end(museum, await ask<Batch>(path(['museums', museum, 'batches', String(out[1]?.number ?? 0), 'back'], { exhibition: out[0].exhibition }), { method: 'POST', body: {} }))
  if (b.state === 'failed') throw new Error(`Not undone. ${b.failure ?? ''}`.trim())
  return b
}
export const sayUndone = (number: number, b: Batch) => (b.checking ? `Publication ${number} is being undone. The museum’s check goes on; it ends by itself.` : `Undone. Visitors see again what was there before publication ${number}.`)
