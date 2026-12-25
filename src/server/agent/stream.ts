/**
 * An answer that comes piece by piece. The pieces are only for the eye: what goes into the conversation, what is run and what it cost are
 * taken from the end of the stream alone. Without that end there was no answer, and what came until then is counted as paid.
 */
import 'server-only'

/** Who watches while it comes. */
export interface Live {
  /** All it has said so far. */
  say(text: string): void
  /** Stops it in the middle. */
  signal: AbortSignal
}
/** It ended before its end. `read`: tokens, when the company has said it; `bytes`: what had come, of all kinds. */
export class Cut extends Error { constructor(readonly why: unknown, readonly bytes: number, readonly read: number | null = null) { super('the answer broke off', { cause: why }) } }
/** The same, with what it is counted at. */
export class Broken extends Error { constructor(readonly why: unknown, readonly rupees: number, readonly tokens: { in: number; again: number; out: number }) { super('the answer broke off', { cause: why }) } }

/** The data of server-sent events, whole, however the net has cut them: also in the middle of a letter. */
export async function* events(body: AsyncIterable<Uint8Array>): AsyncGenerator<string> {
  const d = new TextDecoder()
  let rest = '', data: string[] = []
  const lines = function* () {
    for (let i; (i = rest.search(/\r\n|\n|\r(?=[^])/)) >= 0;) {
      const line = rest.slice(0, i)
      rest = rest.slice(i + (rest.startsWith('\r\n', i) ? 2 : 1))
      if (!line) { if (data.length) yield data.join('\n'); data = [] } else if (line.startsWith('data:')) data.push(line.slice(line[5] === ' ' ? 6 : 5))
    }
  }
  for await (const b of body) { rest += d.decode(b, { stream: true }); yield* lines() }
  // the last end of a line may have waited for its second half
  rest += '\n'; yield* lines()
}
type Event = Record<string, unknown>
/** Goes through a stream until `take` has the end of it. `take` answers it, or undefined to go on; what it throws is why it broke. */
export async function follow<T>(r: Response, live: Live, take: (e: Event) => T | undefined): Promise<T> {
  let bytes = 0
  try {
    for await (const s of events(r.body as unknown as AsyncIterable<Uint8Array>)) {
      if (s === '[DONE]') break
      const e = JSON.parse(s) as Event
      const delta = e.delta as unknown
      if (delta !== undefined) bytes += Buffer.byteLength(typeof delta === 'string' ? delta : Object.entries(delta as object).filter(([k]) => k !== 'type' && k !== 'signature').map(([, v]) => (typeof v === 'string' ? v : JSON.stringify(v))).join(''))
      const end = take(e)
      if (end !== undefined) return end
    }
    throw new Error('the line broke')
  } catch (e) { throw new Cut(live.signal.aborted ? live.signal.reason : e, bytes) }
}
/** The texts of an answer in one: a new part begins on a new line, as in the whole answer. */
export function talker(live: Live) {
  let all = '', part: unknown
  return (piece: string, of: unknown) => { if (all && of !== part) all += '\n'; part = of; all += piece; live.say(all) }
}
/** What was asked, in tokens, when the company has not said it: rather too much than too little. A picture counts as 5,000. */
export function readIn(...asked: unknown[]): number {
  let pictures = 0
  const words = JSON.stringify(asked, (k, v) => { if ((k === 'data' || k === 'image_url') && typeof v === 'string' && v.length > 1000) { pictures++; return '' } return v })
  return Math.ceil(Buffer.byteLength(words) / 3) + pictures * 5000
}
