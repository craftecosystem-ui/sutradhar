/** The one way to the server: JSON in, JSON out, a refusal as an ApiError with the server's own words. */
import { again } from './again'
import { apiAt, to } from './base'
import { refuse, type Refused } from './refused'

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly field: string | undefined
  /** The whole answer: a 409 carries both versions. */
  readonly body: unknown
  constructor(status: number, code: string, message: string, field?: string, body?: unknown) {
    super(message)
    this.status = status
    this.code = code
    this.field = field
    this.body = body
  }
  /** The address exists in the plan but the server has nothing there yet. Not the same as a record that is gone. */
  get unbuilt(): boolean {
    return this.status === 501 || (this.status === 404 && this.message === 'There is nothing at this address.')
  }
  /** No answer came at all: the line is down, or the server is. Worth trying again. */
  get lost(): boolean {
    return this.status === 0 || this.status === 502 || this.status === 503 || this.status === 504
  }
}

const PLAIN: Record<number, string> = {
  0: 'There is no connection just now.',
  401: 'Please sign in again.',
  403: 'You may not do this here.',
  404: 'This is not here any more.',
  409: 'Somebody else changed this meanwhile.',
  413: 'This is too large.',
  429: 'Too many requests at once. Wait a moment.',
}

export interface Ask {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  /** Bytes in place of JSON: a recording. */
  sound?: Blob
  signal?: AbortSignal
  /** The second try after signing in again. */
  second?: boolean
  /** Survives the page being closed; for the last save. */
  keepalive?: boolean
}

export async function api<T>(path: string, ask: Ask = {}): Promise<T> {
  let res: Response
  try {
    res = await fetch(apiAt(path), {
      method: ask.method ?? 'GET',
      headers: ask.sound ? { accept: 'application/json', 'content-type': ask.sound.type.split(';')[0] } : ask.body === undefined ? { accept: 'application/json' } : { accept: 'application/json', 'content-type': 'application/json' },
      body: ask.sound ?? (ask.body === undefined ? undefined : JSON.stringify(ask.body)),
      signal: ask.signal,
      keepalive: ask.keepalive,
      credentials: 'same-origin',
    })
  } catch (e) {
    if (ask.signal?.aborted) throw e
    throw new ApiError(0, 'offline', PLAIN[0])
  }
  if (res.status === 204) return undefined as T
  const text = await res.text()
  let body: unknown
  try {
    body = text ? JSON.parse(text) : undefined
  } catch {
    body = undefined
  }
  if (res.ok) {
    if (text && body === undefined) throw new ApiError(502, 'not-json', 'The server answered with something this page cannot read.')
    return body as T
  }
  if (res.status === 401 && !ask.second && (body as { error?: unknown } | undefined)?.error === 'sign_in_again' && (await again())) return api<T>(path, { ...ask, second: true })
  const b = (body ?? {}) as { error?: unknown; message?: unknown; field?: unknown; address?: unknown; standing?: Refused['standing']; ask?: string }
  // taken off the list while the page was open: to the sign-in page, which says so. What was typed stays in this browser
  if (b.error === 'not_on_list' && typeof b.address === 'string') {
    refuse({ address: b.address, standing: b.standing, ask: b.ask })
    if (typeof window !== 'undefined' && !path.startsWith('/auth/')) window.location.assign(to('/signin'))
  }
  throw new ApiError(
    res.status,
    typeof b.error === 'string' ? b.error : 'http-' + res.status,
    typeof b.message === 'string' && b.message ? b.message : (PLAIN[res.status] ?? 'The server could not do this. Try again in a moment.'),
    typeof b.field === 'string' ? b.field : undefined,
    body,
  )
}

/** "/museums/:m/records" with every value encoded; a missing or empty query value is left out. */
export function path(parts: readonly string[], query: Record<string, string | number | boolean | null | undefined> = {}): string {
  const q = new URLSearchParams()
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null && v !== '' && v !== false) q.set(k, String(v))
  const s = q.toString()
  return '/' + parts.map(encodeURIComponent).join('/') + (s ? '?' + s : '')
}

export const words = (e: unknown): string => (e instanceof Error && e.message ? e.message : 'Something went wrong. Try again in a moment.')
