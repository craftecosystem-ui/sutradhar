/** Files of agents, in and out, over the wire: the steps of Claude's page "Support file uploads and downloads", and every way to cheat in them. */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import http from 'node:http'
import type { AddressInfo } from 'node:net'
import { after, before as first, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { clearGiven, csv } from '../../src/server/agent/give'
import { setFiles, type Files } from '../../src/server/museum/storage'
import { before, serve, today, token, type Served } from './connector'
import { fullWorld, grant, memoryFiles, photograph } from './museums'
import { ask, OWNER, signIn } from './world'

const FILES = 'io.modelcontextprotocol/files', V = 'io.modelcontextprotocol/protocolVersion', C = 'io.modelcontextprotocol/clientCapabilities'
let db: Db, s: Served, me: string, all: string, store: http.Server, memory: ReturnType<typeof memoryFiles>
const said: string[] = []
const kept = { error: console.error, warn: console.warn, log: console.log }
/** A store with addresses that work: a strict one takes exactly so many bytes, once. */
function open(memory: ReturnType<typeof memoryFiles>) {
  const allowed = new Map<string, number>()
  const server = http.createServer(async (q, a) => {
    const parts: Buffer[] = []
    for await (const c of q) parts.push(c as Buffer)
    const b = Buffer.concat(parts), key = decodeURIComponent(q.url!.split('?')[0].slice(1))
    if (q.method === 'GET') { const x = memory.all.get(key); a.writeHead(x ? 200 : 404); a.end(x); return }
    const ok = allowed.get(key) === b.length && q.headers['if-none-match'] === '*' && !memory.all.has(key)
    if (ok) memory.all.set(key, b)
    a.writeHead(ok ? 200 : 412); a.end()
  })
  const of = (m: string): Files => {
    const f = memory.of(m), at = (k: string) => `http://127.0.0.1:${(server.address() as AddressInfo).port}/${m}/${k}?sig=secretsignature`
    return { ...f, link: async (k) => at(k), ticket: async (key, mime, strict) => { if (!strict) return f.ticket(key, mime); allowed.set(`${m}/${key}`, strict.size); return { url: at(key), method: 'PUT', headers: { 'Content-Type': mime, 'If-None-Match': '*' }, key, expiresIn: 1500 } } }
  }
  return { server, of }
}
first(async () => {
  db = await fullWorld(); me = await signIn(db, OWNER); s = await serve(); all = await token(db, OWNER); memory = memoryFiles()
  const o = open(memory); store = o.server; await new Promise<void>((ok) => store.listen(0, '127.0.0.1', ok)); setFiles(o.of)
  for (const k of ['error', 'warn', 'log'] as const) console[k] = (...x: unknown[]) => { said.push(x.map(String).join(' ')) }
})
after(async () => { Object.assign(console, kept); setFiles(undefined); store.closeAllConnections(); store.close(); await s.close(); await db.close() })

const JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from('a picture of a pot that does not repeat itself')]), sha = (b: Buffer) => createHash('sha256').update(b).digest('base64url')
const fileOf = (b: Buffer, more: object = {}) => ({ id: 'file-1', name: 'My pot.jpg', mimeType: 'image/jpeg', size: b.length, digest: { algorithm: 'sha-256', value: sha(b) }, ...more })
interface Reply { status: number; error?: { code: number; message: string; data?: { requiredCapabilities?: unknown } }; result: { resultType: string; requestState: string; isError?: boolean; content: { text: string }[]; structuredContent: Record<string, never>; _meta: Record<string, { uploads: { fileId: string; url: string; headers: Record<string, string>; credentials: string }[]; downloads: { url: string; name: string; size: number; mimeType: string; digest?: { value: string } }[] }> } }
let id = 0
async function call(name: string, args: object, o: { state?: string; as?: string; can?: object | null; raw?: string } = {}): Promise<Reply> {
  const r = await fetch(`${s.url}/agent`, { method: 'POST', headers: { authorization: `Bearer ${o.as ?? all}`, 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'mcp-protocol-version': '2026-07-28', 'mcp-method': 'tools/call', 'mcp-name': name }, body: JSON.stringify({ jsonrpc: '2.0', id: ++id, method: 'tools/call', params: { name, arguments: args, ...(o.state === undefined ? {} : { requestState: o.state }), _meta: { [V]: '2026-07-28', [C]: o.can === null ? {} : { extensions: { [FILES]: o.can ?? { upload: {}, download: {} } } } } } }) })
  return { status: r.status, ...(await r.json() as object) } as Reply
}
const put = (t: { url: string; headers: Record<string, string> }, b: Buffer) => fetch(t.url, { method: 'PUT', headers: t.headers, body: new Uint8Array(b) }).then((r) => r.status)
const library = async () => Number((await db.one<{ n: number }>("SELECT count(*) AS n FROM media WHERE site = 'clay'"))!.n)
const begin = async (args: object, o = {}) => { const r = await call('add_file', args, o); assert.equal(r.result?.resultType, 'input_required', JSON.stringify(r)); return { state: r.result.requestState, target: r.result._meta[FILES].uploads[0] } }

test('a file from the conversation: asked, sent to the store, asked again, in the library', async () => {
  const c = await today(s.url, all)
  assert.deepEqual((c.getServerCapabilities() as { extensions?: Record<string, unknown> }).extensions?.[FILES], { upload: {} })
  const t = (await c.listTools()).tools.find((x) => x.name === 'add_file')!, f = (t.inputSchema.properties as Record<string, { 'x-mcp-file'?: { maxSize: number } }>).file
  assert.equal(f['x-mcp-file']?.maxSize, 200 * 1024 * 1024); assert.deepEqual([t.annotations?.readOnlyHint, t.annotations?.destructiveHint, t.annotations?.title], [false, true, 'Add a file to the library'])
  for (const k of ['x-mcp-file', 'allOf', 'anyOf', 'oneOf']) assert.ok(!(k in t.inputSchema))
  await c.close()
  const n = await library(), args = { museum: 'clay', file: fileOf(JPG), licence: 'CC0' }, a = await begin(args)
  assert.deepEqual([a.target.fileId, a.target.credentials, Object.keys(a.target).sort()], ['file-1', 'omit', ['credentials', 'expiresAt', 'fileId', 'headers', 'url']])
  assert.equal(await library(), n, 'nothing yet')
  assert.equal(await put(a.target, JPG.subarray(1)), 412, 'the store takes only the size that was said'); assert.equal(await put(a.target, JPG), 200); assert.equal(await put(a.target, JPG), 412, 'and only once')
  // the order of keys does not matter
  const r = await call('add_file', { licence: 'CC0', file: Object.fromEntries(Object.entries(args.file).reverse()), museum: 'clay' }, { state: a.state })
  assert.ok(!r.result.isError && r.result.resultType === 'complete', JSON.stringify(r))
  const row = r.result.structuredContent as unknown as { id: string; name: string; note: { licence: string } }
  assert.deepEqual([row.name, row.note.licence, await library()], ['My pot.jpg', 'CC0', n + 1])
  for (const w of [a.state, 'secretsignature', a.target.url]) assert.ok(!JSON.stringify(r).includes(w), 'neither word nor address in the answer')
  const again = await call('add_file', args, { state: a.state })
  assert.deepEqual([again.status, again.error?.code, await library()], [400, -32602, n + 1], 'used once')
})

test('two copies of the second question at once: one file', async () => {
  const n = await library(), args = { museum: 'clay', file: fileOf(JPG) }, a = await begin(args)
  await put(a.target, JPG)
  const r = await Promise.all([1, 2, 3].map(() => call('add_file', args, { state: a.state })))
  assert.deepEqual(r.map((x) => x.error?.code ?? 'ok').sort(), [-32602, -32602, 'ok'].sort()); assert.equal(await library(), n + 1)
})

test('somebody else’s word, a changed word, a changed argument, another tool: refused, and nothing is in the library', async () => {
  await grant(db, 'other@example.org', 'clay', 'curator'); await signIn(db, 'other@example.org')
  const n = await library(), other = await token(db, 'other@example.org'), args = { museum: 'clay', file: fileOf(JPG) }, a = await begin(args)
  await put(a.target, JPG)
  const turned = (i: number) => a.state.slice(0, i) + (a.state[i] === 'A' ? 'B' : 'A') + a.state.slice(i + 1)
  for (const [what, args2, o] of [
    ['another person', args, { state: a.state, as: other }], ['a letter in the middle', args, { state: turned(20) }], ['near the start', args, { state: turned(9) }], ['near the end', args, { state: turned(33) }], ['made up', args, { state: 'x' }], ['empty', args, { state: '' }],
    ['another museum', { ...args, museum: 'stone' }, { state: a.state }], ['one more argument', { ...args, folder: 'textures' }, { state: a.state }], ['another size', { ...args, file: fileOf(JPG, { size: 5 }) }, { state: a.state }],
  ] as const) { const r = await call('add_file', args2, o); assert.deepEqual([r.status, r.error?.code], [400, -32602], what) }
  assert.equal((await call('list_museums', {}, { state: a.state })).error?.code, -32602, 'a tool that waits for nothing')
  await db.run("UPDATE sd_once SET ends = now() - interval '1 second' WHERE used_at IS NULL")
  assert.equal((await call('add_file', args, { state: a.state })).error?.code, -32602, 'too old')
  assert.equal(await library(), n)
})

test('no bytes, other bytes of the same size, and a file that is not what it says', async () => {
  const n = await library(), wrong = async (f: ReturnType<typeof fileOf>, sent: Buffer | null, say: RegExp) => {
    const args = { museum: 'clay', file: f }, a = await begin(args)
    if (sent) assert.equal(await put(a.target, sent), 200)
    const r = await call('add_file', args, { state: a.state })
    assert.ok(r.result.isError); assert.equal(r.result.resultType, 'complete'); assert.match(r.result.content[0].text, say); assert.ok(!r.result.content[0].text.includes('http'))
  }
  await wrong(fileOf(JPG), null, /did not arrive/)
  const swapped = Buffer.from(JPG); swapped[20] ^= 1
  await wrong(fileOf(JPG), swapped, /Other bytes arrived/)
  const page = Buffer.from('<script>alert(1)</script>')
  await wrong(fileOf(page), page, /not a JPG file/)
  assert.equal(await library(), n)
})

test('refused at the first question, in words a person can act on', async () => {
  const no = async (file: object, more: object = {}, o = {}) => { const r = await call('add_file', { museum: 'clay', file, ...more }, o); assert.ok(r.result?.isError, JSON.stringify(r)); assert.equal(r.result.resultType, 'complete'); return r.result.content[0].text }
  assert.match(await no(fileOf(JPG, { size: 300 * 1024 * 1024 })), /over 200 MB/)
  assert.match(await no(fileOf(JPG, { size: 0 })), /empty/)
  assert.match(await no(fileOf(JPG, { name: 'x.exe' })), /may be jpg/)
  assert.match(await no(fileOf(JPG, { data: 'AAAA' })), /add_small_file/)
  assert.match(await no(fileOf(JPG, { digest: { algorithm: 'md5', value: 'x' } })), /sha-256/)
  assert.match(await no(fileOf(JPG), { extra: 1 }), /Not known: extra/)
  // of a kind it does not know, but the name says enough
  await begin({ museum: 'clay', file: fileOf(JPG, { mimeType: 'application/octet-stream' }) })
  for (const can of [null, {}, { upload: {}, revision: '2099-01-01' }, { upload: true }]) {
    const r = await call('add_file', { museum: 'clay', file: fileOf(JPG) }, { can })
    assert.deepEqual([r.status, r.error?.code, r.error?.data?.requiredCapabilities], [400, -32021, { extensions: { [FILES]: { upload: {} } } }], JSON.stringify(can))
  }
  const old = await before(s.url, all)
  await assert.rejects(old.callTool({ name: 'add_file', arguments: { museum: 'clay', file: fileOf(JPG) } }), /ask_for_file/)
  await old.close()
  process.env.SUTRADHAR_LOOK_ONLY = 'clay'
  try { assert.match(await no(fileOf(JPG)), /look_only/) } finally { delete process.env.SUTRADHAR_LOOK_ONLY }
  const less = await token(db, OWNER, ['read', 'propose'])
  assert.equal((await call('add_file', { museum: 'clay', file: fileOf(JPG) }, { as: less })).status, 403)
})

test('a small file inside the question goes the same way', async () => {
  const n = await library(), c = await before(s.url, all), add = async (name: string, b: Buffer) => await c.callTool({ name: 'add_small_file', arguments: { museum: 'clay', name, data: b.toString('base64'), credit: 'The maker' } }) as unknown as { isError?: boolean; content: { text: string }[]; structuredContent: { note: { credit: string } } }
  const r = await add('small.jpg', JPG)
  assert.equal(r.structuredContent.note.credit, 'The maker', r.content[0].text)
  assert.match((await add('small.png', JPG)).content[0].text, /not a PNG file/)
  assert.match((await add('big.jpg', Buffer.alloc(2.6 * 1024 * 1024))).content[0].text, /2\.5 MB/)
  assert.equal(await library(), n + 1)
  await c.close()
})

test('the person puts a file on a page, and the agent hears of it', async () => {
  const c = await today(s.url, all), of = (name: string, args: object) => c.callTool({ name, arguments: { museum: 'clay', ...args } }) as Promise<{ isError?: boolean; content: { text: string }[]; structuredContent: { id: string; state: string; link: string; file: { id: string } | null } }>
  const d = (await of('ask_for_file', { what: 'The pot from the side', kind: 'image' })).structuredContent
  assert.equal(d.state, 'open'); assert.match(d.link, /\/sutradhar\/drop\/[\w-]{22}$/)
  const page = await ask('GET', `/drops/${d.id}`, me)
  assert.deepEqual([page.body.museum, page.body.agent, page.body.what, page.body.accept.includes('.glb')], ['clay', 'Test agent', 'The pot from the side', false])
  const other = await signIn(db, 'other@example.org')
  assert.deepEqual([(await ask('GET', `/drops/${d.id}`, other)).status, (await ask('GET', `/drops/${d.id}`, null)).status, (await ask('GET', `/drops/${d.id}`, `Bearer ${all}`)).status], [404, 401, 403])
  const row = await db.one<{ id: string }>("SELECT id FROM media WHERE site = 'clay' LIMIT 1")
  assert.equal((await ask('POST', `/museums/clay/drops/${d.id}/file`, other, { file: row!.id })).status, 404)
  assert.equal((await ask('POST', `/museums/stone/drops/${d.id}/file`, me, { file: row!.id })).status, 404)
  assert.equal((await ask('POST', `/museums/clay/drops/${d.id}/file`, me, { file: 'nothing' })).status, 400)
  assert.equal((await ask('POST', `/museums/clay/drops/${d.id}/file`, me, { file: row!.id })).body.state, 'taken')
  assert.equal((await ask('POST', `/museums/clay/drops/${d.id}/file`, me, { file: row!.id })).status, 409)
  const now = (await of('see_asked_file', { id: d.id })).structuredContent
  assert.deepEqual([now.state, now.file?.id], ['taken', row!.id])
  await c.close()
})

test('out: the program that can take a file gets it, whole and in parts; the other gets a page that asks who one is', async () => {
  const museum = 'clay', r = await call('export_records', { museum, type: 'artwork' }), t = r.result._meta[FILES].downloads[0], word = t.url.split('/').at(-1)!
  assert.deepEqual([t.mimeType, /^clay-artwork-.*\.csv$/.test(t.name)], ['text/csv', true])
  assert.ok(!JSON.stringify([r.result.content, r.result.structuredContent]).includes('http'), 'the address stands in one place only')
  const w = await fetch(t.url), b = Buffer.from(await w.arrayBuffer()), p = await fetch(t.url, { headers: { range: 'bytes=10-19' } })
  assert.deepEqual([w.status, b.length, sha(b), w.headers.get('content-encoding')], [200, t.size, t.digest!.value, null])
  assert.deepEqual([p.status, p.headers.get('content-range'), Buffer.from(await p.arrayBuffer()).equals(b.subarray(10, 20))], [206, `bytes 10-19/${t.size}`, true])
  assert.ok(w.headers.get('etag')); assert.equal(w.headers.get('etag'), p.headers.get('etag')); assert.match(w.headers.get('content-disposition')!, /^attachment/)
  assert.equal((await fetch(t.url, { headers: { range: `bytes=${t.size}-` } })).status, 416)
  assert.match(b.toString(), /^\ufeffid,exhibition,state,/); assert.match(b.toString(), /a1,/)
  assert.equal((await fetch(`${t.url.slice(0, -1)}${word.endsWith('A') ? 'B' : 'A'}`)).status, 404)
  await db.run("UPDATE sd_exports SET word_ends = now() - interval '1 second'")
  assert.equal((await fetch(t.url)).status, 404, 'the address ends')

  const old = await before(s.url, all), o = (await old.callTool({ name: 'export_texts', arguments: { museum, format: 'json' } }) as unknown as { _meta?: object; structuredContent: { delivered: boolean; link: string } })
  assert.deepEqual([o.structuredContent.delivered, o._meta], [false, undefined])
  const key = o.structuredContent.link.split('/').at(-1), other = await signIn(db, 'other@example.org')
  assert.equal((await ask('GET', `/exports/${key}`, me)).body.state, 'ready')
  const got = await ask('GET', `/exports/${key}/bytes`, me)
  assert.equal((typeof got.body === 'string' ? JSON.parse(got.body) : got.body).museum, 'clay')
  assert.deepEqual([(await ask('GET', `/exports/${key}/bytes`, other)).status, (await ask('GET', `/exports/${key}/bytes`, null)).status], [404, 401])
  await old.close()
  const f = await db.one<{ id: string }>("SELECT id FROM media WHERE site = 'clay' ORDER BY created_at LIMIT 1"), file = await call('get_file', { museum, id: f!.id }), at = file.result._meta[FILES].downloads[0]
  assert.equal(Buffer.from(await (await fetch(at.url)).arrayBuffer()).length, at.size)
  assert.equal((await call('get_file', { museum: 'stone', id: f!.id })).result.isError, true, 'not through another museum')
})

test('words that a spreadsheet would run are only words', () => {
  assert.equal(csv([['=HYPERLINK("http://x")', '+1', '-2', '@a', 'plain', 'a,"b"\nc', -5, null]]), `\ufeff"'=HYPERLINK(""http://x"")",'+1,'-2,'@a,plain,"a,""b""\nc",-5,\r\n`)
})

test('what is over goes, with the bytes nobody took', async () => {
  const a = await begin({ museum: 'clay', file: fileOf(JPG) }), key = decodeURIComponent(new URL(a.target.url).pathname.slice(1))
  await put(a.target, JPG); assert.ok(memory.all.has(key))
  await db.run("UPDATE sd_once SET ends = now() - interval '1 second'"); await db.run("UPDATE sd_exports SET ends = now() - interval '1 second'")
  await clearGiven(db)
  assert.deepEqual([memory.all.has(key), (await db.one<{ n: number }>('SELECT count(*) AS n FROM sd_once'))!.n, (await db.one<{ n: number }>('SELECT count(*) AS n FROM sd_exports'))!.n], [false, 0, 0])
  const was = await photograph(db); await clearGiven(db); assert.deepEqual(await photograph(db), was)
})

test('no address, word or token was written into any log', async () => {
  const log = said.join('\n'), rows = JSON.stringify([await db.query('SELECT * FROM sd_log'), await db.query('SELECT * FROM audit_log')])
  for (const x of ['secretsignature', '/given/', all]) assert.ok(!log.includes(x) && !rows.includes(x), x)
})
