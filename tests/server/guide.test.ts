/** The spoken guide: voices, what it costs, sounds in the library, proposals. The companies are played here; nobody is called. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { pieces } from '../../src/server/agent/make'
import { join } from '../../src/server/agent/mp3'
import { setSpeech } from '../../src/server/agent/speech'
import type { Db } from '../../src/server/db'
import { doWhatIsDue } from '../../src/server/museum/clock'
import { setFiles } from '../../src/server/museum/storage'
import type { Change, Estimate, FileAnswer, Guide, JobAnswer, Services, Voice } from '../../src/shared/types'
import { grant, HOME, memoryFiles, ownContent, photograph, realWorld } from './museums'
import { ask, OWNER, signIn } from './world'

const M = '/museums/clay', ELEVEN = 'sk_' + 'e'.repeat(40) + 'wxyz', SARVAM = 'sarvam-' + 's'.repeat(30) + '4321'
/** Sound without sound: MPEG 1, layer III, 128 kbit, 44100 Hz. 1152 samples each. */
const frame = (mark = '') => { const b = Buffer.alloc(417); b.set([0xff, 0xfb, 0x90, 0]); b.write(mark, 36, 'latin1'); return b }
const mp3 = (n: number) => { const tag = Buffer.alloc(30); tag.write('ID3\x04', 'latin1'); tag[9] = 20; return Buffer.concat([tag, frame('Info'), ...Array.from({ length: n }, () => frame())]) }
interface Sent { url: string; headers: Record<string, string>; body: Record<string, unknown> | null }
let db: Db, me: string, sent: Sent[] = [], fail: (() => Response | Error) | null = null
const files = memoryFiles(), spoken = () => sent.filter((x) => x.body), files_ = async () => (await db.one<{ n: number }>("SELECT count(*) AS n FROM media WHERE site = 'clay'"))!.n
before(async () => {
  db = await realWorld(); me = await signIn(db, OWNER); setFiles(files.of)
  process.env.SUTRADHAR_SEAL = 'a word that is long enough to lock with'; process.env.SUTRADHAR_RUPEES_PER_DOLLAR = '100'
  setSpeech(async (url, o) => {
    const s: Sent = { url: String(url), headers: o!.headers as Record<string, string>, body: o!.body ? JSON.parse(o!.body as string) : null }; sent.push(s)
    const key = s.headers['xi-api-key'] ?? s.headers['api-subscription-key']
    if (key.includes('refused')) return Response.json(s.url.includes('sarvam') ? { error: { code: 'invalid_api_key_error', message: key } } : { detail: { code: 'invalid_api_key', message: key } }, { status: s.url.includes('sarvam') ? 403 : 401 })
    if (s.body && fail) { const x = fail(); if (x instanceof Error) throw x; return x }
    if (s.url.includes('/v2/voices')) return Response.json({ has_more: false, voices: [{ voice_id: 'v1', name: 'Anjali', category: 'premade', labels: { accent: 'indian' }, preview_url: 'https://sound.example.org/v1.mp3', verified_languages: [{ language: 'hi' }] }, { voice_id: 'v2', name: 'Someone', category: 'cloned' }].filter((v) => !s.url.includes('voice_ids=') || s.url.includes(`voice_ids=${v.voice_id}`)) })
    if (s.url.endsWith('pronunciation-dictionary')) return Response.json({ dictionary_count: 0, dictionaries: [] })
    if (s.url.includes('sarvam')) return Response.json({ request_id: 'r', audios: [mp3(5).toString('base64')] })
    return new Response(new Uint8Array(mp3(10)), { headers: { 'content-type': 'audio/mpeg' } })
  })
})
after(async () => { setSpeech(); setFiles(undefined); await db.close() })
const TOUR = { type: 'tour', id: 'tour', exhibition: HOME.clay }, voices = (v: object, as = me) => ask('PUT', `${M}/uses/guide`, as, { voices: v })
const settled = async (id: string): Promise<JobAnswer> => { for (let i = 0; i < 400; i++) { const j = (await ask<{ items: JobAnswer[] }>('GET', `${M}/jobs`, me)).body.items.find((x) => x.id === id)!; if (!['waiting', 'running'].includes(j.state)) return j; await new Promise((r) => setTimeout(r, 25)) } throw new Error('it does not end') }
const paused = async (id: string) => { for (let i = 0; i < 400; i++) { const r = await db.one<{ lease: string | null; tries: number }>('SELECT lease, tries FROM sd_makes WHERE job = $1', [id]); if (r && r.lease === null && r.tries > 0) return; await new Promise((x) => setTimeout(x, 25)) } throw new Error('it does not pause') }
const spent = async () => Number((await db.one<{ n: number }>("SELECT coalesce(sum(rupees), 0) AS n FROM sd_spend WHERE what = 'guide'"))!.n)

test('a text is cut at the end of a sentence, never inside a letter, and nothing is lost', () => {
  const s = 'One is short. Two is a little longer! And three? Yes.\n\nA new paragraph। और एक वाक्य।'
  for (const n of [20, 30, 60, 500]) { const p = pieces(s, n); assert.ok(p.every((x) => x.length <= n && x.length), String(n)); assert.equal(p.join(' ').replace(/\s+/g, ' '), s.replace(/\s+/g, ' ')) }
  assert.deepEqual(pieces(s, 500), [s]); assert.equal(pieces(s, 30)[0], 'One is short.')
  const long = 'कि'.repeat(40), p = pieces(long, 21); assert.equal(p.join(''), long); assert.ok(p.every((x) => !/^\p{M}/u.test(x) && x.length <= 21))
})
test('pieces of sound become one, without their tags, and its length is counted', () => {
  const s = join([mp3(10), mp3(5)]); assert.equal(s.bytes.length, 15 * 417); assert.ok(Math.abs(s.seconds - (15 * 1152) / 44100) < 1e-9)
  assert.throws(() => join([Buffer.from('{"error":"no"}')]), /no MP3/); assert.throws(() => join([]), /no sound/)
})

test('a key is tried at its company, and can be entered now; what is refused is said, and never repeated', async () => {
  const item = (s: Services, id: string) => s.items.find((x) => x.id === id)!
  for (const [id, key, url, head] of [['elevenlabs', ELEVEN, 'https://api.elevenlabs.io/v2/voices', 'xi-api-key'], ['sarvam', SARVAM, 'https://api.sarvam.ai/text-to-speech/pronunciation-dictionary', 'api-subscription-key']] as const) {
    const bad = await ask('PUT', `${M}/services/${id}`, me, { key: `refused-${'r'.repeat(30)}` }); assert.deepEqual([bad.status, bad.body.field], [400, 'key']); assert.ok(!JSON.stringify(bad.body).includes('rrrr'))
    sent = []; const r = await ask<Services>('PUT', `${M}/services/${id}`, me, { key }); assert.equal(r.status, 200, JSON.stringify(r.body))
    assert.ok(sent[0].url.startsWith(url)); assert.equal(sent[0].headers[head], key); assert.equal(sent[0].body, null, 'a try costs nothing')
    assert.deepEqual([item(r.body, id).key!.last4, item(r.body, id).uses], [key.slice(-4), id === 'sarvam' ? ['translate', 'guide'] : ['guide', 'sounds', 'listen']])
  }
  assert.ok(!JSON.stringify([await db.query('SELECT * FROM sd_service_keys'), (await ask('GET', `${M}/services`, me)).body]).includes('eeee'))
})

test('voices: found, chosen for a language by an owner only, and none that does not exist or does not speak it', async () => {
  const l = (await ask<{ items: Voice[] }>('GET', `${M}/voices?service=elevenlabs&lang=hi`, me)).body.items; assert.deepEqual(l.map((v) => [v.id, v.langs]), [['v1', ['hi']], ['v2', []]]); assert.match(l[1].about, /copy of somebody/)
  const s = (await ask<{ items: Voice[] }>('GET', `${M}/voices?service=sarvam&lang=bn&model=${encodeURIComponent('bulbul:v4-flash')}`, me)).body.items; assert.ok(s.length && s.every((v) => v.langs.includes('bn')))
  for (const v of [{ hi: { service: 'elevenlabs', model: 'eleven_v4', voice: 'nobody' } }, { hi: { service: 'sarvam', model: 'bulbul:v4-flash', voice: s[0].id } }, { bn: { service: 'elevenlabs', model: 'eleven_multilingual_v2', voice: 'v1' } }, { fr: null }, { hi: { service: 'openai', model: 'x', voice: 'y' } }, []]) assert.equal((await voices(v)).body.field, 'voices', JSON.stringify(v))
  await grant(db, 'editor@example.org', 'clay', 'editor'); const editor = await signIn(db, 'editor@example.org'); assert.equal((await voices({ en: null }, editor)).status, 403)
  const r = await voices({ en: { service: 'elevenlabs', model: 'eleven_v4', voice: 'v1' }, hi: { service: 'sarvam', model: 'bulbul:v3', voice: 'ishita' } }); assert.equal(r.status, 200, JSON.stringify(r.body))
  assert.deepEqual((r.body as Services).uses.find((u) => u.use === 'guide')!.voices.hi, { service: 'sarvam', model: 'bulbul:v3', voice: 'ishita', name: 'Ishita' })
  // another choice leaves them
  assert.equal(Object.keys((await ask<Services>('PUT', `${M}/uses/guide`, me, { service: null })).body.uses.find((u) => u.use === 'guide')!.voices).length, 2)
})

test('nothing is asked of a company before a limit is set; the estimate says the price and what is left out', async () => {
  const body = { kind: 'guide', records: [TOUR], langs: ['en', 'hi', 'bn'] }
  sent = []; const e = (await ask<Estimate>('POST', `${M}/make/estimate`, me, body)).body
  assert.equal(e.room, false); assert.match(e.why!, /No limit/); assert.ok(e.sounds > 1); assert.match(e.skipped.find((x) => x.lang === 'bn')!.why, /No voice/); assert.match(e.sends, /ElevenLabs/)
  assert.equal((await ask('POST', `${M}/make`, me, { ...body, most: 1000 })).body.error, 'no_money'); assert.equal((await ask('POST', `${M}/voices/hear`, me, { service: 'elevenlabs', model: 'eleven_v4', voice: 'v1', lang: 'en', text: 'Hello' })).body.error, 'no_money')
  assert.equal(sent.length, 0)
  await ask('PUT', `${M}/money`, me, { limit: 1000 }); assert.equal((await ask<Estimate>('POST', `${M}/make/estimate`, me, body)).body.room, true)
  assert.equal((await ask('POST', `${M}/make`, me, { ...body, most: 0.01 })).status, 409, 'dearer than agreed'); assert.equal((await ask('POST', `${M}/make`, me, body)).body.field, 'most')
  assert.equal((await ask('POST', `${M}/make/estimate`, me, { ...body, kind: 'listen' })).body.field, 'kind')
})

test('one stop is spoken: a marked sound in the library and a proposal; visitors and other museums see nothing of it', async () => {
  const stop = { ...{ kind: 'guide', records: [TOUR], langs: ['en'] }, path: 'stops[1].text' }, was = await photograph(db), n = await files_(), before = await spent(), e = (await ask<Estimate>('POST', `${M}/make/estimate`, me, stop)).body
  assert.equal(e.sounds, 1); sent = []
  const j = await ask<JobAnswer>('POST', `${M}/make`, me, { ...stop, most: e.rupees }); assert.equal(j.status, 201, JSON.stringify(j.body))
  const done = await settled(j.body.id); assert.equal(done.state, 'proposed', JSON.stringify(done.steps))
  const s = spoken(); assert.equal(s.length, 1); assert.match(s[0].url, /api\.elevenlabs\.io\/v1\/text-to-dialogue\?output_format=mp3/); assert.deepEqual([s[0].body!.model_id, s[0].body!.language_code, (s[0].body!.inputs as { voice_id: string }[])[0].voice_id], ['eleven_v4', 'en', 'v1'])
  assert.ok(Math.abs((await spent()) - before - done.cost!) < 1e-6 && done.cost! > 0 && done.cost! <= e.rupees)
  assert.equal(JSON.stringify((await ask('GET', `${M}/records/tour/tour`, me)).body.published).includes('/audio/'), false, 'visitors hear nothing yet')
  const now = await photograph(db); for (const m of ['stone', 'hand-block', 'metal']) assert.deepEqual(now[m], was[m], m)
  const c = (await ask<{ items: Change[] }>('GET', `${M}/changes?state=proposed&job=${done.id}`, me)).body.items; assert.deepEqual([c.length, c[0].path, c[0].state], [1, 'stops[1].narrationAudio.en', 'proposed'])
  assert.equal(await files_(), n + 1); const f = (await ask<{ items: FileAnswer[] }>('GET', `${M}/files?kind=audio`, me)).body.items[0]
  assert.deepEqual([f.made!.service, f.made!.voice, f.made!.taken], ['elevenlabs', 'Anjali', null]); assert.equal(c[0].after, f.url); assert.equal(files.all.get(`clay/${f.url.split('/clay/')[1]}`)!.length, 10 * 417)
  assert.equal((await ask('POST', `${M}/changes/decide`, me, { ids: [c[0].id], take: true })).status, 200)
  const g = (await ask<{ items: Guide[] }>('GET', `${M}/guide?type=tour&id=tour&exhibition=${HOME.clay}`, me)).body.items; assert.deepEqual([g.length, g[0].path, g[0].old, g[0].read, g[0].made.taken], [1, 'stops[1].text', false, true, OWNER])
  // the same again is not paid again
  const again = (await ask<Estimate>('POST', `${M}/make/estimate`, me, stop)).body; assert.deepEqual([again.sounds, again.rupees], [0, 0]); assert.match(again.skipped[0].why, /already/); assert.equal((await ask('POST', `${M}/make`, me, { ...stop, most: 5 })).status, 409)
  // all of it taken back: the draft goes, the sound stays and is named
  const back = (await ask('POST', `${M}/jobs/${done.id}/undo`, me)).body; assert.equal(back.back, 1); assert.deepEqual(back.left.map((x: { why: string }) => /stays in Files/.test(x.why)), [true]); assert.equal(await files_(), n + 1)
})

test('stopped by a person: a guide under way waits and costs nothing, no other begins, and it goes on by itself', async () => {
  const body = { kind: 'guide', records: [TOUR], langs: ['en'], path: 'stops[0].text' }, e = (await ask<Estimate>('POST', `${M}/make/estimate`, me, body)).body
  fail = () => Response.json({ detail: { code: 'rate_limit_exceeded' } }, { status: 429 }); const j = (await ask('POST', `${M}/make`, me, { ...body, most: e.rupees })).body; await paused(j.id); fail = null
  await ask('PUT', `${M}/stop`, me, { on: true, why: 'Wait' }); const before = await spent(); sent = []; await doWhatIsDue(db)
  assert.deepEqual([sent.length, await spent(), (await db.one<{ state: string }>('SELECT state FROM sd_jobs WHERE id = $1', [j.id]))!.state], [0, before, 'running'])
  assert.equal((await ask('POST', `${M}/make`, me, { ...body, most: e.rupees })).body.error, 'stopped'); assert.equal((await ask('POST', `${M}/voices/hear`, me, { service: 'elevenlabs', model: 'eleven_v4', voice: 'v1', lang: 'en', text: 'Hello' })).body.error, 'stopped')
  const s = (await ask<Estimate>('POST', `${M}/make/estimate`, me, body)).body; assert.equal(s.room, false); assert.match(s.why!, /stopped/); assert.equal(sent.length, 0)
  await ask('PUT', `${M}/stop`, me, { on: false }); await doWhatIsDue(db); assert.equal((await settled(j.id)).state, 'proposed')
})

test('silence is counted, a refusal is not; it goes on where it was, and pays no piece twice', async () => {
  const body = { kind: 'guide', records: [TOUR], langs: ['en'], path: 'stops[2].text' }, e = (await ask<Estimate>('POST', `${M}/make/estimate`, me, body)).body, before = await spent()
  fail = () => Response.json({ detail: { code: 'rate_limit_exceeded' } }, { status: 429 }); sent = []
  const j = (await ask('POST', `${M}/make`, me, { ...body, most: e.rupees * 3 })).body; await paused(j.id); assert.equal(await spent(), before, 'they said no')
  fail = () => new DOMException('too long', 'TimeoutError'); await doWhatIsDue(db); const one = (await spent()) - before; assert.ok(one > 0 && one <= e.rupees + 1e-6, 'nobody knows, so it counts')
  fail = null; await doWhatIsDue(db); const done = await settled(j.id); assert.equal(done.state, 'proposed', JSON.stringify(done.steps)); assert.equal(spoken().length, 3); assert.ok(Math.abs((await spent()) - before - 2 * one) < 1e-6)
  assert.equal((await db.one<{ n: number }>('SELECT count(*) AS n FROM sd_make_parts'))!.n, 0); assert.equal((await db.one<{ n: number }>('SELECT count(*) AS n FROM sd_spend WHERE held'))!.n, 0)
})

test('a key that no longer holds ends it, and no word of the company’s answer is kept; a text it will not speak is left', async () => {
  const body = { kind: 'guide', records: [TOUR], langs: ['en'], path: 'stops[3].text', most: 100 }
  fail = () => Response.json({ detail: { code: 'missing_permissions', message: 'SECRET WORDS' } }, { status: 401 }); const a = await settled((await ask('POST', `${M}/make`, me, body)).body.id); assert.equal(a.state, 'failed'); assert.match(a.steps.at(-1)!.text, /may not do this/); assert.ok(!JSON.stringify(a).includes('SECRET'))
  fail = () => Response.json({ detail: { code: 'text_too_long' } }, { status: 400 }); const b = await settled((await ask('POST', `${M}/make`, me, body)).body.id); assert.equal(b.state, 'failed'); assert.match(JSON.stringify(b.steps), /refused this text/)
  // begun again by a person, by the guide and not by an agent
  fail = null; assert.equal((await ask('PATCH', `${M}/jobs/${a.id}`, me, { state: 'waiting' })).status, 200); assert.equal((await settled(a.id)).state, 'proposed'); assert.ok(!(await db.one('SELECT 1 FROM sd_runs WHERE job = $1', [a.id])))
})

test('stopped by a person, or shut to looking, it asks for nothing more', async () => {
  const body = { kind: 'guide', records: [TOUR], langs: ['en'], path: 'stops[].text', most: 900 }
  fail = () => Response.json({}, { status: 503 }); const j = (await ask('POST', `${M}/make`, me, body)).body; await paused(j.id); assert.equal((await ask('PATCH', `${M}/jobs/${j.id}`, me, { state: 'stopped' })).status, 200)
  fail = null; sent = []; await doWhatIsDue(db); assert.equal(spoken().length, 0)
  process.env.SUTRADHAR_LOOK_ONLY = 'clay'
  try {
    assert.equal((await ask('POST', `${M}/make`, me, body)).body.error, 'look_only')
    assert.equal((await ask('PATCH', `${M}/jobs/${j.id}`, me, { state: 'waiting' })).status, 200); assert.match((await settled(j.id)).steps.at(-1)!.text, /looked at/); assert.equal(spoken().length, 0)
  } finally { delete process.env.SUTRADHAR_LOOK_ONLY }
})

test('a long text comes in pieces; cut off in the middle, it goes on with the next, and is one sound', async () => {
  const words = 'The potter turns the wheel with one foot. '.repeat(100).trim(), field = 'stops[4].text', rec = (await ask('GET', `${M}/records/tour/tour`, me)).body
  await db.run("UPDATE exhibitions SET tour = jsonb_set(tour, '{4,text}', $1::jsonb) WHERE id = $2", [JSON.stringify(words), HOME.clay]); assert.ok(rec)
  assert.equal((await voices({ en: { service: 'sarvam', model: 'bulbul:v3', voice: 'ishita' } })).status, 200)
  const body = { kind: 'guide', records: [TOUR], langs: ['en'], path: field }, e = (await ask<Estimate>('POST', `${M}/make/estimate`, me, body)).body, before = await spent()
  assert.deepEqual([e.sounds, e.pieces, e.by[0].service], [1, 2, 'sarvam']); assert.ok(Math.abs(e.rupees - Math.ceil(words.length * 0.3) / 100) < 0.011, `${e.rupees}`)
  let n = 0; fail = () => (++n === 2 ? Response.json({ error: { code: 'rate_limit_exceeded_error' } }, { status: 429 }) : Response.json({ audios: [mp3(5).toString('base64')] })); sent = []
  const j = (await ask('POST', `${M}/make`, me, { ...body, most: e.rupees })).body; await paused(j.id); assert.equal((await db.one<{ n: number }>('SELECT count(*) AS n FROM sd_make_parts WHERE job = $1', [j.id]))!.n, 1)
  await doWhatIsDue(db); fail = null; const done = await settled(j.id); assert.equal(done.state, 'proposed', JSON.stringify(done.steps))
  const said = spoken().map((x) => x.body!.text as string); assert.equal(said.length, 3); assert.equal(said[1], said[2]); assert.equal(`${said[0]} ${said[2]}`, words); assert.ok(said.every((x) => x.length <= 2500))
  assert.ok((await spent()) - before <= e.rupees + 1e-6); const f = (await ask<{ items: FileAnswer[] }>('GET', `${M}/files?kind=audio`, me)).body.items[0]; assert.deepEqual([f.size, f.made!.service], [10 * 417, 'sarvam'])
  // an answer without a sound is no sound
  fail = () => Response.json({ audios: [] }); assert.notEqual((await ask('POST', `${M}/voices/hear`, me, { service: 'sarvam', model: 'bulbul:v3', voice: 'ishita', lang: 'en', text: 'Hello' })).status, 200); fail = null
})

test('Sarvam: its own codes, and a voice to hear first', async () => {
  sent = []; const h = await ask('POST', `${M}/voices/hear`, me, { service: 'sarvam', model: 'bulbul:v3', voice: 'ishita', lang: 'or', text: 'ନମସ୍କାର' }); assert.equal(h.status, 200, JSON.stringify(h.body)); assert.match(h.body.sound, /^data:audio\/mpeg;base64,/)
  assert.deepEqual([spoken()[0].url, spoken()[0].headers['api-subscription-key'], spoken()[0].body!.language_code, spoken()[0].body!.speaker], ['https://api.sarvam.ai/text-to-speech', SARVAM, 'od-IN', 'ishita'])
  assert.equal((await ask('POST', `${M}/voices/hear`, me, { service: 'sarvam', model: 'bulbul:v3', voice: 'ishita', lang: 'ks', text: 'x' })).body.field, 'lang')
  assert.equal((await ask('POST', `${M}/voices/hear`, `Bearer x`, {})).status, 401)
})

test('a work without a field for sound is spoken where its museum plays a recording of a work: proposed there, heard by nobody before it is published', async () => {
  assert.equal((await voices({ en: { service: 'sarvam', model: 'bulbul:v3', voice: 'ishita' }, hi: { service: 'sarvam', model: 'bulbul:v3', voice: 'ishita' } })).status, 200)
  const id = ownContent('clay').artworks[0].id, body = { kind: 'guide', records: [{ type: 'artworks', id, exhibition: HOME.clay }], langs: ['en', 'hi'] }, e = (await ask<Estimate>('POST', `${M}/make/estimate`, me, body)).body
  assert.ok(e.sounds >= 1, JSON.stringify(e)); const j = (await ask('POST', `${M}/make`, me, { ...body, most: e.rupees })).body, done = await settled(j.id); assert.equal(done.state, 'proposed', JSON.stringify(done.steps))
  const c = (await ask<{ items: Change[] }>('GET', `${M}/changes?state=proposed&job=${done.id}`, me)).body.items
  assert.equal(c.length, e.sounds); assert.ok(c.every((x) => x.type === 'value' && x.item === 'works.spoken' && x.path.startsWith(`work:artworks/${id};lang:`)), JSON.stringify(c.map((x) => x.path)))
  assert.equal(await db.one("SELECT 1 FROM sd_values WHERE museum = 'clay' AND key = 'works.spoken'"), undefined)
  const g = (await ask<{ items: Guide[] }>('GET', `${M}/guide?type=artworks&id=${id}&exhibition=${HOME.clay}`, me)).body.items; assert.ok(g.length === e.sounds && g.every((x) => x.read), JSON.stringify(g))
})

test('what is told about a room is spoken where the museum plays it: its own words, or those that were set and published; proposed for that room alone', async () => {
  const S = '/museums/stone', body = { kind: 'guide', records: [{ type: 'value', id: 'rooms.about' }], langs: ['en', 'hi'], path: 'room:court' }
  assert.equal((await ask('PUT', `${S}/services/sarvam`, me, { key: SARVAM })).status, 200); assert.equal((await ask('PUT', `${S}/money`, me, { limit: 500 })).status, 200)
  assert.equal((await ask('PUT', `${S}/uses/guide`, me, { voices: { en: { service: 'sarvam', model: 'bulbul:v3', voice: 'ishita' }, hi: { service: 'sarvam', model: 'bulbul:v3', voice: 'ishita' } } })).status, 200)
  // set, but in English only: the Hindi stays the museum’s own
  await db.run("INSERT INTO sd_values (museum, scope, key, json) VALUES ('stone', 'room:court', 'rooms.about', $1)", [JSON.stringify('A court, told anew.')])
  const e = (await ask<Estimate>('POST', `${S}/make/estimate`, me, body)).body; assert.deepEqual([e.sounds, e.skipped, e.why], [2, [], null], JSON.stringify(e))
  sent = []; const j = (await ask('POST', `${S}/make`, me, { ...body, most: e.rupees })).body
  const seen = async () => (await ask<{ items: JobAnswer[] }>('GET', `${S}/jobs`, me)).body.items.find((x) => x.id === j.id)!; let done = await seen()
  for (let i = 0; i < 400 && ['waiting', 'running'].includes(done.state); i++) { await new Promise((r) => setTimeout(r, 25)); done = await seen() }
  assert.equal(done.state, 'proposed', JSON.stringify(done.steps))
  const said = spoken().map((x) => x.body!.text as string); assert.ok(said.includes('A court, told anew.')); assert.ok(said.some((x) => /\p{Script=Devanagari}/u.test(x)), JSON.stringify(said))
  const c = (await ask<{ items: Change[] }>('GET', `${S}/changes?state=proposed&job=${j.id}`, me)).body.items; assert.deepEqual(c.map((x) => [x.type, x.item, x.path]).sort(), [['value', 'rooms.spoken', 'room:court;lang:en'], ['value', 'rooms.spoken', 'room:court;lang:hi']])
  assert.equal(await db.one("SELECT 1 FROM sd_values WHERE key = 'rooms.spoken'"), undefined)
  const at = async (room: string) => (await ask<{ items: Guide[] }>('GET', `${S}/guide?type=value&id=rooms.about&path=room:${room}`, me)).body.items
  assert.deepEqual((await at('court')).map((x) => [x.lang, x.old, x.read]).sort(), [['en', false, true], ['hi', false, true]]); assert.deepEqual(await at('cour'), []); assert.deepEqual(await at('hall'), [])
  await db.run("UPDATE sd_values SET json = $1 WHERE museum = 'stone' AND key = 'rooms.about'", [JSON.stringify('Told once more.')]); assert.deepEqual((await at('court')).map((x) => [x.lang, x.old]).sort(), [['en', true], ['hi', false]])
  // spoken already and not changed; all rooms at once; a room that is not there; a museum that plays none
  assert.equal((await ask<Estimate>('POST', `${S}/make/estimate`, me, { ...body, langs: ['hi'] })).body.sounds, 0)
  assert.equal((await ask<Estimate>('POST', `${S}/make/estimate`, me, { ...body, path: undefined, langs: ['en'] })).body.sounds, 21)
  assert.equal((await ask('POST', `${S}/make/estimate`, me, { ...body, path: 'room:nowhere' })).status, 400); assert.equal((await ask<Estimate>('POST', `${M}/make/estimate`, me, { ...body, path: undefined })).body.sounds, 0)
  // a curator may add sounds but not change this line: said before anything is paid
  await grant(db, 'rooms@example.org', 'stone', 'curator'); const cur = await signIn(db, 'rooms@example.org'), no = (await ask<Estimate>('POST', `${S}/make/estimate`, cur, { ...body, again: true })).body
  assert.equal(no.sounds, 0); assert.match(no.skipped[0].why, /role/)
})
