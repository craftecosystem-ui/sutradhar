/**
 * Stories from makers. A person who works on the museum makes a link; the maker opens it on a telephone, without an account,
 * speaks, and later says yes or no to what the museum made of it. Nothing of a story may be used before that yes.
 *
 * What the server has to answer (nothing of it exists yet; until then both screens say so):
 *
 * For the museum, signed in, right `works`:
 *   GET    /museums/:m/stories?state&cursor         Page<Story>, newest first, with `total`
 *   GET    /museums/:m/stories/:id/sound            the sound itself (content-type as sent, Accept-Ranges for iPhones)
 *   PATCH  /museums/:m/stories/:id { text?, state?: 'shown' }   `shown` needs a text; a new text after a yes takes the yes back
 *   DELETE /museums/:m/stories/:id                  words and sound, for good; for people only, never an agent
 *   GET    /museums/:m/invites                      { items: Invite[] }, never with the secret in them
 *   POST   /museums/:m/invites InviteBody           { invite: Invite, secret: string }: the secret this once, kept only as a hash
 *   DELETE /museums/:m/invites/:id                  ends the link at once; the stories stay
 *
 * For the maker, no cookie; header `x-tell: <secret>`; 404 when unknown, 410 when ended; limited by address and by link:
 *   GET    /tell                                    Told
 *   POST   /tell/stories?key=<uuid>&seconds=<n>     body: the bytes, content-type audio/…, at most `most.bytes` → { id }.
 *                                                   The same key again answers the same id: a dropped line sends it twice
 *   GET    /tell/stories/:id/sound
 *   POST   /tell/stories/:id { yes: boolean, text: string }   only in the state `shown`; `text` is what the maker read: 409 when the museum changed it meanwhile
 *   DELETE /tell/stories/:id                        the maker takes it back, in any state
 */
import type { Page } from '../../shared/types'
import { ApiError } from './api'
import { apiAt } from './base'

/** sent: nobody has worked on it. shown: the maker is asked. yes and no: what the maker said. */
export type StoryState = 'sent' | 'shown' | 'yes' | 'no'
export interface Story { id: string; invite: string; title: string; lang: string; at: string; seconds: number; state: StoryState; text: string; answeredAt: string | null; record: { type: string; id: string; exhibition: string | null } | null }
export type Stories = Page<Story>
export interface Invite { id: string; title: string; maker: string; lang: string; record: Story['record']; by: string; at: string; ends: string; stories: number }
export interface InviteBody { title: string; maker: string; lang: string; days: number; record?: { type: string; id: string; exhibition?: string } }
export interface Told { museum: string; title: string; picture: string | null; lang: string; ends: string; most: { seconds: number; bytes: number }; stories: { id: string; at: string; seconds: number; state: StoryState; text: string }[] }

/** What the maker's page is doing. A recording is never thrown away by a mistake: only "Speak again" and a safe arrival do that. */
export type Step = 'ready' | 'hears' | 'check' | 'sends' | 'thanks'
export type Event = 'speak' | 'stop' | 'send' | 'arrived' | 'failed' | 'again' | 'found'
const WAY: Record<Step, Partial<Record<Event, Step>>> = {
  ready: { speak: 'hears', found: 'check' },
  hears: { stop: 'check', failed: 'ready' },
  check: { send: 'sends', again: 'hears', failed: 'check' },
  sends: { arrived: 'thanks', failed: 'check' },
  thanks: { again: 'ready' },
}
export const step = (s: Step, e: Event): Step => WAY[s][e] ?? s
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
/** Loudness over time as `n` bars from 0 to 1, whatever the length of the recording. */
export function bars(levels: readonly number[], n = 24): number[] {
  if (!levels.length) return Array<number>(n).fill(0)
  const most = Math.max(0.05, ...levels)
  return Array.from({ length: n }, (_, i) => {
    const a = Math.floor((i * levels.length) / n)
    return Math.min(1, Math.max(...levels.slice(a, Math.max(a + 1, Math.floor(((i + 1) * levels.length) / n)))) / most)
  })
}
/** `address`: Sutradhar's own, with BASE at its end. The secret stands behind the #, so that it reaches no log and no other site. */
export const linkOf = (address: string, secret: string) => `${address}/tell#${secret}`
export const secretIn = (hash: string) => (/^#[A-Za-z0-9_-]{20,200}$/.test(hash) ? hash.slice(1) : null)

/** The maker's way to the server: no cookie, the secret of the link instead. */
export async function tell<T>(secret: string, p: string, ask: { method?: string; json?: unknown; sound?: Blob } = {}): Promise<T> {
  let res: Response
  try {
    res = await fetch(apiAt('/tell' + p), {
      method: ask.method ?? 'GET',
      credentials: 'omit',
      headers: { 'x-tell': secret, ...(ask.sound ? { 'content-type': ask.sound.type.split(';')[0] } : ask.json === undefined ? {} : { 'content-type': 'application/json' }) },
      body: ask.sound ?? (ask.json === undefined ? undefined : JSON.stringify(ask.json)),
    })
  } catch {
    throw new ApiError(0, 'offline', '')
  }
  if (!res.ok) {
    const b = (await res.json().catch(() => null)) as { error?: string; message?: string } | null
    throw new ApiError(res.status, b?.error ?? 'unknown', b?.message ?? '')
  }
  const kind = res.headers.get('content-type') ?? ''
  return (kind.includes('json') ? await res.json() : await res.blob()) as T
}

/* The recording stays in this telephone until the museum has it: a closed page or a dropped line loses nothing. */
export interface Take { key: string; sound: Blob; seconds: number; levels: number[] }
const shelf = () =>
  new Promise<IDBDatabase>((ok, no) => {
    const r = indexedDB.open('sutradhar-tell', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('takes')
    r.onsuccess = () => ok(r.result)
    r.onerror = () => no(r.error)
  })
async function on<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await shelf()
  try {
    return await new Promise<T>((ok, no) => {
      const t = db.transaction('takes', mode)
      const r = f(t.objectStore('takes'))
      t.oncomplete = () => ok(r.result as T)
      t.onerror = () => no(t.error)
      t.onabort = () => no(t.error)
    })
  } finally {
    db.close()
  }
}
const under = (secret: string) => secret.slice(0, 16)
export const keepTake = (secret: string, t: Take) => on<unknown>('readwrite', (s) => s.put(t, under(secret))).then(() => true, () => false)
export const readTake = (secret: string) => on<Take | undefined>('readonly', (s) => s.get(under(secret))).catch(() => undefined)
export const dropTake = (secret: string) => on<unknown>('readwrite', (s) => s.delete(under(secret))).then(() => undefined, () => undefined)
