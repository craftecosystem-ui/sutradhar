/** What a look at every address and every act before the opening found: each of these went through, or gave something away, before it was mended. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { oauth } from '../../src/server/agent/oauth'
import { setClaude } from '../../src/server/agent/companies'
import { setDb, type Db } from '../../src/server/db'
import { setFiles } from '../../src/server/museum/storage'
import { ask, OWNER, signIn } from './world'
import { change, fullWorld, grant, memoryFiles, publish, realWorld } from './museums'

let db: Db, me: string
const M = '/museums/clay', files = memoryFiles(), JPG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5, 6, 7, 8])
before(async () => { process.env.SUTRADHAR_SEAL = 'a word that is long enough to lock with'; process.env.SUTRADHAR_RUPEES_PER_DOLLAR = '100'; db = await fullWorld(); me = await signIn(db, OWNER); setFiles(files.of) })
after(async () => { setFiles(undefined); setClaude(); await db.close() })
const as = async (who: string, role: string, museum = 'clay') => { await grant(db, who, museum, role); return signIn(db, who) }
async function upload(m: string, name: string, bytes = JPG, who = me) {
  const t = await ask('POST', `/museums/${m}/files`, who, { name, size: bytes.length })
  files.all.set(`${m}/${t.body.key}`, bytes)
  const r = await ask('POST', `/museums/${m}/files/done`, who, { key: t.body.key, name })
  assert.equal(r.status, 201, JSON.stringify(r.body))
  return r.body as { id: string; url: string }
}

test('the open address of something taken out ends with its person: off the list, or without that museum', async () => {
  const who = 'leaver@example.org', leaver = await as(who, 'curator')
  const out = async () => { const r = await ask('POST', `${M}/exports`, leaver, { what: 'records', type: 'artwork' }); assert.equal(r.status, 201, JSON.stringify(r.body)); return `/given/${r.body.given.split('/').at(-1)}` }
  const address = await out()
  assert.equal((await ask('GET', address)).status, 200)
  // still somebody here, in another museum
  await grant(db, who, 'stone', 'curator'); await db.run("DELETE FROM sd_grants WHERE pattern = $1 AND museum = 'clay'", [who])
  assert.equal((await ask('GET', address)).status, 404, 'without this museum')
  await grant(db, who, 'clay', 'curator'); assert.equal((await ask('GET', address)).status, 200)
  await db.run('DELETE FROM sd_grants WHERE pattern = $1', [who])
  assert.equal((await ask('GET', address)).status, 404, 'and off the list')
})

test('what one person takes out does not fill the database all museums share', async () => {
  const taker = await as('taker@example.org', 'viewer'), out = () => ask('POST', `${M}/exports`, taker, { what: 'records', type: 'artwork' }), first = await out()
  assert.equal(first.status, 201)
  await db.run('UPDATE sd_exports SET size = $2 WHERE id = $1', [first.body.id, 200 * 1024 * 1024])
  const r = await out(); assert.deepEqual([r.status, r.body.error], [429, 'too_many'], JSON.stringify(r.body))
  assert.equal((await ask('POST', `${M}/exports`, me, { what: 'records', type: 'artwork' })).status, 201, 'nobody else is held up')
  await db.run("UPDATE sd_exports SET ends = now() - interval '1 second' WHERE id = $1", [first.body.id])
  assert.equal((await out()).status, 201, 'what is over does not count')
})

test('a file in the bin cannot be claimed as a new one: it comes back whole', async () => {
  const curator = await as('curator@example.org', 'curator'), f = await upload('clay', 'Bowl.jpg'), key = f.url.split('/clay/')[1]
  assert.equal((await ask('DELETE', `${M}/files/${f.id}`, me)).status, 200)
  const r = await ask('POST', `${M}/files/done`, curator, { key, name: 'Mine.jpg' })
  assert.equal(r.status, 409, JSON.stringify(r.body)); assert.ok(files.all.has(`clay/${key}`), 'its bytes are where they were')
  const bin = (await ask('GET', `${M}/bin`, me)).body.items.find((x: { item: string }) => x.item === f.id)
  assert.equal((await ask('POST', `${M}/bin/${bin.id}/restore`, me, {})).status, 200)
  assert.equal((await ask('GET', `${M}/files/${f.id}`, me)).status, 200); assert.deepEqual(files.all.get(`clay/${key}`), JPG)
})

test('an upload under way is taken only by who began it, and only in that museum', async () => {
  const one = await as('one@example.org', 'curator'), two = await as('two@example.org', 'curator'); await grant(db, 'one@example.org', 'stone', 'curator')
  const t = await ask('POST', `${M}/files`, one, { name: 'Jar.jpg', size: JPG.length }), key = t.body.key as string, end = (m: string, who: string, k = key) => ask('POST', `/museums/${m}/files/done`, who, { key: k, name: 'Mine.jpg' })
  for (const m of ['clay', 'stone']) files.all.set(`${m}/${key}`, JPG)
  for (const [what, r] of [['somebody else', await end('clay', two)], ['the owner', await end('clay', me)], ['in another museum', await end('stone', one)]] as const) assert.equal(r.status, 403, `${what}: ${JSON.stringify(r.body)}`)
  // what the museum's own program put there without a row, and a mark that was changed
  files.all.set('clay/artworks/theirs-00000000.jpg', JPG); assert.equal((await end('clay', two, 'artworks/theirs-00000000.jpg')).status, 403)
  const other = key.replace(/.(\.jpg)$/, (x) => (x[0] === '0' ? '1' : '0') + '.jpg'); files.all.set(`clay/${other}`, JPG); assert.equal((await end('clay', one, other)).status, 403)
  assert.ok(files.all.has(`clay/${key}`), 'nothing was moved')
  const r = await end('clay', one); assert.equal(r.status, 201, JSON.stringify(r.body)); assert.match(r.body.url, /\/jar-[0-9a-f]{8}\.jpg$/)
})

test('another person goes on with a conversation: what the first one’s rights had read is not in it', async () => {
  type P = { messages: unknown[] }
  const asked: P[] = [], turns: ((p: P) => unknown)[] = [], message = (content: unknown[], stop: string) => ({ id: 'm', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content, stop_reason: stop, stop_sequence: null, usage: { input_tokens: 10, output_tokens: 10, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } }), says = (text: string) => message([{ type: 'text', text }], 'end_turn')
  setClaude({ probe: async () => {}, turn: async (_k, p) => { asked.push(structuredClone(p) as P); return turns.shift()!(p as P) as never } })
  assert.equal((await ask('PUT', `${M}/key`, me, { key: `sk-ant-${'k'.repeat(40)}wxyz`, limit: 5000 })).status, 200)
  const SECRET = 'Read for the owner alone', other = await as('only-clay@example.org', 'curator')
  assert.equal((await change(me, 'clay', 'artwork', 'a1', 'title', SECRET)).status, 200)
  const rest = async (id: string) => { for (let i = 0; i < 300; i++) { if (await db.one("SELECT 1 FROM sd_jobs j JOIN sd_runs r ON r.job = j.id WHERE j.id = $1 AND j.state NOT IN ('waiting', 'running') AND r.lease IS NULL", [id])) return; await new Promise((ok) => setTimeout(ok, 50)) } throw new Error('it did not end') }
  turns.push(() => message([{ type: 'tool_use', id: 't1', name: 'read_record', input: { museum: 'clay', type: 'artwork', id: 'a1' } }], 'tool_use'), () => says('I have looked.'), () => says('Again.'), () => says('Yes.'))
  const id = (await ask('POST', `${M}/jobs`, me, { request: 'Compare them', own: true })).body.id as string; await rest(id)
  assert.match(JSON.stringify(asked[1].messages), new RegExp(SECRET), 'it had read it with the owner’s rights')
  assert.equal((await ask('POST', `${M}/jobs/${id}/say`, me, { text: 'Go on' })).status, 200); await rest(id)
  assert.match(JSON.stringify(asked[2].messages), new RegExp(SECRET), 'for the same person it goes on where it was')
  assert.equal((await ask('POST', `${M}/jobs/${id}/say`, other, { text: 'What did you read?' })).status, 200); await rest(id)
  const seen = JSON.stringify(asked[3].messages); assert.ok(!seen.includes(SECRET), seen.slice(0, 600)); assert.match(seen, /Compare them.*I have looked\..*What did you read\?/, 'what was said goes on')
})

test('an owner of one museum learns nothing of an account that has left nothing there', async () => {
  const owner = await as('owner-of-clay@example.org', 'owner')
  await db.run("INSERT INTO users (id, email, display_name, password_hash) VALUES ('v9', 'elsewhere@example.org', 'Name From Elsewhere', '')")
  await db.run("INSERT INTO comments (id, user_id, body, site) VALUES ('c9', 'v9', 'Lovely', 'stone')")
  const of = async (email: string) => (await ask('POST', `${M}/visitors/person`, owner, { email })).body, known = await of('elsewhere@example.org'), nobody = await of('nobody-at-all@example.org')
  assert.deepEqual({ ...known, email: '' }, { ...nobody, email: '' }, 'the same answer as for an address nobody has')
  await db.run("INSERT INTO comments (id, user_id, body, site) VALUES ('c8', 'v9', 'Here too', 'clay')")
  assert.equal((await of('elsewhere@example.org')).name, 'Name From Elsewhere')
})

test('nobody changes the role they hold, also when the museums’ own list gave it', async () => {
  const rights = async () => (await ask('GET', '/roles', me)).body.items?.find((r: { id: string }) => r.id === 'editor')?.rights as string[] | undefined, was = await rights() ?? ['read', 'words', 'works', 'publish']
  assert.equal((await ask('PATCH', '/roles', me, { id: 'editor', rights: [...was, 'people'] })).status, 200)
  await db.run("INSERT INTO access_list (pattern, role) VALUES ('listed@example.org', 'admin')")
  const r = await ask('PATCH', '/roles', await signIn(db, 'listed@example.org'), { id: 'editor', name: 'Mine' })
  assert.deepEqual([r.status, r.body.message], [403, 'Nobody changes their own role.'], JSON.stringify(r.body))
  assert.equal((await ask('PATCH', '/roles', me, { id: 'editor', rights: was })).status, 200)
})

test('a museum’s picture that begins with two slashes is another site’s address', async () => {
  for (const picture of ['//evil.example/x.jpg', '/\\evil.example/x.jpg', '/\t/evil.example/x.jpg']) assert.equal((await ask('PATCH', M, me, { picture })).status, 400, picture)
  assert.equal((await ask('PATCH', M, me, { picture: '/sutradhar/museums/clay.jpg' })).status, 200)
})

test('the open addresses for programs read no more than they need', async () => {
  for (const path of ['register', 'token', 'revoke']) {
    let read = 0
    const body = new ReadableStream<Uint8Array>({ pull(c) { if (read >= 8 * 1024 * 1024) return c.close(); read += 65_536; c.enqueue(new Uint8Array(65_536).fill(97)) } })
    await oauth(new Request(`http://localhost:3400/oauth/${path}`, { method: 'POST', headers: { host: 'localhost:3400' }, body, duplex: 'half' } as RequestInit), path)
    assert.ok(read < 1024 * 1024, `${path} read ${read}`)
  }
})

// the last one: it opens the real museums in place of the small ones

test('goods with a photograph from somewhere else, whose address only ends like one of ours', async () => {
  const mine = db, real = await realWorld()
  try {
    db = real; const owner = await signIn(real, OWNER), f = await upload('stone', 'Bowl.jpg', JPG, owner), end = f.url.split('/stone/')[1]
    const put = async (id: string, src: string) => change(owner, 'stone', 'listings', id, '', { title: 'A bowl', description: 'Turned from one block.', category: 'vessel', availability: 'ask', photos: [{ src, alt: 'A bowl' }] }, { op: 'create', base: 'new~0' })
    const go = async (id: string, src: string) => { const c = await put(id, src); assert.equal(c.status, 200, JSON.stringify(c.body)); return publish(owner, 'stone', c.body.changes.map((x: { id: number }) => x.id)) }
    for (const [i, src] of [`https://evil.example/${end}`, `https://files.example.org.evil.example/stone/${end}`, `https://files.example.org/clay/${end}`].entries()) { const r = await go(`foreign-${i}`, src); assert.equal(r.status, 422, `${src} ${JSON.stringify(r.body)}`); for (const w of [`Expected: ${f.url} Here: ${src} `, 'set wrongly']) assert.ok(JSON.stringify(r.body).includes(w), `says which address it expected: ${JSON.stringify(r.body)}`) }
    const none = await go('foreign-none', 'https://evil.example/other.jpg'); assert.equal(none.status, 422); assert.match(JSON.stringify(none.body), /own files\. Their addresses begin with https:\/\/files\.example\.org\/stone\//)
    const r = await go('own', f.url); assert.equal(r.status, 200, JSON.stringify(r.body))
  } finally { db = mine; setDb(mine); await real.close() }
})
