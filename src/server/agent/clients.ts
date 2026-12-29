/** Which program is asking: one that registered here (RFC 7591), or one named by an https address where its description lies (client ID metadata document). */
import 'server-only'
import { lookup } from 'node:dns'
import https from 'node:https'
import { BlockList, isIP } from 'node:net'
import type { Q } from '../db'

export interface Client { id: string; name: string; redirects: string[] }

const LOCAL = new Set(['localhost', '127.0.0.1', '[::1]'])
export const isLocal = (u: URL) => LOCAL.has(u.hostname)
/** https anywhere, http only on the person's own computer; never with a fragment or a password in it. */
export function goodRedirect(v: unknown): v is string {
  if (typeof v !== 'string' || v.length > 2000 || !URL.canParse(v)) return false
  const u = new URL(v)
  return !u.hash && !u.username && !u.password && (u.protocol === 'https:' || (u.protocol === 'http:' && isLocal(u)))
}
/** Exactly one of its own; only the port of an address on this computer is free (RFC 8252). */
export function fits(c: Client, redirect: string): boolean {
  if (!goodRedirect(redirect)) return false
  const u = new URL(redirect)
  return c.redirects.some((r) => { if (r === redirect) return true; if (!isLocal(u) || !URL.canParse(r)) return false; const x = new URL(r); return isLocal(x) && x.protocol === u.protocol && x.hostname === u.hostname && x.pathname === u.pathname && x.search === u.search })
}

/** Addresses that are not the open internet: a program's description is never fetched from inside our own network. */
const inside = new BlockList()
for (const [a, n] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.168.0.0', 16], ['192.88.99.0', 24], ['198.18.0.0', 15], ['224.0.0.0', 3]] as const) inside.addSubnet(a, n, 'ipv4')
for (const [a, n] of [['::', 96], ['64:ff9b::', 96], ['64:ff9b:1::', 48], ['100::', 64], ['2001::', 23], ['3fff::', 20], ['5f00::', 16], ['fec0::', 10], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8], ['2002::', 16]] as const) inside.addSubnet(a, n, 'ipv6')
export const isInside = (ip: string) => { const v4 = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip)?.[1]; return v4 ? inside.check(v4, 'ipv4') : isIP(ip) === 4 ? inside.check(ip, 'ipv4') : isIP(ip) !== 6 || /^::ffff:/i.test(ip) || inside.check(ip, 'ipv6') }

const MAX = 64 * 1024
/** Reads a JSON document. The address that is checked is the one that is connected to, and it does not follow to another. */
function fetchJson(address: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const req = https.get(address, {
      timeout: 5000, headers: { accept: 'application/json', 'user-agent': 'cms-connector' },
      lookup: (host, o, done) => lookup(host, { ...o, all: true }, (e, list) => {
        if (e) return done(e, '', 0)
        const bad = !list.length || list.some((x) => isInside(x.address))
        if (bad) return done(Object.assign(new Error('not on the open internet'), { code: 'EINSIDE' }), '', 0)
        if ((o as { all?: boolean }).all) (done as unknown as (e: null, l: typeof list) => void)(null, list)
        else done(null, list[0].address, list[0].family)
      }),
    }, (res) => {
      if (res.statusCode !== 200) { res.destroy(); return reject(new Error(`answered ${res.statusCode}`)) }
      const parts: Buffer[] = []
      let n = 0
      res.on('data', (b: Buffer) => { n += b.length; if (n > MAX) { res.destroy(); reject(new Error('too long')) } else parts.push(b) })
      res.on('end', () => { try { resolve(JSON.parse(Buffer.concat(parts).toString('utf8'))) } catch { reject(new Error('not JSON')) } })
      res.on('error', reject)
    })
    req.setTimeout(5000, () => req.destroy(new Error('took too long')))
    req.on('error', reject)
  })
}
let read = fetchJson
/** Tests put their own in. */
export const setReader = (f?: typeof fetchJson) => { read = f ?? fetchJson }

const kept = new Map<string, { until: number; client: Client }>()
export const nameOf = (v: unknown, or: string) => (typeof v === 'string' ? Array.from(v).filter((ch) => ch >= ' ' && !/[\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/.test(ch)).join('').trim().slice(0, 60) : '') || or

export async function clientOf(q: Q, id: string): Promise<Client | null> {
  if (!id.startsWith('https://')) {
    const r = await q.one<{ id: string; name: string; redirects: string[] }>('SELECT id, name, redirects FROM sd_clients WHERE id = $1', [id])
    return r ?? null
  }
  const u = URL.canParse(id) ? new URL(id) : null
  if (!u || u.href !== id || u.pathname === '/' || u.username || u.password || u.hash || id.length > 500 || isIP(u.hostname.replace(/^\[|\]$/g, ''))) return null
  const have = kept.get(id)
  if (have && have.until > Date.now()) return have.client
  let d: { client_id?: unknown; client_name?: unknown; redirect_uris?: unknown }
  try { d = (await read(id)) as typeof d } catch { return null }
  if (typeof d !== 'object' || d === null || d.client_id !== id || !Array.isArray(d.redirect_uris)) return null
  const client = { id, name: nameOf(d.client_name, u.hostname), redirects: d.redirect_uris.filter(goodRedirect).slice(0, 20) }
  if (kept.size > 200) kept.clear()
  kept.set(id, { until: Date.now() + 3600_000, client })
  return client
}
