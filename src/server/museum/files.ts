/** The museum's library of files: rows in the shared `media`, bytes in its own store. */
import 'server-only'
import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import path from 'node:path'
import { BASE } from '@/shared/base'
import type { FileAnswer, FileNote, FileOptions, FileRow, Files as FilePage, FileUse, MadeBy, UploadTicket } from '@/shared/types'
import type { Call } from '../api/call'
import { markOf } from '../auth/seal'
import { json, nowIso, type Db, type Param, type Q } from '../db'
import { bad, clash, HttpError, notFound, notReady } from '../errors'
import { toBin } from './bin'
import { actorOf, log, studioLog, type Actor } from './log'
import { fromOf, named, orderOf } from './order'
import type { MuseumInfo } from './registry'
import { titleOf } from './paths'
import { onShow, hasReleases } from './release'
import { isWhatItSays } from './sniff'
import { filesOf } from './storage'
import { exhibitionOf, readAll } from './stores'

const FOLDERS = ['artworks', 'models', 'videos', 'audio', 'textures']
const TYPES: Record<string, [mime: string, folder: string]> = {
  '.jpg': ['image/jpeg', 'artworks'], '.jpeg': ['image/jpeg', 'artworks'], '.png': ['image/png', 'artworks'], '.webp': ['image/webp', 'artworks'],
  '.glb': ['model/gltf-binary', 'models'], '.gltf': ['model/gltf+json', 'models'], '.mp4': ['video/mp4', 'videos'], '.webm': ['video/webm', 'videos'],
  '.mp3': ['audio/mpeg', 'audio'], '.ogg': ['audio/ogg', 'audio'], '.wav': ['audio/wav', 'audio'], '.m4a': ['audio/mp4', 'audio'],
}
const MAX = 500 * 1024 * 1024
const KEY = new RegExp(`^(${FOLDERS.join('|')})/([a-z0-9-]{1,60}-[0-9a-f]{8}(?:[0-9a-f]{24})?(${Object.keys(TYPES).map((e) => `\\${e}`).join('|')}))$`)
const KIND: Record<string, string> = {
  image: "(mime LIKE 'image/%' OR folder = 'deepzoom')", model: "mime LIKE 'model/%'", video: "mime LIKE 'video/%'", audio: "mime LIKE 'audio/%'",
  other: "NOT (mime LIKE 'image/%' OR mime LIKE 'model/%' OR mime LIKE 'video/%' OR mime LIKE 'audio/%' OR folder = 'deepzoom')",
}
interface Row { id: string; folder: string; stored_name: string; filename: string; mime: string; size: number; created_at: string }

const store = (m: string) => filesOf(m) ?? notReady('The place for this museum’s files is not set up here.')
const slug = (name: string) => name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '') || 'file'
const NOTES = 'files'
async function notes(q: Q, m: string, ids: string[]): Promise<Map<string, FileNote>> {
  if (!ids.length) return new Map()
  return new Map((await q.query<{ key: string; json: FileNote }>(`SELECT key, json FROM sd_values WHERE museum = $1 AND scope = $2 AND key IN (${ids.map((_, i) => `$${i + 3}`).join(', ')})`, [m, NOTES, ...ids])).map((r) => [r.key, r.json]))
}
const toRow = (m: string, r: Row, note?: FileNote): FileRow => ({ id: r.id, url: filesOf(m)?.urlOf(`${r.folder}/${r.stored_name}`) ?? '', name: r.filename, folder: r.folder, mime: r.mime, size: Number(r.size), at: r.created_at, note: note ?? null })

/** Of files a machine made: which, and who took it since. */
export async function madeOf(q: Q, m: string, ids: string[]): Promise<Map<string, MadeBy>> {
  if (!ids.length) return new Map()
  const rows = await q.query<{ file: string; how: MadeBy['how']; service: MadeBy['service']; model: string; voice_name: string | null; at: string; taken: string | null }>(
    `SELECT d.*, (SELECT x.decided_by FROM sd_changes x WHERE x.museum = d.museum AND x.job = d.job AND x.state IN ('draft', 'published') AND x.after::text LIKE '%' || f.stored_name || '%' ORDER BY x.id DESC LIMIT 1) AS taken
     FROM sd_made d JOIN media f ON f.id = d.file AND f.site = d.museum WHERE d.museum = $1 AND d.file IN (${ids.map((_, i) => `$${i + 2}`).join(', ')})`, [m, ...ids])
  return new Map(rows.map((r) => [r.file, { how: r.how, service: r.service, model: r.model, voice: r.voice_name, at: r.at, taken: r.taken }]))
}
/** A sound that was made here, into the library. `also` is kept with it, or nothing is. Answers its id. */
export async function keepSound(db: Db, m: MuseumInfo, a: Actor, name: string, sound: Buffer, also: (q: Q, id: string) => Promise<unknown>): Promise<string> {
  const stored = `${slug(name.replace(/\.mp3$/, ''))}-${randomBytes(4).toString('hex')}.mp3`, f = store(m.id), id = randomUUID()
  await f.write(`audio/${stored}`, sound, 'audio/mpeg')
  try {
    await db.tx(async (q) => {
      await q.run('INSERT INTO media (id, folder, stored_name, filename, mime, size, created_at, site) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)', [id, 'audio', stored, name.slice(0, 255), 'audio/mpeg', sound.length, nowIso(), m.id])
      await studioLog(q, m.id, a, { action: 'media.upload', kind: 'media', id, line: `Uploaded “${name}” to audio` })
      await log(q, m.id, a, 'file', `Added the file “${name}”`, { kind: 'file', id })
      await also(q, id)
    })
  } catch (e) { await f.remove(`audio/${stored}`); throw e }
  return id
}

export async function options(c: Call): Promise<FileOptions> {
  const ready = !!filesOf(c.museum.id)
  return { ready, why: ready ? null : 'The place for this museum’s files is not set up here.', maxBytes: MAX, folders: FOLDERS, extensions: Object.keys(TYPES) }
}

export async function list(c: Call): Promise<FilePage> {
  const p = c.url.searchParams, limit = Math.min(200, Math.max(1, Number(p.get('limit')) || 60)), params: Param[] = [c.museum.id], where = ['site = $1']
  const and = (sql: string, ...v: Param[]) => { where.push(sql.replace(/\?/g, () => { params.push(v.shift()!); return `$${params.length}` })) }
  const kind = p.get('kind'), q = (p.get('q') ?? '').trim().toLowerCase().slice(0, 100)
  if (kind) and(Object.hasOwn(KIND, kind) ? KIND[kind] : bad(`“kind” is one of ${Object.keys(KIND).join(', ')}.`, 'kind'))
  if (p.get('folder')) and('folder = ?', p.get('folder'))
  if (q) and("lower(filename) LIKE ? ESCAPE '\\'", `%${q.replace(/[\\%_]/g, '\\$&')}%`)
  if (p.get('unused') === '1') { const ids = await unusedOf(c.db, c.museum); and('id IN (SELECT jsonb_array_elements_text(?::jsonb))', json(ids)) }
  const order = orderOf(p, { name: named('filename'), made: 'created_at', size: 'size', kind: 'mime' }, 'created_at DESC, id DESC'), from = order ? fromOf(p) : 0
  const total = (await c.db.one<{ n: number }>(`SELECT count(*) AS n FROM media WHERE ${where.join(' AND ')}`, params))!.n
  if (p.get('cursor') && !order) {
    const [at, id] = Buffer.from(p.get('cursor')!, 'base64url').toString().split(' ')
    if (!id || Number.isNaN(Date.parse(at))) return bad('That page cannot be found.', 'cursor')
    and('(created_at, id) < (?::timestamptz, ?)', at, id)
  }
  const rows = await c.db.query<Row>(`SELECT * FROM media WHERE ${where.join(' AND ')} ORDER BY ${order ?? 'created_at DESC, id DESC'} LIMIT ${limit + 1} OFFSET ${from}`, params), page = rows.slice(0, limit), ids = page.map((r) => r.id), n = await notes(c.db, c.museum.id, ids), made = await madeOf(c.db, c.museum.id, ids), last = page.at(-1)
  return { items: page.map((r) => ({ ...toRow(c.museum.id, r, n.get(r.id)), ...(made.has(r.id) ? { made: made.get(r.id) } : {}) })), next: rows.length > limit && last ? (order ? String(from + limit) : Buffer.from(`${last.created_at} ${last.id}`).toString('base64url')) : null, total }
}

/** Every text in `v` that names the file, with its place. */
function find(v: unknown, needle: string, at = '', out: string[] = []): string[] {
  if (typeof v === 'string') { if (v.includes(needle)) out.push(at) }
  else if (Array.isArray(v)) v.forEach((x, i) => find(x, needle, `${at}[${i}]`, out))
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) find(x, needle, at ? `${at}.${k}` : k, out)
  return out
}
export const needleOf = (r: Row) => (r.folder === 'deepzoom' ? `deepzoom/${r.stored_name.split('/')[0]}/` : `${r.folder}/${r.stored_name}`)
export async function usesOf(q: Q, m: MuseumInfo, r: Row): Promise<{ uses: FileUse[]; shown: boolean; waiting: boolean }> {
  const needle = needleOf(r), uses: FileUse[] = []
  let shown = false
  const all = await q.query<{ id: string }>('SELECT id FROM exhibitions WHERE site = $1 ORDER BY is_default DESC, sort', [m.id])
  for (const t of m.manifest?.types ?? []) for (const ex of t.of === 'exhibition' ? all.map((x) => x.id) : [null]) for (const s of await readAll(q, m, t, ex)) {
    for (const field of new Set([...find(s.item, needle), ...find(s.live, needle)])) uses.push({ type: t.id, id: s.id, title: titleOf(t, s.item, s.id), exhibition: ex, field })
    if (t.shows === 'own' ? find(s.live, needle).length : t.shows !== 'release' && find(s.item, needle).length) shown = true
  }
  if (hasReleases(m)) for (const x of all) if (find((await onShow(q, m, x.id)).content, needle).length) shown = true
  const waiting = !!(await q.one("SELECT 1 FROM sd_changes WHERE museum = $1 AND state IN ('draft', 'proposed') AND strpos(after::text, $2) > 0 LIMIT 1", [m.id, needle]))
  return { uses, shown, waiting }
}
/** The files that nothing names: no record as it is or as visitors see it, no change that waits, no setting, no walk, nothing in the bin. A museum's own program may still name one. */
async function unusedOf(q: Q, m: MuseumInfo): Promise<string[]> {
  const texts = new Set<string>(), keep = (v: unknown): void => { if (typeof v === 'string') { if (v.includes('/')) texts.add(v) } else if (v && typeof v === 'object') for (const x of Object.values(v)) keep(x) }
  const all = await q.query<{ id: string }>('SELECT id FROM exhibitions WHERE site = $1', [m.id])
  for (const t of m.manifest?.types ?? []) for (const ex of t.of === 'exhibition' ? all.map((x) => x.id) : [null]) for (const s of await readAll(q, m, t, ex)) { keep(s.item); keep(s.live) }
  if (hasReleases(m)) for (const x of all) keep((await onShow(q, m, x.id)).content)
  for (const sql of ["SELECT after AS v FROM sd_changes WHERE museum = $1 AND state IN ('draft', 'proposed')", `SELECT json AS v FROM sd_values WHERE museum = $1 AND scope <> '${NOTES}'`, 'SELECT to_jsonb(w) AS v FROM sd_walks w WHERE museum = $1', "SELECT holds AS v FROM sd_bin WHERE museum = $1 AND kind <> 'file'"]) for (const r of await q.query<{ v: unknown }>(sql, [m.id])) keep(r.v)
  const text = [...texts].join('\n')
  return (await q.query<Row>('SELECT * FROM media WHERE site = $1', [m.id])).filter((r) => !text.includes(needleOf(r))).map((r) => r.id)
}
const one = async (c: Call) => (await c.db.one<Row>('SELECT * FROM media WHERE site = $1 AND id = $2', [c.museum.id, c.params.id])) ?? notFound('There is no such file.')

export async function get(c: Call): Promise<FileAnswer> {
  const r = await one(c), { uses, shown } = await usesOf(c.db, c.museum, r), made = (await madeOf(c.db, c.museum.id, [r.id])).get(r.id)
  return { ...toRow(c.museum.id, r, (await notes(c.db, c.museum.id, [r.id])).get(r.id)), ...(made ? { made } : {}), uses, shown }
}

/** An upload under way belongs to one person in one museum: the end of its name says whose it is, and only this server can write that. */
const whose = (c: Call, folder: string, stem: string) => markOf('upload', c.museum.id, c.who.person.id, folder, stem)
const isTheirs = (c: Call, folder: string, stored: string) => { const [, stem, mark] = /^(.+-[0-9a-f]{8})([0-9a-f]{24})\.\w+$/.exec(stored) ?? []; return !!mark && timingSafeEqual(Buffer.from(mark), Buffer.from(whose(c, folder, stem))) }
/** Where to send the bytes. */
export async function start(c: Call): Promise<UploadTicket> {
  const b = await c.json(), name = typeof b.name === 'string' ? b.name : '', ext = path.extname(name).toLowerCase(), t = Object.hasOwn(TYPES, ext) ? TYPES[ext] : undefined, size = Number(b.size)
  if (!t) throw new HttpError(415, 'bad_request', `Files may be ${Object.keys(TYPES).map((e) => e.slice(1)).join(', ')}.`, { field: 'name' })
  if (!Number.isFinite(size) || size <= 0) return bad('How big is it?', 'size')
  if (size > MAX) throw new HttpError(413, 'bad_request', 'That file is over 500 MB.', { field: 'size' })
  const folder = b.folder === undefined || b.folder === '' ? t[1] : FOLDERS.includes(b.folder as string) ? (b.folder as string) : bad(`A folder is one of ${FOLDERS.join(', ')}.`, 'folder')
  const stem = `${slug(path.basename(name, path.extname(name)))}-${randomBytes(4).toString('hex')}`
  return store(c.museum.id).ticket(`${folder}/${stem}${whose(c, folder, stem)}${ext}`, t[0], b.strict === true ? { size } : undefined)
}

/** SHA-256 in base64url, read in pieces: a film does not fit into the memory. */
async function digestOf(f: ReturnType<typeof store>, key: string, size: number): Promise<string> {
  const h = createHash('sha256'), PIECE = 16 * 1024 * 1024
  for (let i = 0; i < size; i += PIECE) h.update((await f.range(key, i, Math.min(size, i + PIECE) - 1)) ?? bad('The file did not arrive. Please try again.', 'key'))
  return h.digest('base64url')
}

/** The bytes have arrived: now the museum has the file. */
export async function done(c: Call): Promise<FileRow> {
  const b = await c.json(), key = String(b.key ?? ''), m = KEY.exec(key), name = typeof b.name === 'string' && b.name.trim() ? b.name.trim().slice(0, 255) : bad('What is it called?', 'name')
  if (!m) return bad('That is not a place for a file.', 'key')
  if (await c.db.one('SELECT 1 FROM media WHERE folder = $1 AND stored_name = $2 AND site = $3', [m[1], m[2], c.museum.id])) return clash('That file is here already.')
  // its bytes lie where they were until an owner removes it for good
  if (await c.db.one(`SELECT 1 FROM sd_bin WHERE museum = $1 AND kind = 'file' AND holds->0->'rows'->0->>'folder' = $2 AND holds->0->'rows'->0->>'stored_name' = $3`, [c.museum.id, m[1], m[2]])) return clash('That file lies in the bin. Put it back from there.')
  if (!isTheirs(c, m[1], m[2])) throw new HttpError(403, 'not_allowed', 'This upload was begun by somebody else, or not here. Please choose the file again.', { field: 'key' })
  // whoever uploaded it may still send other bytes to the same place for a while: it is looked at where nobody else can write
  const f = store(c.museum.id), last = m[2].replace(/[0-9a-f]{32}(\.\w+)$/, `${randomBytes(4).toString('hex')}$1`), at = `${m[1]}/${last}`
  if (!(await f.move(key, at))) return bad('The file did not arrive. Please try again.', 'key')
  const size = (await f.size(at)) ?? bad('The file did not arrive. Please try again.', 'key')
  // before anything reads it
  if (size > MAX) { await f.remove(at); throw new HttpError(413, 'bad_request', 'That file is over 500 MB.') }
  // what an agent's program said of it beforehand: another file is not taken in its place
  if (b.size !== undefined && b.size !== size) { await f.remove(at); return bad(`${size} bytes arrived and not ${String(b.size)}. Please send it again.`, 'size') }
  if (b.sha256 !== undefined && b.sha256 !== (await digestOf(f, at, size))) { await f.remove(at); return bad('Other bytes arrived than were announced. Please send it again.', 'sha256') }
  if (!(await isWhatItSays(f, at, m[3], size))) { await f.remove(at); throw new HttpError(415, 'bad_request', `This is not a ${m[3].slice(1).toUpperCase()} file, although its name says so. Save it again in that format.`, { field: 'name' }) }
  const row: Row = { id: randomUUID(), folder: m[1], stored_name: last, filename: name, mime: TYPES[m[3]][0], size, created_at: nowIso() }, a = actorOf(c.who, c.museum.id)
  await c.db.tx(async (q) => {
    await q.run('INSERT INTO media (id, folder, stored_name, filename, mime, size, created_at, site) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)', [row.id, row.folder, row.stored_name, row.filename, row.mime, row.size, row.created_at, c.museum.id])
    await studioLog(q, c.museum.id, a, { action: 'media.upload', kind: 'media', id: row.id, line: `Uploaded “${name}” to ${row.folder}` })
    await log(q, c.museum.id, a, 'file', `Added the file “${name}”`, { kind: 'file', id: row.id })
  })
  c.status = 201
  return toRow(c.museum.id, row)
}

export async function note(c: Call): Promise<FileRow> {
  const r = await one(c), b = await c.json(), was = (await notes(c.db, c.museum.id, [r.id])).get(r.id) ?? { licence: '', credit: '', description: '', focus: null }
  const text = (k: 'licence' | 'credit' | 'description') => (b[k] === undefined ? was[k] : typeof b[k] === 'string' ? (b[k] as string).trim().slice(0, 2000) : bad('That is not a text.', k))
  // visitors see it, so it is a value (pictures.focus) that is drafted and published; what older notes hold stays, to begin with
  const focus = b.focus === undefined || JSON.stringify(b.focus) === JSON.stringify(was.focus) ? was.focus : bad('The most important place is changed with a draft: “pictures.focus”, at work:files/<name of the file>.', 'focus')
  const now: FileNote = { licence: text('licence'), credit: text('credit'), description: text('description'), focus }
  await c.db.run('INSERT INTO sd_values (museum, scope, key, json, updated_by, updated_at) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (museum, scope, key) DO UPDATE SET json = excluded.json, updated_by = excluded.updated_by, updated_at = excluded.updated_at', [c.museum.id, NOTES, r.id, json(now), c.who.person.email, nowIso()])
  return toRow(c.museum.id, r, now)
}

/** Into the bin. Its bytes stay where they are until an owner removes it for good. */
export async function remove(c: Call): Promise<{ ok: true }> {
  const r = await one(c), { uses, shown, waiting } = await usesOf(c.db, c.museum, r), a = actorOf(c.who, c.museum.id), m = c.museum.id
  if (shown) return clash('Visitors are looking at this now. Publish the museum without it first.')
  if (waiting) return clash('A change that waits uses this file. Publish it or take it back first.')
  // for a connection the rule is stricter: a person weighs what loses its picture
  if (c.who.agent && uses.length) return clash(`“${uses[0].title}” uses this file. A person decides about it.`)
  await c.db.tx(async (q) => {
    await toBin(q, m, a, { kind: 'file', item: r.id, title: r.filename, says: r.folder === 'deepzoom' ? 'With all its tiles.' : '' }, [['id = $1 AND site = $2', [r.id, m]], ['museum = $1 AND scope = $2 AND key = $3', [m, NOTES, r.id]]])
    await studioLog(q, m, a, { action: 'media.delete', kind: 'media', id: r.id, line: `Deleted “${r.filename}” from the media library` })
    await log(q, m, a, 'file-delete', `Put the file “${r.filename}” in the bin`, { kind: 'file', id: r.id })
  })
  return { ok: true }
}

const keyOf = (c: Call) => { const key = `${c.params.folder}/${c.params.name}`; return KEY.test(key) && !config_(c) ? key : notFound() }
/** Only where files lie in a folder of this computer; elsewhere the browser and the store talk to each other. */
const config_ = (c: Call) => !filesOf(c.museum.id)?.urlOf('').startsWith(`${BASE}/`)
export async function bytes(c: Call): Promise<Response> {
  const key = keyOf(c), b = await store(c.museum.id).read(key)
  if (!b) return notFound('There is no such file.')
  const size = b.length, r = /^bytes=(\d+)-(\d*)$/.exec(c.req.headers.get('range') ?? ''), from = r ? Number(r[1]) : 0, to = r && r[2] ? Math.min(Number(r[2]), size - 1) : size - 1
  if (from > to) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } })
  return new Response(new Uint8Array(b.subarray(from, to + 1)), { status: r ? 206 : 200, headers: { 'content-type': TYPES[path.extname(key)][0], 'accept-ranges': 'bytes', 'cache-control': 'private, max-age=3600', 'x-content-type-options': 'nosniff', ...(r ? { 'content-range': `bytes ${from}-${to}/${size}` } : {}) } })
}
export async function putBytes(c: Call): Promise<{ ok: true }> {
  const key = keyOf(c), chunks: Uint8Array[] = []
  let n = 0
  for await (const x of (c.req.body ?? []) as AsyncIterable<Uint8Array>) { n += x.byteLength; if (n > MAX) throw new HttpError(413, 'bad_request', 'That file is over 500 MB.'); chunks.push(x) }
  if (!isTheirs(c, c.params.folder, c.params.name)) throw new HttpError(403, 'not_allowed', 'This upload was begun by somebody else, or not here.')
  const f = store(c.museum.id)
  if ((await f.size(key)) !== null) return clash('That file is here already.')
  await f.write(key, Buffer.concat(chunks), TYPES[path.extname(key)][0])
  return { ok: true }
}
/** For the first exhibition when none is named. */
export const homeOf = async (c: Call) => (await exhibitionOf(c.db, c.museum.id, c.url.searchParams.get('exhibition'))).id
