/**
 * How far a tool is, for a program that asks for it (`_meta.progressToken`) and takes a stream. A tool that is quick is answered
 * as ever; one that takes longer is answered by a stream, on which every step it has finished is told before the answer itself.
 * How many steps there will be is not known, so no total is made up.
 */
import 'server-only'

let patience = 700, every = 500
/** For tests. `patience` below 0: a stream at once. */
export const setProgressPace = (p = 700, e = 500) => { patience = p; every = e }
const tokenOf = (v: unknown): string | number | null => (typeof v === 'string' && v.length <= 200) || Number.isInteger(v) ? (v as string | number) : null

export async function withProgress(req: Request, word: unknown, title: string, work: (step?: () => void) => Promise<Response>, broken: (e: unknown) => Response): Promise<Response> {
  const token = tokenOf(word)
  if (token === null || !/\btext\/event-stream\b/.test(req.headers.get('accept') ?? '')) return work()
  let steps = 0, told = 0
  const answer = work(() => { steps++ })
  let t: ReturnType<typeof setTimeout> | undefined
  const quick = patience < 0 ? null : await Promise.race([answer, new Promise<null>((ok) => { t = setTimeout(() => ok(null), patience) })]).finally(() => clearTimeout(t))
  if (quick) return quick
  const text = new TextEncoder()
  let gone = false, beat: ReturnType<typeof setInterval> | undefined
  return new Response(new ReadableStream<Uint8Array>({
    cancel() { gone = true; clearInterval(beat) },
    start(c) {
      const put = (s: string) => { if (!gone) c.enqueue(text.encode(s)) }, say = (json: string) => put(`event: message\ndata: ${json}\n\n`)
      const tell = () => { if (steps > told) { told = steps; say(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/progress', params: { progressToken: token, progress: steps, message: `${title}: ${steps} ${steps === 1 ? 'step' : 'steps'} done` } })) } }
      let n = 0
      beat = setInterval(() => { tell(); if (++n % 20 === 0) put(': still here\n\n') }, every)
      void answer.catch(broken).then((r) => r.text()).then((json) => { tell(); say(json) }).finally(() => { clearInterval(beat); if (!gone) c.close() })
    },
  }), { headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-store, no-transform', 'x-accel-buffering': 'no' } })
}
