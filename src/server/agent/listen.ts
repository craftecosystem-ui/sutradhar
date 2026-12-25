/**
 * subscriptions/listen: one long answer that says when something changed. Nothing is kept between requests and there may be
 * many servers, so it looks again every few seconds, with the person's own right each time; whoever loses the right hears no
 * more. It ends by itself before the host would cut it off, in the way the protocol calls graceful, and the program asks anew.
 */
import 'server-only'
import { createHash } from 'node:crypto'
import { whereIs } from './kit/things'

const META = 'io.modelcontextprotocol/subscriptionId', MOST = 20, AT_ONCE = 3
let every = 10_000, whole = 280_000
/** For tests. */
export const setPace = (e = 10_000, w = 280_000) => { every = e; whole = w }
const open = new Map<string, number>()

export interface Listening {
  id: string | number; connection: string; notifications: Record<string, unknown>; signal: AbortSignal
  /** What lies at an address now; null: nothing for this person. */
  look(uri: string): Promise<string | null>
  /** Which addresses are in the list now. */
  list(): Promise<string>
  /** The connection still stands. */
  stands(): Promise<boolean>
}
const mark = (s: string | null) => (s === null ? '' : createHash('sha256').update(s).digest('base64'))

/** null: this connection listens in too many places already. */
export function listen(o: Listening): Response | null {
  const n = open.get(o.connection) ?? 0
  if (n >= AT_ONCE) return null
  open.set(o.connection, n + 1)
  const asked = Array.isArray(o.notifications.resourceSubscriptions) ? o.notifications.resourceSubscriptions : [], uris = [...new Set(asked.filter((u): u is string => typeof u === 'string' && whereIs(u) !== null))].slice(0, MOST), lists = o.notifications.resourcesListChanged === true
  const agreed = { ...(lists ? { resourcesListChanged: true } : {}), ...(uris.length ? { resourceSubscriptions: uris } : {}) }
  const text = new TextEncoder(), stop = new AbortController(), end = () => stop.abort()
  if (o.signal.aborted) end()
  else o.signal.addEventListener('abort', end, { once: true })
  const wait = () => new Promise<void>((ok) => { if (stop.signal.aborted) return ok(); const done = () => { clearTimeout(t); stop.signal.removeEventListener('abort', done); ok() }, t = setTimeout(done, every); stop.signal.addEventListener('abort', done, { once: true }) })
  const body = new ReadableStream<Uint8Array>({
    cancel: end,
    async start(c) {
      const put = (s: string) => { if (!stop.signal.aborted) c.enqueue(text.encode(s)) }, say = (m: object) => put(`event: message\ndata: ${JSON.stringify({ jsonrpc: '2.0', ...m })}\n\n`), tell = (method: string, params: object) => say({ method, params: { _meta: { [META]: o.id }, ...params } })
      // the answer must not wait for the first look
      void (async () => {
        try {
          tell('notifications/subscriptions/acknowledged', { notifications: agreed })
          const last = new Map<string, string>(), until = Date.now() + whole
          for (const u of uris) last.set(u, mark(await o.look(u)))
          let list = lists ? mark(await o.list()) : ''
          while (!stop.signal.aborted && (uris.length || lists)) {
            await wait()
            if (stop.signal.aborted || Date.now() >= until || !(await o.stands())) break
            put(': still here\n\n')
            for (const u of uris) { const now = mark(await o.look(u)); if (now !== last.get(u)) { last.set(u, now); tell('notifications/resources/updated', { uri: u }) } }
            if (lists) { const now = mark(await o.list()); if (now !== list) { list = now; tell('notifications/resources/list_changed', {}) } }
          }
          say({ id: o.id, result: { resultType: 'complete', _meta: { [META]: o.id } } })
        } catch (e) {
          console.error('[sutradhar] listening ended:', (e as { code?: string }).code ?? (e as Error).message)
        } finally {
          const k = (open.get(o.connection) ?? 1) - 1
          if (k > 0) open.set(o.connection, k)
          else open.delete(o.connection)
          o.signal.removeEventListener('abort', end)
          try { c.close() } catch { /* the other side has gone */ }
        }
      })()
    },
  })
  return new Response(body, { headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-store, no-transform', 'x-accel-buffering': 'no' } })
}
