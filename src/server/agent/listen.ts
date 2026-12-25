/**
 * subscriptions/listen: one long answer that says when something changed. Nothing is kept between requests and there may be
 * many servers, so it looks again every few seconds, with the person's own right each time; whoever loses the right hears no
 * more. It ends by itself before the host would cut it off, in the way the protocol calls graceful, and the program asks anew.
 */
import 'server-only'
import { createHash } from 'node:crypto'
import { whereIs } from './kit/things'

const META = 'io.modelcontextprotocol/subscriptionId', MOST = 20
let every = 10_000, whole = 280_000
/** For tests. */
export const setPace = (e = 10_000, w = 280_000) => { every = e; whole = w }
const open = new Map<string, number>()

export interface Listening {
  id: string | number; connection: string; notifications: Record<string, unknown>; signal: AbortSignal
  /** What lies at an address now; null: nothing for this person. */
  look(uri: string): Promise<string | null>
  /** A task as it stands now; null: not this person's. */
  task(id: string): Promise<object | null>
  /** Which addresses are in the list now. */
  list(): Promise<string>
  /** The connection still stands. */
  stands(): Promise<boolean>
}
const mark = (s: string | null) => (s === null ? '' : createHash('sha256').update(s).digest('base64'))

export interface Long {
  put(s: string): void
  say(m: object): void
  /** A notification of this answer. */
  tell(method: string, params: object): void
  /** Waits a while; false: it is time to end. */
  next(ms?: number): Promise<boolean>
}
/** One long answer. null: this connection has `most` of this kind already. */
export function long(o: { id: string | number; kind: string; connection: string; most: number; signal: AbortSignal; stands(): Promise<boolean>; run(l: Long): Promise<void> }): Response | null {
  const key = `${o.kind} ${o.connection}`, n = open.get(key) ?? 0
  if (n >= o.most) return null
  open.set(key, n + 1)
  const text = new TextEncoder(), stop = new AbortController(), end = () => stop.abort()
  if (o.signal.aborted) end()
  else o.signal.addEventListener('abort', end, { once: true })
  const wait = (ms: number) => new Promise<void>((ok) => { if (stop.signal.aborted) return ok(); const done = () => { clearTimeout(t); stop.signal.removeEventListener('abort', done); ok() }, t = setTimeout(done, ms); stop.signal.addEventListener('abort', done, { once: true }) })
  const body = new ReadableStream<Uint8Array>({
    cancel: end,
    async start(c) {
      const until = Date.now() + whole, put = (s: string) => { if (!stop.signal.aborted) c.enqueue(text.encode(s)) }, say = (m: object) => put(`event: message\ndata: ${JSON.stringify({ jsonrpc: '2.0', ...m })}\n\n`)
      // the answer must not wait for the first look
      void (async () => {
        try {
          await o.run({ put, say, tell: (method, params) => say({ method, params: { ...params, _meta: { [META]: o.id } } }), next: async (ms = every) => { await wait(ms); return !stop.signal.aborted && Date.now() < until && (await o.stands()) } })
          say({ id: o.id, result: { resultType: 'complete', _meta: { [META]: o.id } } })
        } catch (e) {
          console.error('[sutradhar] a long answer ended:', (e as { code?: string }).code ?? (e as Error).message)
        } finally {
          const k = (open.get(key) ?? 1) - 1
          if (k > 0) open.set(key, k)
          else open.delete(key)
          o.signal.removeEventListener('abort', end)
          try { c.close() } catch { /* the other side has gone */ }
        }
      })()
    },
  })
  return new Response(body, { headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-store, no-transform', 'x-accel-buffering': 'no' } })
}
const texts = (v: unknown) => [...new Set((Array.isArray(v) ? v : []).filter((x): x is string => typeof x === 'string'))]

/** null: this connection listens in too many places already. */
export function listen(o: Listening): Response | null {
  const uris = texts(o.notifications.resourceSubscriptions).filter((u) => whereIs(u) !== null).slice(0, MOST), ids = texts(o.notifications.taskIds).slice(0, MOST), lists = o.notifications.resourcesListChanged === true
  return long({ ...o, kind: 'listen', most: 3, run: async ({ put, tell, next }) => {
    const tasks: string[] = [], last = new Map<string, string>()
    for (const t of ids) { const now = await o.task(t); if (now) { tasks.push(t); last.set(t, mark(JSON.stringify(now))) } }
    tell('notifications/subscriptions/acknowledged', { notifications: { ...(lists ? { resourcesListChanged: true } : {}), ...(uris.length ? { resourceSubscriptions: uris } : {}), ...(tasks.length ? { taskIds: tasks } : {}) } })
    for (const u of uris) last.set(u, mark(await o.look(u)))
    let list = lists ? mark(await o.list()) : ''
    while ((uris.length || lists || tasks.length) && (await next())) {
      put(': still here\n\n')
      for (const u of uris) { const now = mark(await o.look(u)); if (now !== last.get(u)) { last.set(u, now); tell('notifications/resources/updated', { uri: u }) } }
      for (const t of tasks) { const x = await o.task(t), now = mark(JSON.stringify(x)); if (x && now !== last.get(t)) { last.set(t, now); tell('notifications/tasks', x) } }
      if (lists) { const now = mark(await o.list()); if (now !== list) { list = now; tell('notifications/resources/list_changed', {}) } }
    }
  } })
}
