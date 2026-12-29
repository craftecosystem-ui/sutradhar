/**
 * Files between a person, their agent and a museum, besides the library's own way (museum/files.ts):
 *   drops    an agent asks for a file; the person opens the page, puts it there with their own right, and the agent hears of it
 *   exports  records, texts for translators or a file of the library, as they were at that moment, for the person who asked
 * An export has two doors: the page, which asks for the person's sign-in, and a word in an address for the program that fetches it.
 */
import 'server-only'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { BASE } from '@/shared/base'
import type { ContentType, Item } from '@/shared/manifest'
import type { Drop, Export, ExportBody, FileRow, RecordRow } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { mayStillBe } from '../auth/access'
import { hashOf } from '../auth/session'
import { config } from '../config'
import { nowIso, type Db } from '../db'
import { bad, clash, HttpError, notFound } from '../errors'
import * as files from '../museum/files'
import { log } from '../museum/log'
import { goneOf } from '../museum/consent'
import { getAt } from '../museum/paths'
import { listRecords } from '../museum/records'
import { findMuseum, lookOnly } from '../museum/registry'
import { filesOf } from '../museum/storage'
import { translated, wordsOf } from './kit/words'

const HOUR = 3600, later = (seconds: number) => new Date(Date.now() + seconds * 1000).toISOString()
/** Sutradhar's own address: what is opened later must not lie at a museum's. */
export const homeOf = (c: Pick<Call, 'url'>) => (config.address || c.url.origin) + BASE
const text = (v: unknown, field: string, max: number) => (v === undefined || v === null || v === '' ? null : typeof v === 'string' && v.length <= max ? v.trim() : bad(`A text of at most ${max} letters.`, field))
/** Not for ever and not without end: each lies in the database. */
async function few(c: Call, table: 'sd_drops' | 'sd_exports', most: number) {
  const n = (await c.db.one<{ n: number }>(`SELECT count(*) AS n FROM ${table} WHERE person = $1 AND at > $2`, [c.who.person.id, later(-HOUR)]))!.n
  if (n >= most) throw new HttpError(429, 'too_many', `At most ${most} in an hour. Please wait.`)
}

/* ------------------------------------------------------------------ drops */
interface DropRow { id: string; museum: string; person: string; agent: string; what: string; name: string | null; kind: string | null; file: string | null; ends: string }
const KINDS: Record<string, string[]> = { image: ['.jpg', '.jpeg', '.png', '.webp'], model: ['.glb', '.gltf'], video: ['.mp4', '.webm'], audio: ['.mp3', '.ogg', '.wav', '.m4a'] }
async function toDrop(c: Call, r: DropRow): Promise<Drop> {
  const m = await findMuseum(c.db, r.museum)
  return { id: r.id, museum: r.museum, museumName: m.name, agent: r.agent, what: r.what, name: r.name, accept: r.kind ? KINDS[r.kind] : Object.values(KINDS).flat(), state: r.file ? 'taken' : Date.parse(r.ends) < Date.now() ? 'ended' : 'open', file: r.file, ends: r.ends, link: `${homeOf(c)}/drop/${r.id}` }
}
const dropOf = async (c: Call) => (await c.db.one<DropRow>('SELECT * FROM sd_drops WHERE id = $1 AND person = $2', [c.params.id, c.who.person.id])) ?? notFound('There is no such question for a file.')
async function askFor(c: Call): Promise<Drop> {
  const b = await c.json(), kind = text(b.kind, 'kind', 20), row: DropRow = { id: randomBytes(16).toString('base64url'), museum: c.museum.id, person: c.who.person.id, agent: c.who.agent?.name ?? '', what: text(b.what, 'what', 500) ?? bad('Say what file is wanted.', 'what'), name: text(b.name, 'name', 200), kind: kind && !Object.hasOwn(KINDS, kind) ? bad(`“kind” is one of ${Object.keys(KINDS).join(', ')}.`, 'kind') : kind, file: null, ends: later(24 * HOUR) }
  if (!c.access.rights.includes('works')) throw new HttpError(403, 'not_allowed', 'The person’s role here does not include adding files, so the page would refuse it.')
  const shut = lookOnly(c.museum)
  if (shut) throw new HttpError(409, 'look_only', shut)
  await few(c, 'sd_drops', 30)
  await c.db.run('INSERT INTO sd_drops (id, museum, person, agent, what, name, kind, at, ends) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)', [row.id, row.museum, row.person, row.agent, row.what, row.name, row.kind, nowIso(), row.ends])
  c.status = 201
  return toDrop(c, row)
}
async function dropHere(c: Call): Promise<Drop & { row: FileRow | null }> {
  const r = await dropOf(c)
  if (r.museum !== c.museum.id) return notFound('There is no such question for a file.')
  const row = r.file ? await files.get({ ...c, params: { m: r.museum, id: r.file } }).catch(() => null) : null
  return { ...(await toDrop(c, r)), row }
}
/** The person has put the file into the library in the usual way; now the agent may know which it is. */
async function dropped(c: Call): Promise<Drop> {
  const r = await dropOf(c), b = await c.json(), id = text(b.file, 'file', 100) ?? bad('Which file?', 'file')
  if (r.museum !== c.museum.id) return notFound('There is no such question for a file.')
  if (!(await c.db.one('SELECT 1 FROM media WHERE site = $1 AND id = $2', [c.museum.id, id]))) return bad('There is no such file in this museum.', 'file')
  if (!(await c.db.run('UPDATE sd_drops SET file = $3 WHERE id = $1 AND person = $2 AND file IS NULL AND ends > $4', [r.id, c.who.person.id, id, nowIso()]))) return clash('This page was used already, or it is too old. The file is in the library all the same.')
  return toDrop(c, { ...r, file: id })
}

/* ------------------------------------------------------------------ exports */
const MOST = 20 * 1024 * 1024, KEPT = 200 * 1024 * 1024
interface ExportRow { id: string; museum: string; person: string; name: string; mime: string; size: number; digest: string | null; key: string | null; ends: string; word_ends: string }
const COLS = 'id, museum, person, name, mime, size, digest, key, ends, word_ends'
const show = (c: Call, r: ExportRow): Export => ({ id: r.id, museum: r.museum, name: r.name, mime: r.mime, size: Number(r.size), ends: r.ends, state: Date.parse(r.ends) < Date.now() ? 'ended' : 'ready', link: `${homeOf(c)}/get/${r.id}` })
/** A table for a spreadsheet. A text that a spreadsheet would take for a formula gets a mark in front, or somebody's words could run there. */
export function csv(rows: unknown[][]): string {
  const cell = (v: unknown) => { const s = v === null || v === undefined ? '' : typeof v === 'string' ? (/^[=+\-@\t\r]/.test(v) ? `'${v}` : v) : typeof v === 'object' ? JSON.stringify(v) : String(v); return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s }
  return `\ufeff${rows.map((r) => r.map(cell).join(',')).join('\r\n')}\r\n`
}
async function everything(c: Call, t: ContentType, room: string | null, exhibition: string | null): Promise<RecordRow[]> {
  const out: RecordRow[] = [], gone = await goneOf(c.db, c.museum.id)
  for (let cursor: string | null = '0'; cursor;) {
    const url = new URL(c.url)
    url.search = new URLSearchParams({ type: t.id, limit: '500', cursor, ...(room ? { room } : {}), ...(exhibition ? { exhibition } : {}) }).toString()
    const p = await listRecords({ ...c, url })
    // a file leaves the house: words that a maker took back are not in it, also while they still stand on the site
    out.push(...(gone ? p.items.map((i) => ({ ...i, title: gone.hide(i.title), item: gone.clean(i.item, { type: i.type, exhibition: i.exhibition, id: i.id }, 'note') })) : p.items)); cursor = p.next
  }
  return out
}
async function make(c: Call): Promise<Export & { digest: string | null; given: string }> {
  const b = (await c.json()) as unknown as ExportBody, man = c.museum.manifest ?? notFound('This museum has nothing to export yet.')
  if (!['records', 'texts', 'file'].includes(b.what)) return bad('“what” is one of records, texts, file.', 'what')
  await few(c, 'sd_exports', 60)
  // each lies for a day in the database all museums share; a file of the library lies in its store
  const kept = Number((await c.db.one<{ n: number }>('SELECT coalesce(sum(size), 0) AS n FROM sd_exports WHERE person = $1 AND key IS NULL AND ends > $2', [c.who.person.id, nowIso()]))!.n)
  if (kept >= KEPT) throw new HttpError(429, 'too_many', 'You have taken out 200 MB within a day, and that is still kept for you. Take it from there, or wait until tomorrow.')
  const day = nowIso().slice(0, 10), word = randomBytes(32).toString('base64url'), row: ExportRow & { bytes: Buffer | null } = { id: randomUUID(), museum: c.museum.id, person: c.who.person.id, name: '', mime: '', size: 0, digest: null, key: null, ends: later(24 * HOUR), word_ends: later(75 * 60), bytes: null }
  if (b.what === 'file') {
    const f = (await c.db.one<{ folder: string; stored_name: string; filename: string; mime: string }>('SELECT folder, stored_name, filename, mime FROM media WHERE site = $1 AND id = $2', [c.museum.id, text(b.id, 'id', 100) ?? bad('Which file?', 'id')])) ?? notFound('There is no such file.')
    if (f.folder === 'deepzoom') return bad('This is a picture in thousands of tiles. It cannot be given as one file.', 'id')
    const key = `${f.folder}/${f.stored_name}`, size = await filesOf(c.museum.id)?.size(key)
    if (!size) return notFound('The file is missing in the store.')
    Object.assign(row, { key, size, name: f.filename, mime: f.mime })
  } else {
    const format = b.format ?? 'csv'
    if (format !== 'csv' && format !== 'json') return bad('“format” is csv or json.', 'format')
    const room = text(b.room, 'room', 100), ex = text(b.exhibition, 'exhibition', 100), one = b.type === undefined ? null : (man.types.find((t) => t.id === b.type) ?? bad(`Kinds of record here: ${man.types.map((t) => t.id).join(', ')}.`, 'type'))
    let out: string
    if (b.what === 'records') {
      if (format === 'csv' && !one) return bad('A table holds one kind of record: say which `type`, or take format json.', 'type')
      const types = one ? [one] : man.types, all = (await Promise.all(types.map((t) => everything(c, t, room, ex)))).flat()
      if (format === 'json') out = JSON.stringify({ museum: c.museum.id, at: nowIso(), records: all.map((r) => ({ type: r.type, id: r.id, exhibition: r.exhibition, title: r.title, state: r.state, record: r.item })) }, null, 1)
      else {
        const paths = one!.fields.filter((f) => !/\[\]|\*|\{/.test(f.path)).map((f) => f.path)
        out = csv([['id', 'exhibition', 'state', ...paths], ...all.map((r) => [r.id, r.exhibition, r.state, ...paths.map((p) => getAt(r.item, p))])])
      }
      row.name = `${c.museum.id}-${one?.id ?? 'records'}-${day}.${format}`
    } else {
      const types = (one ? [one] : man.types).filter((t) => t.fields.some((f) => f.translations)), langs = [...new Set(types.flatMap((t) => t.fields.flatMap((f) => f.translations?.languages ?? [])))].sort(), want = b.langs?.length ? (Array.isArray(b.langs) && b.langs.every((l) => langs.includes(l)) ? b.langs : bad(`Languages here: ${langs.join(', ') || 'none'}.`, 'langs')) : langs
      if (!want.length) return bad('This museum keeps no translations in its records.', 'what')
      const lines = (await Promise.all(types.map(async (t) => (await everything(c, t, room, ex)).flatMap((r) => wordsOf(t, r.item as Item).map((w) => ({ type: t.id, id: r.id, title: r.title, field: w.label, path: w.path, english: w.english, ...Object.fromEntries(want.map((l) => [l, w.languages.includes(l) ? translated(r.item, w, l) : null])) })))))).flat().filter((x) => !b.missing || want.some((l) => (x as Record<string, unknown>)[l] === null))
      const head = ['type', 'id', 'title', 'field', 'path', 'english', ...want]
      out = format === 'json' ? JSON.stringify({ museum: c.museum.id, at: nowIso(), languages: want, texts: lines }, null, 1) : csv([head, ...lines.map((x) => head.map((h) => { const v = (x as Record<string, unknown>)[h]; return Array.isArray(v) ? v.join('\n') : v }))])
      row.name = `${c.museum.id}-texts-${want.length > 3 ? 'all' : want.join('-')}-${day}.${format}`
    }
    row.bytes = Buffer.from(out, 'utf8')
    if (row.bytes.length > MOST) throw new HttpError(413, 'bad_request', 'That is over 20 MB. Take one kind of record or one room.')
    Object.assign(row, { size: row.bytes.length, digest: createHash('sha256').update(row.bytes).digest('base64url'), mime: format === 'json' ? 'application/json' : 'text/csv' })
  }
  await c.db.run(`INSERT INTO sd_exports (${COLS}, word, at, bytes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, decode($13, 'base64'))`, [row.id, row.museum, row.person, row.name, row.mime, row.size, row.digest, row.key, row.ends, row.word_ends, hashOf(word), nowIso(), row.bytes?.toString('base64') ?? null])
  await log(c.db, c.museum.id, { id: c.who.person.id, email: c.who.person.email, agent: c.who.agent?.name ?? null }, 'export', `Took out “${row.name}”`, { kind: 'export', id: row.id })
  c.status = 201
  // a file of the library comes from the store itself, which can give it in parts
  const direct = row.key ? await filesOf(row.museum)?.link?.(row.key, row.name, 75 * 60) : undefined
  return { ...show(c, row), digest: row.digest, given: direct ?? `${homeOf(c)}/api/given/${word}` }
}
const mine = async (c: Call) => {
  const r = await c.db.one<ExportRow>(`SELECT ${COLS} FROM sd_exports WHERE id = $1 AND person = $2`, [c.params.id, c.who.person.id])
  return r && c.who.rights.in(r.museum).rights.includes('read') ? r : notFound('There is no such file for you. Ask for it once more.')
}
const quoted = (name: string) => `attachment; filename="${name.replace(/[^\w.-]+/g, '-')}"; filename*=UTF-8''${encodeURIComponent(name)}`
async function send(c: Call, r: ExportRow): Promise<Response> {
  if (Date.parse(r.ends) < Date.now()) return notFound('This file is no longer kept. Ask for it once more.')
  const all = r.key ? await filesOf(r.museum)?.read(r.key) : Buffer.from((await c.db.one<{ b: string }>("SELECT encode(bytes, 'base64') AS b FROM sd_exports WHERE id = $1", [r.id]))?.b ?? '', 'base64')
  if (!all?.length) return notFound('The file is missing.')
  const head: Record<string, string> = { 'content-type': r.mime, 'content-disposition': quoted(r.name), 'cache-control': 'private, no-store, no-transform', 'x-content-type-options': 'nosniff', 'accept-ranges': 'bytes', etag: `"${r.digest ?? r.id}"` }
  const m = /^bytes=(\d*)-(\d*)$/.exec(c.req.headers.get('range') ?? ''), size = all.length
  if (!m || (!m[1] && !m[2])) return new Response(stream(all), { headers: { ...head, 'content-length': String(size) } })
  const from = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2])), to = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1
  if (from > to || from >= size) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } })
  return new Response(stream(all.subarray(from, to + 1)), { status: 206, headers: { ...head, 'content-length': String(to - from + 1), 'content-range': `bytes ${from}-${to}/${size}` } })
}
/** In pieces: a server may refuse to send much at once. */
const stream = (b: Buffer) => { let i = 0; return new ReadableStream<Uint8Array>({ pull(x) { if (i >= b.length) return x.close(); x.enqueue(new Uint8Array(b.subarray(i, (i += 256 * 1024)))) } }) }
async function bytes(c: Call): Promise<Response> {
  const r = await mine(c), direct = r.key && Date.parse(r.ends) > Date.now() ? await filesOf(r.museum)?.link?.(r.key, r.name, 300) : undefined
  return direct ? new Response(null, { status: 302, headers: { location: direct, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } }) : send(c, r)
}
async function given(c: Call): Promise<Response> {
  const r = await c.db.one<ExportRow>(`SELECT ${COLS} FROM sd_exports WHERE word = $1 AND word_ends > $2`, [hashOf(c.params.word), nowIso()])
  // the word is enough only as long as its person may read that museum
  return r && (await mayStillBe(c.db, r.person, r.museum)) ? send(c, r) : notFound('This address has ended.')
}

/* ------------------------------------------------------------------ a small file inside the question */
const SMALL = 2.5 * 1024 * 1024
/** The same way as any other: a place in quarantine, the same looks at it, and only then the library. */
async function small(c: Call): Promise<FileRow> {
  const b = await c.json(4 * 1024 * 1024), data = typeof b.data === 'string' && /^[A-Za-z0-9+/\-_\s]+=*$/.test(b.data) ? Buffer.from(b.data, 'base64') : bad('“data” is the file as base64.', 'data')
  if (!data.length) return bad('The file is empty.', 'data')
  if (data.length > SMALL) throw new HttpError(413, 'bad_request', 'Inside a question a file may have 2.5 MB. For a larger one ask the person with ask_for_file.')
  const as = (body: Record<string, unknown>): Call => ({ ...c, json: async () => body }), t = await files.start(as({ name: b.name, size: data.length, folder: b.folder }))
  await filesOf(c.museum.id)!.write(t.key, data, t.headers['Content-Type'])
  const row = await files.done(as({ key: t.key, name: b.name, size: data.length }))
  c.status = 201
  return row
}

/** For the scheduler: what is over goes, and with it what was sent and never taken. */
export async function clearGiven(db: Db): Promise<number> {
  const now = nowIso()
  let n = await db.run('DELETE FROM sd_exports WHERE ends < $1', [now]) + await db.run('DELETE FROM sd_drops WHERE ends < $1', [later(-7 * 24 * HOUR)])
  for (const r of await db.query<{ hash: string; holds: { museum?: string; key?: string } }>('SELECT hash, holds FROM sd_once WHERE ends < $1 LIMIT 200', [now])) {
    if (r.holds.museum && r.holds.key && !config.lookOnly(r.holds.museum)) await filesOf(r.holds.museum)?.remove(r.holds.key).catch(() => undefined)
    n += await db.run('DELETE FROM sd_once WHERE hash = $1', [r.hash])
  }
  return n
}

export const giveRoutes: Route[] = [
  { method: 'POST', path: '/museums/:m/files/small', for: 'works', agents: 'draft', writes: 'files', run: small },
  { method: 'POST', path: '/museums/:m/drops', for: 'read', agents: 'propose', writes: 'drops', run: askFor },
  { method: 'GET', path: '/museums/:m/drops/:id', for: 'read', agents: 'read', writes: null, run: dropHere },
  { method: 'POST', path: '/museums/:m/drops/:id/file', for: 'works', agents: 'never', writes: 'drops', run: dropped },
  { method: 'GET', path: '/drops/:id', for: 'signed-in', agents: 'never', writes: null, run: async (c) => toDrop(c, await dropOf(c)) },
  // a copy for the person who asks, kept for a day; nothing of a museum changes, so a connection that may only look may ask for it
  { method: 'POST', path: '/museums/:m/exports', for: 'read', agents: 'read', writes: 'exports', run: make },
  { method: 'GET', path: '/exports/:id', for: 'signed-in', agents: 'never', writes: null, run: async (c) => show(c, await mine(c)) },
  { method: 'GET', path: '/exports/:id/bytes', for: 'signed-in', agents: 'never', writes: null, run: bytes },
  // open: the word in the address is the right to this one file, for an hour and a quarter
  { method: 'GET', path: '/given/:word', for: 'open', agents: 'never', writes: null, run: given },
]
