/**
 * Files in and out. Four ways in, as programs differ: `add_file` for a program that has the files extension of the protocol
 * (the bytes go to the store and never through the model), `start_upload` for one that can send bytes itself, `add_small_file`
 * for a few bytes inside the question, and `ask_for_file` for all others: the person puts it on a page. Out: always a page
 * that asks for the person's sign-in, and for a program with the extension the file itself.
 */
import 'server-only'
import type { Drop, Export, FileRow, UploadTicket } from '@/shared/types'
import { getDb } from '../../db'
import { giveWord, takeWord } from '../once'
import { FILES, filesOfCaller, OpenFirst, Protocol, SendFirst, WithDownload, type Caller } from './caller'
import { FILE } from './look'
import { at, B, e, MUSEUM, N, obj, oneOf, only, orNull, RECORD, refuse, Refused, S, text, yes, type Args, type Ask, type Tool } from './tool'

const BIGGEST = 200 * 1024 * 1024, HOUR = 3600
const ENDS: Record<string, string> = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'model/gltf-binary': '.glb', 'model/gltf+json': '.gltf', 'video/mp4': '.mp4', 'video/webm': '.webm', 'audio/mpeg': '.mp3', 'audio/ogg': '.ogg', 'audio/wav': '.wav', 'audio/mp4': '.m4a' }
const NOTES = { description: text('What it shows.', { maxLength: 2000 }), licence: text('Its licence.', { maxLength: 2000 }), credit: text('Whom to name.', { maxLength: 2000 }) }
const TAKES = 'JPG, PNG, WebP, GLB, glTF, MP4, WebM, MP3, OGG, WAV and M4A'
const DIGEST = { type: 'object', properties: { algorithm: { const: 'sha-256' }, value: { type: 'string' } }, required: ['algorithm', 'value'] }
interface Sent { id: string; name?: string; mimeType: string; size: number; digest: { algorithm: string; value: string }; data?: string }
interface Kept { museum: string; key: string; name: string; size: number; digest: string }

async function addFile(ask: Ask, a: Args, who: Caller): Promise<object> {
  const f = a.file as Sent, asked = { person: who.person, tool: 'add_file', args: a }
  if (who.state !== undefined) {
    // used up before anything is done with it: of two at once only one goes on
    const k = await takeWord<Kept>(await getDb(), who.state, asked)
    if (!k) throw new Protocol(-32602, 'This upload is not known, was used already, or is too old. Begin again without requestState.')
    const row = await ask<FileRow & object>('POST', at(a, '/files/done'), { key: k.key, name: k.name, size: k.size, sha256: k.digest })
    const { url: _u, ...said } = await noted(ask, a, row)
    return said
  }
  if (f.data !== undefined) return refuse('This tool takes no bytes inside the question. add_small_file does, up to 2.5 MB.', 'file.data')
  if (!f.size) return refuse('The file is empty.', 'file.size')
  if (f.size > BIGGEST) return refuse('The file is over 200 MB. The person can put it into the library in Sutradhar, up to 500 MB.', 'file.size')
  if (!/^[\w-]{43}$/.test(f.digest.value)) return refuse('“file.digest.value” is the SHA-256 of the bytes in base64url.', 'file.digest')
  if (!filesOfCaller(who).upload) throw new Protocol(-32021, 'This program cannot send files to a connector, so nothing was done. ask_for_file gives the person a page for it.', { requiredCapabilities: { extensions: { [FILES]: { upload: {} } } } })
  const given = String(a.name ?? f.name ?? 'file'), name = /\.\w{2,5}$/.test(given) ? given : given + (ENDS[f.mimeType] ?? '')
  const t = await ask<UploadTicket & object>('POST', at(a, '/files'), { name, size: f.size, ...only(a, ['folder']), strict: true })
  if (!/^https?:/.test(t.url)) return refuse('On this computer files have no store of their own, so a program cannot send one. ask_for_file works.')
  const state = await giveWord(await getDb(), asked, { museum: String(a.museum), key: t.key, name, size: f.size, digest: f.digest.value } satisfies Kept, HOUR)
  return new SendFirst(state, [{ fileId: f.id, url: t.url, headers: t.headers, credentials: 'omit', expiresAt: new Date(Date.now() + t.expiresIn * 1000).toISOString() }])
}
/** Licence and the rest, when they came with it. The file is in the library whether or not that worked. */
async function noted(ask: Ask, a: Args, row: FileRow & object): Promise<FileRow & object> {
  const n = only(a, Object.keys(NOTES))
  return Object.keys(n).length ? ask<FileRow & object>('PATCH', at(a, `/files/${e(row.id)}`), n).catch((x: unknown) => { if (x instanceof Refused) return row; throw x }) : row
}

const MADE = obj({ name: S, mime: S, size: N, delivered: { ...B, description: 'The program gets the file with this answer.' }, 'link?': { ...S, description: 'Where the person opens it, signed in to Sutradhar.' }, 'ends?': S, says: S })
async function out(ask: Ask, a: Args, who: Caller, body: object): Promise<object> {
  const x = await ask<Export & { digest: string | null; given: string }>('POST', at(a, '/exports'), body), said = { name: x.name, mime: x.mime, size: x.size }
  if (filesOfCaller(who).download && /^https?:/.test(x.given)) return new WithDownload({ ...said, delivered: true, says: `Offering ${x.name} for download.` }, { name: x.name, mimeType: x.mime, size: x.size, ...(x.digest ? { digest: { algorithm: 'sha-256' as const, value: x.digest } } : {}), url: x.given, credentials: 'omit' })
  return { ...said, delivered: false, link: x.link, ends: x.ends, says: 'No file came with this answer: this program cannot take one. The person who is connected opens `link` within a day, signed in to Sutradhar, and gets the file there.' }
}
const DROP = obj({ id: S, state: { ...S, description: '"open" until the person has put a file there, then "taken"; "ended" after a day.' }, link: { ...S, description: 'The page for the person who is connected.' }, ends: S, what: S, 'file?': orNull(FILE), 'person?': { ...S, description: '“opened” the page, “declined”, or “no answer”.' } })
const drop = (d: Drop & { row?: FileRow | null }) => ({ id: d.id, state: d.state, link: d.link, ends: d.ends, what: d.what, file: d.row ?? null })
/** A program that can show the person a link does so at once; any other hands the link on in its own words. */
async function askFor(ask: Ask, a: Args, who: Caller): Promise<object> {
  const asked = { person: who.person, tool: 'ask_for_file', args: a }
  if (who.state !== undefined) {
    const k = await takeWord<{ drop: string }>(await getDb(), who.state, asked)
    if (!k) throw new Protocol(-32602, 'This question is not known, was answered already, or is too old. see_asked_file says whether a file has come.')
    const said = (who.answers?.page as { action?: unknown } | undefined)?.action
    return { ...drop(await ask<Drop & { row: FileRow | null }>('GET', at(a, `/drops/${e(k.drop)}`))), person: said === 'accept' ? 'opened' : said === 'decline' ? 'declined' : 'no answer' }
  }
  const d = await ask<Drop & object>('POST', at(a, '/drops'), only(a, ['what', 'kind', 'name']))
  if (!who.links || !d.link.startsWith('https:')) return drop(d)
  return new OpenFirst(await giveWord(await getDb(), asked, { drop: d.id }, HOUR), d.link, `A file is wanted: ${d.what}`)
}
const FORMAT = oneOf('csv for a spreadsheet (when left out), or json.', ['csv', 'json'])
const IN = { changes: true, again: false }, OUT = { changes: false, again: true }

export const FILING: Tool[] = [
  { name: 'add_file', title: 'Add a file to the library', description: `Puts a file from the conversation into a museum’s library: ${TAKES}, up to 200 MB. The bytes are looked at; a file that is not what its name says is refused. No record uses it until a change is proposed that names it. For a program without file transfer: ask_for_file.`,
    input: { museum: MUSEUM, file: { type: 'object', description: `The file, up to 200 MB: ${TAKES}.`, 'x-mcp-file': { accept: Object.keys(ENDS), maxSize: BIGGEST }, properties: { id: { type: 'string', minLength: 1, maxLength: 128 }, name: { type: 'string' }, mimeType: { type: 'string' }, size: { type: 'integer', minimum: 0 }, digest: DIGEST, data: { type: 'string' } }, required: ['id', 'mimeType', 'size', 'digest'] }, name: text('What it is called in the library, with its ending.', { maxLength: 255 }), folder: text('A folder of the library; left out, the one for this kind of file.'), ...NOTES },
    required: ['museum', 'file'], scope: 'draft', outside: true, waits: true, routes: ['POST /museums/:m/files', 'POST /museums/:m/files/done', 'PATCH /museums/:m/files/:id'], does: IN, output: { ...FILE, required: (FILE.required as string[]).filter((k) => k !== 'url') }, run: addFile },
  { name: 'add_small_file', title: 'Add a small file', description: `Puts a file of up to 2.5 MB into the library, its bytes given in the call as base64. ${TAKES}. The bytes are looked at; a file that is not what its name says is refused.`, input: { museum: MUSEUM, name: text('Its name with its ending, for example "pot.jpg".', { maxLength: 255 }), data: text('The bytes as base64.'), folder: text('A folder of the library; left out, the one for this kind of file.'), ...NOTES }, required: ['museum', 'name', 'data'], scope: 'draft', outside: true, routes: ['POST /museums/:m/files/small', 'PATCH /museums/:m/files/:id'], does: IN, output: FILE,
    run: async (ask, a) => noted(ask, a, await ask<FileRow & object>('POST', at(a, '/files/small'), only(a, ['name', 'data', 'folder']))) },
  { name: 'ask_for_file', title: 'Ask the person for a file', description: 'Makes a page on Sutradhar where the person who is connected puts one file into the library, up to 500 MB. Gives the link for them; see_asked_file says whether it has come.', input: { museum: MUSEUM, what: text('What file is wanted and what for, in a sentence the person will read.', { maxLength: 500 }), kind: oneOf('Only this kind.', ['image', 'model', 'video', 'audio']), name: text('A name for it.', { maxLength: 200 }) }, required: ['museum', 'what'], scope: 'propose', outside: true, routes: ['POST /museums/:m/drops', 'GET /museums/:m/drops/:id'], waits: true, does: { changes: false, again: false }, output: DROP, run: askFor },
  { name: 'see_asked_file', title: 'Has the file come?', description: 'Whether the person has put the file on the page of ask_for_file, and which file of the library it is.', input: { museum: MUSEUM, id: text('`id` from ask_for_file.') }, required: ['museum', 'id'], scope: 'read', outside: true, routes: ['GET /museums/:m/drops/:id'], output: DROP, run: async (ask, a) => drop(await ask<Drop & { row: FileRow | null }>('GET', at(a, `/drops/${e(a.id)}`))) },
  { name: 'export_records', title: 'Records as a file', description: 'The records of a museum with the drafts in them, as a file: one kind of record as a table (csv), or any with everything they hold (json).', input: { museum: MUSEUM, type: text('The kind of record; needed for csv.'), room: text('Only this room.'), exhibition: RECORD.exhibition, format: FORMAT }, required: ['museum'], scope: 'read', outside: true, routes: ['POST /museums/:m/exports'], does: OUT, output: MADE, run: (ask, a, who) => out(ask, a, who, { what: 'records', ...only(a, ['type', 'room', 'exhibition', 'format']) }) },
  { name: 'export_texts', title: 'Texts for translators', description: 'Every text of a museum with its English and its translations, one line each, as a file for a translator. The column `path` says where a translation belongs.', input: { museum: MUSEUM, langs: { type: 'array', maxItems: 40, items: { type: 'string' }, description: 'Languages, for example ["hi", "ta"]; left out, all.' }, missing: yes('True: only texts that lack a translation.'), type: text('Only this kind of record.'), room: text('Only this room.'), exhibition: RECORD.exhibition, format: FORMAT }, required: ['museum'], scope: 'read', outside: true, routes: ['POST /museums/:m/exports'], does: OUT, output: MADE, run: (ask, a, who) => out(ask, a, who, { what: 'texts', ...only(a, ['langs', 'missing', 'type', 'room', 'exhibition', 'format']) }) },
  { name: 'get_file', title: 'A file of the library', description: 'Gives one file of the library as it is.', input: { museum: MUSEUM, id: text('The file, from find_files.') }, required: ['museum', 'id'], scope: 'read', outside: true, routes: ['POST /museums/:m/exports'], does: OUT, output: MADE, run: (ask, a, who) => out(ask, a, who, { what: 'file', id: a.id }) },
]
