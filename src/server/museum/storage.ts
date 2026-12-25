/** Where a museum's files lie: its own part of the bucket, with the same keys its own server uses; on this computer a folder. */
import 'server-only'
import { CopyObjectCommand, DeleteObjectCommand, DeleteObjectsCommand, GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import fs from 'node:fs/promises'
import path from 'node:path'
import { BASE } from '@/shared/base'
import type { UploadTicket } from '@/shared/types'
import { config } from '../config'

export interface Files {
  read(key: string): Promise<Buffer | null>
  /** Bytes `from` to `to`, both counted in. */
  range(key: string, from: number, to: number): Promise<Buffer | null>
  write(key: string, bytes: Buffer, mime: string): Promise<void>
  /** To another place; false: there was nothing. */
  move(from: string, to: string): Promise<boolean>
  remove(key: string): Promise<void>
  /** In this order. Throws when one stayed. */
  removeAll(keys: string[]): Promise<void>
  size(key: string): Promise<number | null>
  urlOf(key: string): string
  /** `strict`: for bytes that come from a program we do not know: exactly this many, once, within 25 minutes. */
  ticket(key: string, mime: string, strict?: { size: number }): Promise<UploadTicket>
  /** An address of the store itself that gives this one file for so many seconds. Not where files lie on this computer. */
  link?(key: string, name: string, seconds: number): Promise<string>
}
const CACHE = 'public, max-age=31536000, immutable'
const encode = (key: string) => key.split('/').map(encodeURIComponent).join('/')
const FIFTEEN = 15 * 60, TWENTY_FIVE = 25 * 60

function local(museum: string): Files {
  const root = path.resolve(/* turbopackIgnore: true */ config.dataDir, 'files', museum)
  const at = (key: string) => { const p = path.resolve(root, key); if (!p.startsWith(root + path.sep)) throw new Error('not a key'); return p }
  const urlOf = (key: string) => `${BASE}/api/museums/${museum}/files/bytes/${encode(key)}`
  return {
    read: (k) => fs.readFile(at(k)).catch(() => null),
    range: async (k, a, b) => { const f = await fs.open(at(k)).catch(() => null); if (!f) return null; try { const r = await f.read(Buffer.alloc(b - a + 1), 0, b - a + 1, a); return r.buffer.subarray(0, r.bytesRead) } finally { await f.close() } },
    async write(k, b) { await fs.mkdir(path.dirname(at(k)), { recursive: true }); await fs.writeFile(at(k), b, { flag: 'wx' }) },
    move: (a, b) => fs.rename(at(a), at(b)).then(() => true, (e: { code?: string }) => { if (e.code === 'ENOENT') return false; throw e }),
    remove: (k) => fs.rm(at(k), { force: true }),
    async removeAll(keys) { for (const k of keys) await fs.rm(at(k), { force: true }) },
    size: (k) => fs.stat(at(k)).then((s) => s.size, () => null),
    urlOf,
    ticket: async (key, mime) => ({ url: urlOf(key), method: 'PUT', headers: { 'Content-Type': mime }, key, expiresIn: FIFTEEN }),
  }
}

const clients = new Map<string, S3Client>()
function s3(o: NonNullable<ReturnType<typeof config.files>>): Files {
  const id = `${o.region} ${o.endpoint}`
  let client = clients.get(id)
  if (!client) { client = new S3Client({ region: o.region, ...(o.endpoint ? { endpoint: o.endpoint, forcePathStyle: true } : {}), requestChecksumCalculation: 'WHEN_REQUIRED', responseChecksumValidation: 'WHEN_REQUIRED' }); clients.set(id, client) }
  const s = client, at = (key: string) => { if (key.includes('..') || key.startsWith('/')) throw new Error('not a key'); return { Bucket: o.bucket, Key: o.prefix + key } }
  const gone = (e: unknown) => { const n = (e as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode; if (n === 404 || n === 403) return null; throw e }
  return {
    read: (k) => s.send(new GetObjectCommand(at(k))).then(async (r) => (r.Body ? Buffer.from(await r.Body.transformToByteArray()) : null), gone),
    range: (k, a, b) => s.send(new GetObjectCommand({ ...at(k), Range: `bytes=${a}-${b}` })).then(async (r) => (r.Body ? Buffer.from(await r.Body.transformToByteArray()) : null), gone),
    write: async (k, b, mime) => { await s.send(new PutObjectCommand({ ...at(k), Body: b, ContentType: mime, CacheControl: CACHE })) },
    // the store copies by itself, with the kind of file and how long it is kept
    move: async (a, b) => { const r = await s.send(new CopyObjectCommand({ ...at(b), CopySource: `${o.bucket}/${encode(at(a).Key)}` })).catch(gone); if (r) await s.send(new DeleteObjectCommand(at(a))); return !!r },
    remove: async (k) => { await s.send(new DeleteObjectCommand(at(k))) },
    async removeAll(keys) {
      for (let i = 0; i < keys.length; i += 1000) {
        const r = await s.send(new DeleteObjectsCommand({ Bucket: o.bucket, Delete: { Objects: keys.slice(i, i + 1000).map((k) => ({ Key: at(k).Key })), Quiet: true } }))
        if (r.Errors?.length) throw Object.assign(new Error('some files stayed'), { code: r.Errors[0].Code })
      }
    },
    size: (k) => s.send(new HeadObjectCommand(at(k))).then((r) => Number(r.ContentLength ?? 0), gone),
    urlOf: (k) => `${o.publicBase}/${encode(o.prefix + k)}`,
    // the browser sends the bytes straight to the store: they never pass through here
    link: (k, name, seconds) => getSignedUrl(s, new GetObjectCommand({ ...at(k), ResponseContentDisposition: `attachment; filename="${name.replace(/[^\w.-]+/g, '-')}"`, ResponseCacheControl: 'private, no-transform' }), { expiresIn: seconds }),
    ticket: async (key, mime, strict) => strict ? {
      // the store itself refuses another size, and a second time
      url: await getSignedUrl(s, new PutObjectCommand({ ...at(key), ContentType: mime, CacheControl: CACHE, ContentLength: strict.size, IfNoneMatch: '*' }), { expiresIn: TWENTY_FIVE, signableHeaders: new Set(['content-type', 'cache-control', 'content-length', 'if-none-match']), unhoistableHeaders: new Set(['if-none-match']) }),
      method: 'PUT' as const, headers: { 'Content-Type': mime, 'Cache-Control': CACHE, 'If-None-Match': '*' } as Record<string, string>, key, expiresIn: TWENTY_FIVE,
    } : ({
      url: await getSignedUrl(s, new PutObjectCommand({ ...at(key), ContentType: mime, CacheControl: CACHE }), { expiresIn: FIFTEEN, signableHeaders: new Set(['content-type', 'cache-control']) }),
      method: 'PUT', headers: { 'Content-Type': mime, 'Cache-Control': CACHE }, key, expiresIn: FIFTEEN,
    }),
  }
}

let made: ((museum: string) => Files | null) | undefined
/** Tests put their own in. */
export const setFiles = (f: typeof made) => { made = f }
/** null: this museum's store is not set up here. */
export function filesOf(museum: string): Files | null {
  if (made) return made(museum)
  const o = config.files(museum)
  return o ? s3(o) : (config.production && !config.local) || config.databaseUrl ? null : local(museum)
}
