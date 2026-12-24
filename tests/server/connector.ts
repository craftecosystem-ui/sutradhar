/** The connector behind a real address on this computer, and the official programs' own clients that speak to it: of today's protocol and of the one before. */
import { randomBytes } from 'node:crypto'
import http from 'node:http'
import type { AddressInfo } from 'node:net'
import { Client, StreamableHTTPClientTransport, type ClientOptions } from '@modelcontextprotocol/client'
import { Client as OldClient } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport as OldTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import type { Db } from '../../src/server/db'
import { agent } from '../../src/server/agent/mcp'
import { handle } from '../../src/server/api/handle'
import { hashOf } from '../../src/server/auth/session'

export interface Served { url: string; close(): Promise<void>; /** What came in, newest last. */ seen: { method: string; path: string; body: string }[] }
/** /agent and /sutradhar/api as Next would pass them on. */
export async function serve(): Promise<Served> {
  const seen: Served['seen'] = []
  const server = http.createServer(async (i, o) => {
    const parts: Buffer[] = []
    for await (const c of i) parts.push(c as Buffer)
    const body = Buffer.concat(parts), url = new URL(i.url!, `http://${i.headers.host}`), headers = new Headers(Object.entries(i.headers).flatMap(([k, v]) => (v === undefined ? [] : [[k, String(v)] as [string, string]]))), stop = new AbortController()
    seen.push({ method: i.method!, path: url.pathname, body: body.length < 100_000 ? body.toString() : '' })
    o.on('close', () => stop.abort())
    const req = new Request(url, { method: i.method, headers, body: ['GET', 'HEAD'].includes(i.method!) ? undefined : new Uint8Array(body), signal: stop.signal })
    const res = url.pathname === '/agent' ? await agent(req) : url.pathname.startsWith('/sutradhar/api/') ? await handle(req, url.pathname.split('/').slice(3).map(decodeURIComponent)) : new Response('nothing here', { status: 404 })
    o.writeHead(res.status, Object.fromEntries(res.headers))
    try { for await (const c of (res.body ?? []) as AsyncIterable<Uint8Array>) o.write(c) } catch { /* the other side has gone */ }
    o.end()
  })
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok))
  return { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, seen, close: () => new Promise((ok) => { server.closeAllConnections(); server.close(() => ok()) }) }
}
/** A connection of a person, as after the consent page. */
export async function token(db: Db, email: string, scopes = ['read', 'propose', 'draft']): Promise<string> {
  const t = randomBytes(32).toString('base64url'), u = await db.one<{ id: string }>('SELECT id FROM users WHERE email = $1', [email])
  await db.run('INSERT INTO sd_tokens (id, hash, person, email, client, scopes) VALUES ($1, $2, $3, $4, $5, $6)', [randomBytes(8).toString('hex'), hashOf(t), u!.id, email, 'Test agent', JSON.stringify(scopes)])
  return t
}
const init = (t: string) => ({ requestInit: { headers: { authorization: `Bearer ${t}` } } })
export async function today(url: string, t: string, options: ClientOptions = {}): Promise<Client> {
  const c = new Client({ name: 'today', version: '1' }, { versionNegotiation: { mode: { pin: '2026-07-28' } }, ...options })
  await c.connect(new StreamableHTTPClientTransport(new URL(`${url}/agent`), init(t)))
  return c
}
export async function before(url: string, t: string): Promise<OldClient> {
  const c = new OldClient({ name: 'before', version: '1' })
  await c.connect(new OldTransport(new URL(`${url}/agent`), init(t)))
  return c
}
