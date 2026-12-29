/** A recording written down, and a sound from a description. The company is played here; no voice is sent anywhere. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { setSpeech } from '../../src/server/agent/speech'
import type { Db } from '../../src/server/db'
import { setFiles } from '../../src/server/museum/storage'
import type { FileAnswer, Services } from '../../src/shared/types'
import { fullWorld, grant, memoryFiles } from './museums'
import { ask, OWNER, signIn } from './world'

const M = '/museums/clay', KEY = 'sk_' + 'e'.repeat(40) + 'wxyz', VOICE = Buffer.from('a voice nobody else may hear')
const frame = () => { const b = Buffer.alloc(417); b.set([0xff, 0xfb, 0x90, 0]); return b }, MP3 = Buffer.concat(Array.from({ length: 10 }, frame))
const sent: { url: string; form: FormData | null; body: Record<string, unknown> | null }[] = []
let db: Db, me: string, answer: (() => Promise<Response>) | null = null
const files = memoryFiles(), heard = () => sent.filter((x) => x.form), made = () => sent.filter((x) => x.url.includes('/sound-generation'))
const story = async (uses: string[], key: string) => {
  const i = await ask('POST', `${M}/invites`, me, { title: 'The first pot', maker: 'Asha', lang: 'hi', link: false }); assert.equal(i.status, 201, JSON.stringify(i.body))
  const c = await ask('POST', `${M}/invites/${i.body.invite.id}/consent`, me, { uses, how: 'told', said: 'She said so.' }); assert.ok(c.status < 300, JSON.stringify(c.body))
  await db.run("INSERT INTO sd_stories (id, museum, invite, key, seconds, mime, sound, at) VALUES ($1, 'clay', $2, $1, 60, 'audio/webm', decode($3, 'base64'), now())", [key, i.body.invite.id, VOICE.toString('base64')])
  return i.body.invite.id as string
}
const allow = (allowed: boolean, as = me) => ask<Services>('PUT', `${M}/uses/listen`, as, { allowed }), listen = (id: string, as = me, body: object = { most: 5 }) => ask('POST', `${M}/stories/${id}/listen`, as, body)
before(async () => {
  db = await fullWorld(); me = await signIn(db, OWNER); setFiles(files.of)
  process.env.SUTRADHAR_SEAL = 'a word that is long enough to lock with'; process.env.SUTRADHAR_RUPEES_PER_DOLLAR = '100'
  setSpeech(async (url, o) => {
    const b = o!.body; sent.push({ url: String(url), form: b instanceof FormData ? b : null, body: typeof b === 'string' ? JSON.parse(b) : null })
    if (answer && b) return answer()
    if (String(url).includes('speech-to-text')) return Response.json({ language_code: 'hin', text: ' मेरा पहला घड़ा टूट गया। ', words: [], audio_duration_secs: 58 })
    return String(url).includes('sound-generation') ? new Response(new Uint8Array(MP3)) : Response.json({ has_more: false, voices: [] })
  })
})
after(async () => { setSpeech(); setFiles(undefined); await db.close() })

test('no recording leaves before all three hold: the owner’s leave, the company’s key, and this maker’s consent', async () => {
  await story(['listen', 'site'], 'agreed'); await story(['site'], 'not'); const offer = async (id: string) => (await ask('GET', `${M}/stories/${id}/listen`, me)).body
  assert.equal((await listen('agreed')).status, 409); assert.match((await offer('agreed')).why, /no key/)
  assert.equal((await ask('PUT', `${M}/services/elevenlabs`, me, { key: KEY })).status, 200); await ask('PUT', `${M}/money`, me, { limit: 100 })
  const use = async () => ((await ask<Services>('GET', `${M}/services`, me)).body.uses.find((u) => u.use === 'listen'))!
  assert.deepEqual([(await use()).usable, (await use()).allowed], [true, false], 'shut until an owner opens it')
  const no = await listen('agreed'); assert.deepEqual([no.status, no.body.error], [409, 'not_allowed']); assert.match((await offer('agreed')).why, /An owner has not allowed/)
  await grant(db, 'curator@example.org', 'clay', 'curator'); assert.equal((await allow(true, await signIn(db, 'curator@example.org'))).status, 403, 'only an owner')
  assert.equal((await allow(true)).status, 200)
  const never = await listen('not'); assert.deepEqual([never.status, never.body.error], [409, 'no_consent']); assert.match((await offer('not')).why, /maker has not agreed/)
  assert.equal(heard().length, 0, 'nothing was sent')
  assert.equal((await use()).allowed, true); assert.equal((await db.one<{ n: number }>("SELECT count(*) AS n FROM sd_service_uses WHERE what = 'listen' AND museum <> 'clay'"))!.n, 0, 'for this museum only')
})

test('written down: the words are answered for a person to correct, and kept nowhere; it costs what was said', async () => {
  const o = (await ask('GET', `${M}/stories/agreed/listen`, me)).body; assert.deepEqual([o.ok, o.why], [true, null]); assert.match(o.sends, /voice.*ElevenLabs/); assert.ok(o.rupees > 0 && o.rupees < 1)
  assert.equal((await listen('agreed', me, {})).body.field, 'most'); assert.equal((await listen('agreed', me, { most: 0.01 })).status, 409, 'dearer than agreed'); assert.equal(heard().length, 0)
  const r = await listen('agreed', me, { most: o.rupees }); assert.equal(r.status, 200, JSON.stringify(r.body)); assert.equal(r.body.text, 'मेरा पहला घड़ा टूट गया।')
  assert.equal(heard().length, 1); const f = heard()[0].form!; assert.deepEqual([heard()[0].url, f.get('model_id'), f.get('language_code')], ['https://api.elevenlabs.io/v1/speech-to-text', 'scribe_v2', 'hi']); assert.ok(Buffer.from(await (f.get('file') as Blob).arrayBuffer()).equals(VOICE)); assert.ok(!JSON.stringify([...f.keys()].map((k) => String(f.get(k)))).includes('Asha'), 'not whose it is')
  const s = await db.one<{ text: string; state: string }>("SELECT text, state FROM sd_stories WHERE id = 'agreed'"); assert.deepEqual([s!.text, s!.state], ['', 'sent'])
  const p = await db.query<{ rupees: number; held: boolean }>("SELECT rupees, held FROM sd_spend WHERE what = 'listen'"); assert.equal(p.length, 1); assert.ok(!p[0].held && Math.abs(Number(p[0].rupees) - o.rupees) < 1e-6)
  const log = JSON.stringify(await db.query("SELECT line FROM sd_log")); assert.match(log, /written down by ElevenLabs/); assert.ok(!log.includes('घड़ा'))
  assert.equal((await ask('POST', '/museums/stone/stories/agreed/listen', me, { most: 5 })).status, 404, 'of another museum')
})

test('what is switched off or taken back holds at once, also while the company is listening', async () => {
  const n = heard().length, id = await story(['listen'], 'later')
  answer = async () => { assert.equal((await ask('POST', `${M}/invites/${id}/consent`, me, { uses: [], how: 'told', said: 'Not any more.' })).status < 300, true); return Response.json({ text: 'SECRET', audio_duration_secs: 60 }) }
  const r = await listen('later'); assert.deepEqual([r.status, r.body.error], [409, 'no_consent']); assert.ok(!JSON.stringify(r.body).includes('SECRET')); answer = null
  answer = async () => Response.json({ detail: { code: 'invalid_api_key', message: KEY } }, { status: 401 }); const k = await listen('agreed'); assert.equal(k.status, 409); assert.match(k.body.message, /does not accept the key/); assert.ok(!JSON.stringify(k.body).includes(KEY)); answer = null
  assert.equal((await db.one<{ n: number }>("SELECT count(*) AS n FROM sd_spend WHERE what = 'listen'"))!.n, 2, 'what was refused costs nothing')
  await allow(false); assert.equal((await listen('agreed')).body.error, 'not_allowed'); assert.equal(heard().length, n + 2)
})

test('a sound from a description lies in the library, marked, and nothing of the museum changes', async () => {
  const changes = async () => (await db.one<{ n: number }>("SELECT count(*) AS n FROM sd_changes WHERE museum = 'clay'"))!.n, was = await changes()
  const o = (await ask('GET', `${M}/effects?seconds=6`, me)).body; assert.equal(o.ok, true, JSON.stringify(o)); assert.match(o.sends, /ElevenLabs/); assert.equal(o.rupees, 1.2)
  for (const [b, field] of [[{ text: '', seconds: 5, most: 5 }, 'text'], [{ text: 'x', seconds: 31, most: 9 }, 'seconds'], [{ text: 'x', seconds: 5 }, 'most']] as const) assert.equal((await ask('POST', `${M}/effects`, me, b)).body.field, field)
  assert.equal(made().length, 0); const r = await ask('POST', `${M}/effects`, me, { text: 'A hammer on brass', seconds: 6, loop: true, most: o.rupees }); assert.equal(r.status, 201, JSON.stringify(r.body))
  assert.deepEqual(made()[0].body, { text: 'A hammer on brass', duration_seconds: 6, loop: true, model_id: 'eleven_text_to_sound_v2' })
  const f = (await ask<FileAnswer>('GET', `${M}/files/${r.body.file}`, me)).body; assert.deepEqual([f.folder, f.made!.how, f.made!.service, f.size], ['audio', 'sound', 'elevenlabs', MP3.length]); assert.deepEqual(f.uses, [])
  assert.equal(await changes(), was)
  process.env.SUTRADHAR_LOOK_ONLY = 'clay'
  try { assert.equal((await ask('POST', `${M}/effects`, me, { text: 'x', seconds: 1, most: 5 })).body.error, 'look_only'); assert.equal((await ask('GET', `${M}/effects`, me)).body.ok, false) } finally { delete process.env.SUTRADHAR_LOOK_ONLY }
  assert.equal(made().length, 1)
})
