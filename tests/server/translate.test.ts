/** How a museum writes, and words of records in other languages by a machine. The companies are played here; nobody is called. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { setClaude, type ClaudeMessage, type ClaudeParams } from '../../src/server/agent/companies'
import { pieces } from '../../src/server/agent/make'
import { setSpeech } from '../../src/server/agent/speech'
import { cuts, groups, whole } from '../../src/server/agent/translate'
import type { Db } from '../../src/server/db'
import { doWhatIsDue } from '../../src/server/museum/clock'
import { holds } from '../../src/server/museum/house'
import type { Change, Estimate, House, JobAnswer, Services } from '../../src/shared/types'
import { grant, HOME, photograph, realWorld, theirs } from './museums'
import { ask, OWNER, signIn } from './world'

const M = '/museums/clay', KETTLE = { type: 'artworks', id: 'clay-c-01', exhibition: HOME.clay }, BODY = { kind: 'translate', records: [KETTLE], langs: ['hi'], paths: ['title', 'description'], again: true }
interface Sent { url: string; body: Record<string, string> }
const turns: ClaudeParams[] = []
let db: Db, me: string, translator: string, sent: Sent[] = [], fail: (() => Response | Error | Promise<Response>) | null = null, answer: (texts: string[]) => string = (t) => JSON.stringify(t.map((x) => `अ ${x}`))
before(async () => {
  db = await realWorld(); me = await signIn(db, OWNER); await grant(db, 'words@example.org', 'clay', 'translator'); translator = await signIn(db, 'words@example.org')
  process.env.SUTRADHAR_SEAL = 'a word that is long enough to lock with'; process.env.SUTRADHAR_RUPEES_PER_DOLLAR = '100'
  setSpeech(async (url, o) => {
    if (!o!.body) return Response.json({ dictionaries: [] })
    const s = { url: String(url), body: JSON.parse(o!.body as string) }; sent.push(s)
    if (fail) { const x = await fail(); if (x instanceof Error) throw x; return x }
    return Response.json({ request_id: 'r', translated_text: `क ${s.body.input}`, source_language_code: 'en-IN' })
  })
  setClaude({ probe: async () => {}, turn: async (_k, p) => {
    turns.push(p); const texts = JSON.parse((p.messages[0] as { content: string }).content).texts as string[]
    return { id: 'm', type: 'message', role: 'assistant', model: p.model, stop_reason: 'end_turn', content: [{ type: 'text', text: answer(texts) }], usage: { input_tokens: 100, output_tokens: 50 } } as unknown as ClaudeMessage
  } })
})
after(async () => { setSpeech(); setClaude(); await db.close() })
const estimate = async (b: object = BODY, as = me) => (await ask<Estimate>('POST', `${M}/make/estimate`, as, b)).body
const job = async (id: string) => (await ask<{ items: JobAnswer[] }>('GET', `${M}/jobs`, me)).body.items.find((x) => x.id === id)!
const settled = async (id: string) => { for (let i = 0; i < 400; i++) { const j = await job(id); if (!['waiting', 'running'].includes(j.state)) return j; await new Promise((r) => setTimeout(r, 25)) } throw new Error('it does not end') }
const make = async (b: object = BODY, as = me) => { const r = await ask('POST', `${M}/make`, as, { ...b, most: 100 }); assert.equal(r.status, 201, JSON.stringify(r.body)); return settled(r.body.id) }
const proposals = async (id: string) => (await ask<{ items: Change[] }>('GET', `${M}/changes?state=proposed&job=${id}`, me)).body.items
const refuse = async (l: Change[]) => { assert.equal((await ask('POST', `${M}/changes/decide`, me, { ids: l.map((x) => x.id), take: false })).status, 200) }
const allow = (limit: number | null) => ask('PUT', `${M}/agent/people`, me, { address: 'words@example.org', limit })
const spent = async () => Number((await db.one<{ n: number }>("SELECT coalesce(sum(rupees), 0) AS n FROM sd_spend WHERE what = 'translate'"))!.n)

test('texts go in lines and come back as they stood, with what parted them; a model gets several at once', () => {
  const texts = [{ path: 'a', values: ['One.\n\nTwo is here.\nThree.'], list: false }, { path: 'b', values: ['First', 'Second'], list: true }], c = cuts(texts, pieces)
  assert.deepEqual(c.map((x) => x.words), ['One.', 'Two is here.', 'Three.', 'First', 'Second']); assert.deepEqual(whole(texts, c, c.map((x) => x.words)), texts.map((t) => t.values))
  assert.equal(groups('sarvam', c).length, 5); assert.deepEqual(groups('anthropic', c), [[0, 1, 2, 3, 4]])
  const long = [{ path: 'a', values: ['A sentence that is here. '.repeat(300).trim()], list: false }], l = cuts(long, pieces); assert.ok(l.length > 1 && l.every((x) => x.words.length <= 2000)); assert.deepEqual(whole(long, l, l.map((x) => x.words)), [long[0].values]); assert.ok(groups('anthropic', l).length > 1)
})

test('the house: its manner and its words, kept for the museum alone, checked, and never overwritten unseen', async () => {
  const was = await photograph(db), h = (await ask<House>('GET', `${M}/house`, me)).body; assert.deepEqual([h.base, h.glossary], ['none', []])
  const glossary = [{ word: 'Longpi', about: 'A place', never: true, in: {} }, { word: 'kettle', about: '', never: false, in: { hi: 'केतली' } }], r = await ask<House>('PUT', `${M}/house`, translator, { style: 'Short sentences.', glossary, base: 'none' })
  assert.equal(r.status, 200, JSON.stringify(r.body)); assert.deepEqual([r.body.glossary, r.body.by], [glossary, 'words@example.org'])
  assert.equal((await ask('PUT', `${M}/house`, me, { style: '', glossary: [], base: 'none' })).status, 409, 'somebody was faster')
  for (const g of [[{ word: '' }], [{ word: 'a' }, { word: 'A' }], [{ word: 'a', in: { xx: 'b' } }], [{ word: 'a', never: true, in: { hi: 'b' } }]]) assert.equal((await ask('PUT', `${M}/house`, me, { glossary: g, base: r.body.base })).status, 400, JSON.stringify(g))
  await grant(db, 'looks@example.org', 'clay', 'viewer'); assert.equal((await ask('PUT', `${M}/house`, await signIn(db, 'looks@example.org'), { style: 'x', base: r.body.base })).status, 403)
  const now = await photograph(db); for (const m of ['stone', 'hand-block', 'metal']) assert.deepEqual(now[m], was[m], m); assert.deepEqual(theirs(now.clay), theirs(was.clay))
  assert.deepEqual([holds('A Longpi pot', 'longpi'), holds('Longpis', 'Longpi'), holds('claymation', 'clay')], [true, false, false])
})

test('without a key or a limit nothing is sent; the estimate names the price, the company and what is left out', async () => {
  const none = await estimate(); assert.deepEqual([none.records, none.rupees], [0, 0]); assert.match(none.skipped[0].why, /no key/)
  assert.equal((await ask('PUT', `${M}/services/sarvam`, me, { key: `sarvam-${'s'.repeat(30)}` })).status, 200); sent = []
  const s = (await ask<Services>('GET', `${M}/services`, me)).body.uses.find((u) => u.use === 'translate')!; assert.deepEqual([s.usable, s.service, s.model], [true, 'sarvam', 'sarvam-translate:v1'])
  const e = await estimate(); assert.equal(e.room, false); assert.match(e.why!, /No limit/); assert.equal((await ask('POST', `${M}/make`, me, { ...BODY, most: 50 })).body.error, 'no_money')
  await ask('PUT', `${M}/money`, me, { limit: 1000 })
  // it is the museum's money: a translator only when an owner has allowed it by name
  const not = await estimate(BODY, translator), no = await ask('POST', `${M}/make`, translator, { ...BODY, most: 50 }); assert.equal(not.room, false); assert.match(not.why!, /only when an owner has allowed it by name/); assert.deepEqual([no.status, no.body.error], [403, 'not_allowed'])
  assert.equal((await allow(100)).status, 200)
  const f = await estimate(BODY, translator); assert.deepEqual([f.room, f.records, f.sounds], [true, 1, 0]); assert.match(f.sends, /Sarvam/)
  const item = (await ask('GET', `${M}/records/artworks/clay-c-01`, me)).body.published, letters = item.title.length + item.description.replaceAll('\n', '').length; assert.ok(Math.abs(f.rupees - (letters / 1000) * 2) < 0.02, `${f.rupees} for ${letters}`)
  for (const [b, field] of [[{ ...BODY, langs: ['en'] }, 'langs'], [{ ...BODY, langs: ['xx'] }, 'langs'], [{ ...BODY, records: [] }, 'records'], [{ ...BODY, paths: 'title' }, 'paths']] as const) assert.equal((await ask('POST', `${M}/make/estimate`, me, b)).body.field, field)
  assert.equal(sent.length, 0)
})

test('a translator has a record translated: proposals that say a machine made them, nothing for visitors, no other museum', async () => {
  const was = await photograph(db), before = await spent(), j = await make(BODY, translator), list = await proposals(j.id)
  assert.equal(j.state, 'proposed', JSON.stringify(j.steps)); assert.deepEqual(list.map((x) => x.path).sort(), ['i18n.hi.description', 'i18n.hi.title'])
  const t = list.find((x) => x.path === 'i18n.hi.title')!; assert.equal(t.after, 'क Longpi Kettle'); assert.deepEqual([t.made!.how, t.made!.service, t.made!.model, t.made!.taken], ['translation', 'sarvam', 'sarvam-translate:v1', null])
  assert.match(t.why!, /Nobody has read it yet/); assert.match(t.why!, /“kettle” is not said as “केतली”/); assert.doesNotMatch(t.why!, /“Longpi” is not/)
  assert.deepEqual([sent[0].url, sent[0].body.source_language_code, sent[0].body.target_language_code, sent[0].body.model], ['https://api.sarvam.ai/translate', 'en-IN', 'hi-IN', 'sarvam-translate:v1'])
  assert.ok(Math.abs((await spent()) - before - j.cost!) < 1e-6 && j.cost! > 0)
  const now = await photograph(db); for (const m of ['stone', 'hand-block', 'metal']) assert.deepEqual(now[m], was[m], m); assert.deepEqual(theirs(now.clay), theirs(was.clay), 'what visitors read is as before')
  // what waits is not translated a second time, not even when asked again
  const e = await estimate(); assert.equal(e.records, 0); assert.match(e.skipped[0].why, /wait/)
  // taken by a person: it says by whom, and it is still not "read and right"
  const taken = await ask('POST', `${M}/changes/decide`, me, { ids: [t.id], take: true }); assert.equal(taken.status, 200, JSON.stringify(taken.body)); assert.deepEqual([taken.body.changes[0].made.taken, taken.body.changes[0].state], [OWNER, 'draft'])
  assert.equal((await ask('GET', `${M}/readings?type=artworks&id=clay-c-01`, me)).body.items.filter((x: { lang: string; holds: boolean }) => x.lang === 'hi' && x.holds).length, 0)
  await refuse(list.filter((x) => x !== t)); await ask('DELETE', `${M}/changes/${taken.body.changes[0].id}`, me)
})

test('what is there already is left alone unless one asks again; what is being changed is not sent', async () => {
  const add = await ask('POST', `${M}/changes`, me, { edits: [{ type: 'artworks', id: 'clay-c-01', path: 'title', value: 'Another title', base: (await ask('GET', `${M}/records/artworks/clay-c-01`, me)).body.base }] }); assert.equal(add.status, 200)
  const e = await estimate({ ...BODY, paths: ['title'] }); assert.equal(e.records, 0); assert.match(e.skipped[0].why, /being changed/); await ask('DELETE', `${M}/changes/${add.body.changes[0].id}`, me)
  await db.run(`UPDATE content_items SET json = jsonb_set(json, '{i18n}', '{"hi":{"title":"शीर्षक"}}') WHERE exhibition_id = $1 AND collection = 'artworks' AND id = 'clay-c-01'`, [HOME.clay])
  const f = await estimate({ ...BODY, again: undefined, paths: ['title'] }); assert.equal(f.records, 0); assert.match(f.skipped[0].why, /there already/); assert.equal((await estimate({ ...BODY, paths: ['title'] })).records, 1)
})

test('a museum that is only looked at takes proposals of words; stopped, silent and refused as with the guide', async () => {
  process.env.SUTRADHAR_LOOK_ONLY = 'clay'
  try { const j = await make(); assert.equal(j.state, 'proposed'); await refuse(await proposals(j.id)); assert.equal((await ask('POST', `${M}/make`, me, { kind: 'guide', records: [KETTLE], langs: ['en'], most: 5 })).body.error, 'look_only') } finally { delete process.env.SUTRADHAR_LOOK_ONLY }
  const viewer = await signIn(db, 'looks@example.org'); assert.equal((await ask('POST', `${M}/make`, viewer, { ...BODY, most: 5 })).status, 403); assert.equal((await ask('POST', `${M}/make`, translator, { kind: 'guide', records: [KETTLE], langs: ['en'], most: 5 })).status, 403)
  // silence is counted, and what has come is not paid twice
  let n = 0; const before = await spent(); sent = []; fail = () => (++n === 2 ? new DOMException('too long', 'TimeoutError') : Response.json({ translated_text: 'ठीक' }))
  const r = await ask('POST', `${M}/make`, me, { ...BODY, most: 100 }); for (let i = 0; i < 400; i++) { const x = await db.one<{ lease: string | null; tries: number }>('SELECT lease, tries FROM sd_makes WHERE job = $1', [r.body.id]); if (x && x.lease === null && x.tries > 0) break; await new Promise((ok) => setTimeout(ok, 25)) }
  const pieces_ = (await estimate({ ...BODY, records: [KETTLE] })).pieces; await ask('PUT', `${M}/stop`, me, { on: true }); const held = sent.length; await doWhatIsDue(db); assert.equal(sent.length, held); await ask('PUT', `${M}/stop`, me, { on: false })
  await doWhatIsDue(db); const j = await settled(r.body.id); assert.equal(j.state, 'proposed', JSON.stringify(j.steps)); assert.equal(sent.length, pieces_ + 1); assert.ok(Math.abs((await spent()) - before - j.cost!) < 1e-6); await refuse(await proposals(j.id))
  fail = () => Response.json({ error: { code: 'unprocessable_entity_error', message: 'SECRET WORDS' } }, { status: 422 }); const k = await make(); assert.equal(k.state, 'failed'); assert.match(JSON.stringify(k.steps), /refused these words/); assert.ok(!JSON.stringify(k).includes('SECRET')); fail = null
})

test('a model of the agents’ companies gets the record together, with the museum’s manner and words, and never costs more than was said', async () => {
  assert.equal((await ask('PUT', `${M}/services/anthropic`, me, { key: `sk-ant-${'k'.repeat(44)}` })).status, 200); assert.equal((await ask('PUT', `${M}/uses/translate`, me, { service: 'anthropic', model: 'claude-opus-5-6' })).status, 200)
  const e = await estimate(); assert.match(e.sends, /Anthropic/); answer = (t) => `\`\`\`json\n${JSON.stringify(t.map((x) => `केतली ${x}`))}\n\`\`\``; const j = await make(), list = await proposals(j.id)
  assert.equal(j.state, 'proposed', JSON.stringify(j.steps)); assert.equal(turns.length, 1); assert.ok(j.cost! > 0 && j.cost! < e.rupees, `${j.cost} of at most ${e.rupees}`); assert.equal(list.length, 2); assert.doesNotMatch(list[0].why!, /Look at this/)
  const s = turns[0].system as string; assert.match(s, /into .*Hindi|into हि/); assert.match(s, /Short sentences\./); assert.match(s, /“kettle”: “केतली”/); assert.match(s, /“Longpi” \(A place\): “Longpi”/); assert.ok(!turns[0].tools?.length); assert.ok(turns[0].max_tokens <= 16_000)
  await refuse(list)
  // an answer that is no list of as many texts is paid and thrown away
  const before = await spent(); answer = () => 'Here is your translation!'; const k = await make(); assert.equal(k.state, 'failed'); assert.match(JSON.stringify(k.steps), /no translation that can be used/); assert.ok((await spent()) > before); assert.equal((await proposals(k.id)).length, 0)
  assert.equal((await db.one<{ n: number }>('SELECT count(*) AS n FROM sd_make_parts'))!.n, 0); assert.equal((await db.one<{ n: number }>('SELECT count(*) AS n FROM sd_spend WHERE held'))!.n, 0)
})

test('paused and set going within one call: nothing is paid twice; taken back during a call: nothing comes after it', async () => {
  let id = '', n = 0, on = () => {}
  // the pause of the test itself is not the end: the job is looked at only when it goes on
  const goes = new Promise<void>((r) => { on = r })
  const begin = async () => { const r = await ask('POST', `${M}/make`, me, { ...BODY, most: 100 }); assert.equal(r.status, 201, JSON.stringify(r.body)); id = r.body.id }, state = (s: string) => ask('PATCH', `${M}/jobs/${id}`, me, { state: s }), ready = async () => { while (!id) await new Promise((r) => setTimeout(r, 5)) }
  const words = () => Response.json({ request_id: 'r', translated_text: 'क', source_language_code: 'en-IN' })
  assert.equal((await ask('PUT', `${M}/uses/translate`, me, { service: 'sarvam', model: 'sarvam-translate:v1' })).status, 200)
  sent = []; fail = async () => { if (!n++) { await ready(); await state('paused'); assert.equal((await state('waiting')).status, 200); on() } return words() }
  try {
    await begin(); await goes; const j = await settled(id), l = await proposals(id)
    assert.equal(j.state, 'proposed', JSON.stringify(j.steps)); assert.equal(new Set(sent.map((s) => s.body.input)).size, sent.length); assert.equal(l.length, 2); await refuse(l)
    id = ''; n = 0; fail = async () => { if (!n++) { await ready(); assert.equal((await ask('POST', `${M}/jobs/${id}/undo`, me)).status, 200) } return words() }
    await begin(); assert.equal((await settled(id)).state, 'stopped')
    for (let i = 0; i < 100 && (await db.one('SELECT 1 FROM sd_makes WHERE job = $1 AND lease IS NOT NULL', [id])); i++) await new Promise((r) => setTimeout(r, 25))
    assert.deepEqual([n, (await proposals(id)).length], [1, 0])
  } finally { fail = null }
})

test('a translator’s own limit holds for translations too: before they begin, while they are made, and for who goes on with one', async () => {
  await allow(null); const byHand = await ask('POST', `${M}/changes`, translator, { edits: [{ type: 'artworks', id: 'clay-c-01', path: 'i18n.hi.tradition', value: 'हाथ से', base: (await ask('GET', `${M}/records/artworks/clay-c-01`, me)).body.base }] })
  assert.equal(byHand.status, 200, 'written by hand it costs nothing'); await ask('DELETE', `${M}/changes/${byHand.body.changes[0].id}`, me)
  const you = async () => (await ask('GET', `${M}/agent/people`, me)).body.people.find((x: { address: string }) => x.address === 'words@example.org').spent as number, so = await you()
  await allow(so + 0.01); const e = await estimate(BODY, translator); assert.equal(e.room, false); assert.match(e.why!, /would cost up to ₹.* allows this person/); assert.equal((await ask('POST', `${M}/make`, translator, { ...BODY, most: 50 })).body.error, 'no_money')
  // the tick goes while it is under way: the next call is not made
  await allow(so + 50); sent = []; fail = async () => { await allow(null); return Response.json({ translated_text: 'ठीक' }) }
  const j = await make(BODY, translator); fail = null; assert.equal(j.state, 'stopped'); assert.match(j.steps.at(-1)!.text, /only when an owner has allowed it by name/); assert.equal(sent.length, 1)
  assert.equal((await ask('PATCH', `${M}/jobs/${j.id}`, translator, { state: 'waiting' })).status, 403)
  await allow(so + 50); assert.ok(Math.abs((await you()) - so - j.cost!) < 1e-6 && j.cost! > 0, 'counted as theirs')
  assert.equal((await ask('PATCH', `${M}/jobs/${j.id}`, translator, { state: 'waiting' })).status, 200); const done = await settled(j.id); assert.equal(done.state, 'proposed', JSON.stringify(done.steps)); assert.ok((await you()) > so + j.cost!); await refuse(await proposals(j.id))
})
