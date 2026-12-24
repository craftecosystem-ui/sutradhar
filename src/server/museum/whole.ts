/**
 * The whole check of a museum. Stone's takes from four to fifty seconds (can visitors still walk to every room), so it runs
 * in a thread of its own, where it holds up nobody else, and what it said of exactly this content is kept for all servers.
 */
import 'server-only'
import { createHash } from 'node:crypto'
import { Worker } from 'node:worker_threads'
import type { Gate, Item, Problem } from '@/shared/manifest'
import { json, nowIso, type Q } from '../db'
import { stable } from './paths'
import { gateUrl, type MuseumInfo } from './registry'

export type Content = Record<string, Item[]>
/** How long a request waits for the whole check before it answers without it. */
let patience = 2500
export const setPatience = (ms: number) => { patience = ms }

export const keyOf = (gate: Gate, content: Content) => createHash('sha256').update(gate.about.museum).update(gate.about.commit).update(stable(content)).digest('hex')
export const known = async (q: Q, key: string) => (await q.one<{ json: Problem[] }>('SELECT json FROM sd_checks WHERE key = $1', [key]))?.json ?? null

const CODE = `const { parentPort: p, workerData: d } = require('node:worker_threads')
import(d.url).then((x) => p.postMessage((x.gate ?? x.default ?? x).check(d.content, {})))`
const LONGEST = 280_000
function inThread(url: string, content: Content): Promise<Problem[]> {
  return new Promise((resolve, reject) => {
    const w = new Worker(CODE, { eval: true, workerData: { url, content } }), t = setTimeout(() => { void w.terminate(); reject(new Error('the whole check took too long')) }, LONGEST)
    w.once('message', (v: Problem[]) => { clearTimeout(t); resolve(v); void w.terminate() })
    w.once('error', (e) => { clearTimeout(t); reject(e) })
    w.once('exit', (n) => { clearTimeout(t); reject(new Error(`the whole check ended (${n})`)) })
  })
}

const running = new Map<string, Promise<Problem[]>>()
/** Makes the whole check, once for the same content however many ask. `q` is not a transaction: it is held for seconds. */
export function make(q: Q, m: MuseumInfo, gate: Gate, content: Content, key = keyOf(gate, content)): Promise<Problem[]> {
  let r = running.get(key)
  if (!r) {
    r = (async () => {
      const have = await known(q, key)
      if (have) return have
      const said = m.from === 'here' ? gate.check(content) : await inThread(gateUrl(m.id), content)
      await q.run("DELETE FROM sd_checks WHERE at < now() - interval '7 days'")
      await q.run('INSERT INTO sd_checks (key, museum, json, at) VALUES ($1, $2, $3, $4) ON CONFLICT (key) DO NOTHING', [key, m.id, json(said), nowIso()])
      return said
    })().finally(() => running.delete(key))
    r.catch(() => {})
    running.set(key, r)
  }
  return r
}
/** What it says, when it is there soon; null: it goes on, ask again. */
export async function soon(q: Q, m: MuseumInfo, gate: Gate, content: Content): Promise<Problem[] | null> {
  let t: ReturnType<typeof setTimeout> | undefined
  const going = make(q, m, gate, content), out = await Promise.race([going, new Promise<null>((r) => { t = setTimeout(() => r(null), patience) })])
  clearTimeout(t)
  if (!out) await afterAnswer(going)
  return out
}
/** Work that goes on when the answer has been sent: a server that stops after answering is told to wait for it. */
export async function afterAnswer(work: Promise<unknown>): Promise<void> {
  work.catch((e: unknown) => console.error('[sutradhar] work after an answer failed:', (e as { code?: string }).code ?? (e as Error).stack))
  try { const { after } = await import('next/server'); after(() => work.then(() => {}, () => {})) } catch { /* not in a request of Next (tests, a script): it simply goes on */ }
}
