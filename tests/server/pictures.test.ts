/** What pictures show, by a machine: only where no person has written, only as a marked proposal, under the day's limits. The company and the museum's pictures are played here. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { COMPANIES, setClaude, type ClaudeMessage, type ClaudeParams } from '../../src/server/agent/companies'
import { atMost, kindOf, pictureOf, setPictures, sourceOf } from '../../src/server/agent/pictures'
import type { Db } from '../../src/server/db'
import { doWhatIsDue } from '../../src/server/museum/clock'
import { findMuseum } from '../../src/server/museum/registry'
import type { Change, Estimate, JobAnswer, Services } from '../../src/shared/types'
import { base, grant, HOME, photograph, publish, realWorld, theirs } from './museums'
import { ask, OWNER, signIn } from './world'

const M = '/museums/hand-block', PNG = Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'), Buffer.from('dots')])
let db: Db, me: string, ids: string[] = [], said: () => string = () => 'A round black kettle with a handle of cane.', picture: () => Buffer | null = () => PNG
const turns: ClaudeParams[] = [], fetched: string[] = []
const rec = (id: string) => ({ type: 'artworks', id, exhibition: HOME['hand-block'] })
before(async () => {
  db = await realWorld(); me = await signIn(db, OWNER)
  process.env.SUTRADHAR_SEAL = 'a word that is long enough to lock with'; process.env.SUTRADHAR_RUPEES_PER_DOLLAR = '100'
  setPictures(async (u) => { fetched.push(u); return picture() })
  setClaude({ probe: async () => {}, turn: async (_k, p) => { turns.push(p); return { id: 'm', type: 'message', role: 'assistant', model: p.model, stop_reason: 'end_turn', content: [{ type: 'text', text: said() }], usage: { input_tokens: 1000, output_tokens: 100 } } as unknown as ClaudeMessage } })
  ids = (await ask('GET', `${M}/records?type=artworks&limit=6`, me)).body.items.map((x: { id: string }) => x.id); assert.equal(ids.length, 6)
})
after(async () => { setClaude(); setPictures(); await db.close() })
/** As it stands for visitors, without a text for the picture. */
async function empty(id: string, value?: string) {
  const r = await ask('POST', `${M}/changes`, me, { edits: [{ ...rec(id), path: 'alt', ...(value ? { value } : { op: 'unset' }), base: await base(me, 'hand-block', 'artworks', id) }] }); assert.equal(r.status, 200, JSON.stringify(r.body))
  const p = await publish(me, 'hand-block', r.body.changes.map((c: Change) => c.id)); assert.equal(p.status, 200, JSON.stringify(p.body))
}
const estimate = async (l: string[], more: object = {}, as = me) => ask<Estimate>('POST', `${M}/make/estimate`, as, { kind: 'describe', records: l.map(rec), ...more })
const job = async (id: string) => (await ask<{ items: JobAnswer[] }>('GET', `${M}/jobs`, me)).body.items.find((x) => x.id === id)!
const settled = async (id: string) => { for (let i = 0; i < 400; i++) { const j = await job(id), r = await db.one<{ lease: string | null }>('SELECT lease FROM sd_makes WHERE job = $1', [id]); if (!['waiting', 'running'].includes(j.state) && !r?.lease) return j; await new Promise((ok) => setTimeout(ok, 25)) } throw new Error('it does not end') }
const make = async (l: string[], more: object = {}) => { const r = await ask('POST', `${M}/make`, me, { kind: 'describe', records: l.map(rec), most: 100, ...more }); assert.equal(r.status, 201, JSON.stringify(r.body)); return settled(r.body.id) }
const proposals = async (id: string) => (await ask<{ items: Change[] }>('GET', `${M}/changes?state=proposed&job=${id}`, me)).body.items
const limits = async (b: object) => { const r = await ask('PUT', `${M}/agent/limits`, me, b); assert.equal(r.status, 200); return r.body }
const today = async () => (await ask('GET', `${M}/agent/limits`, me)).body.today as { money: number; acts: number }

test('which picture a text speaks of, where it may come from, and how each company is sent one', async () => {
  const clay = await findMuseum(db, 'clay'), stone = await findMuseum(db, 'stone'), block = await findMuseum(db, 'hand-block'), t = (m: typeof clay, id: string) => m.manifest!.types.find((x) => x.id === id)!
  assert.equal(pictureOf(t(clay, 'artworks'), { image: '/a.jpg', highRes: '/b.jpg' }, 'alt'), '/a.jpg'); assert.equal(pictureOf(t(block, 'objects'), { props: { image: '/print.jpg', logo: '/l.png' } }, 'alt'), null, 'a part of a thing is not the thing'); assert.equal(pictureOf(t(clay, 'artworks'), {}, 'alt'), null)
  assert.equal(pictureOf(t(stone, 'listings'), { photos: [{ src: '/1.jpg' }, { src: '/2.jpg' }] }, 'photos[1].alt'), '/2.jpg')
  assert.deepEqual(sourceOf(clay, '/artworks/x.jpg'), { url: new URL('/artworks/x.jpg', clay.address!).href })
  for (const v of ['https://elsewhere.example/x.jpg', '//elsewhere.example/x.jpg', 'http://127.0.0.1/x', 'data:image/png;base64,AA', 'file:///etc/passwd']) assert.equal(sourceOf(clay, v), null, v)
  assert.equal(kindOf(PNG), 'image/png'); assert.equal(kindOf(Buffer.from('<svg xmlns="x">')), null)
  const p = { mime: 'image/png', data: 'AA' }, text = 'words'
  assert.deepEqual(COMPANIES.anthropic.begin(text, p), [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: 'image/png', data: 'AA' } }, { type: 'text', text }] }])
  assert.deepEqual(COMPANIES.openai.begin(text, p), [{ role: 'user', content: [{ type: 'input_image', image_url: 'data:image/png;base64,AA', detail: 'high' }, { type: 'input_text', text }] }])
  assert.deepEqual(COMPANIES.google.begin(text, p), [{ type: 'user_input', content: [{ type: 'image', mime_type: 'image/png', data: 'AA' }, { type: 'text', text }] }]); assert.deepEqual(COMPANIES.anthropic.begin(text), [{ role: 'user', content: text }])
})

test('without a key nothing is sent; then the estimate says what it costs, where the pictures go and what is left out', async () => {
  const none = await estimate(ids.slice(0, 1)); assert.equal(none.body.pictures, 0); assert.match(none.body.skipped[0].why, /There is no key/)
  assert.equal((await ask('PUT', `${M}/key`, me, { key: `sk-ant-${'k'.repeat(40)}wxyz`, limit: 5000 })).status, 200); const s = (await ask<Services>('GET', `${M}/services`, me)).body.uses.find((u) => u.use === 'pictures')!; assert.deepEqual([s.usable, s.service], [true, 'anthropic'])
  await empty(ids[0], 'By a person'); await empty(ids[1]); const e = (await estimate([ids[0], ids[1], 'no-such'])).body
  assert.deepEqual([e.pictures, e.sounds, e.records, e.room], [1, 0, 0, true]); assert.ok(e.rupees > 0); assert.match(e.sends, /^These pictures, each with the title of its record, are sent to Anthropic/); assert.deepEqual(e.skipped.map((x) => x.why), ['A person has written a text for it.', 'There is no such record.'])
  assert.equal((await estimate([ids[0]], { again: true })).body.pictures, 0, 'a person’s words are never done again')
  const l = await ask<Estimate>('POST', '/museums/stone/make/estimate', me, { kind: 'describe', records: [{ type: 'makers', id: 'x' }] }); assert.equal(l.body.pictures, 0); assert.equal(turns.length, 0); assert.equal(fetched.length, 0)
  await grant(db, 'looks@example.org', 'hand-block', 'viewer'); assert.equal((await estimate(ids, {}, await signIn(db, 'looks@example.org'))).status, 403)
  // whoever may only translate would pay for what cannot be proposed
  await grant(db, 'words@example.org', 'hand-block', 'translator'); assert.equal((await estimate(ids, {}, await signIn(db, 'words@example.org'))).status, 403)
})

test('one is described: the picture and the title are sent, a marked proposal comes, paid and counted; nothing a visitor sees moves', async () => {
  const was = await photograph(db), t0 = await today(), j = await make([ids[1]]); assert.equal(j.state, 'proposed', JSON.stringify(j.steps)); assert.deepEqual([j.kind, j.agent], ['describe', 'The describer of pictures'])
  const [c] = await proposals(j.id); assert.deepEqual([c.path, c.after, c.made!.how, c.made!.service, c.made!.taken, c.by], ['alt', 'A round black kettle with a handle of cane.', 'description', 'anthropic', null, OWNER]); assert.match(c.why!, /Described by a machine/)
  const p = turns.at(-1)!, content = p.messages[0].content as { type: string; text?: string }[]; assert.deepEqual(content.map((x) => x.type), ['image', 'text']); assert.deepEqual(Object.keys(JSON.parse(content[1].text!)), ['title']); assert.match(p.system as string, /Give no name, maker, place, age/); assert.ok(fetched.at(-1)!.startsWith('https://'))
  // 1000 read at $4 and 100 written at $20, a hundred rupees to the dollar
  assert.ok(Math.abs(j.cost! - 0.6) < 1e-9, String(j.cost)); const t1 = await today(); assert.ok(Math.abs(t1.money - t0.money - 0.6) < 1e-9); assert.equal(t1.acts, t0.acts + 1)
  const now = await photograph(db); for (const m of ['clay', 'stone', 'hand-block', 'metal']) assert.deepEqual(theirs(now[m]), theirs(was[m]), m)
  assert.match((await estimate([ids[1]])).body.skipped[0].why, /waits already/)
  // taken and published it is still a machine's: done again only when asked for; changed by a person, never
  const d = (await ask('POST', `${M}/changes/decide`, me, { ids: [c.id], take: true })).body.changes; assert.equal((await publish(me, 'hand-block', d.map((x: Change) => x.id))).status, 200)
  const e = (await estimate([ids[1]])).body; assert.deepEqual([e.pictures, e.skipped[0].why], [0, 'A machine has described it already.']); assert.equal((await estimate([ids[1]], { again: true })).body.pictures, 1)
  await empty(ids[1], 'By a person now'); assert.equal((await estimate([ids[1]], { again: true })).body.pictures, 0)
})

test('what cannot be sent costs nothing; what cannot be used is paid and not proposed', async () => {
  await empty(ids[2]); const n = turns.length
  for (const [p, why] of [[() => Buffer.from('<svg/>'), /no JPEG, PNG or WebP/], [() => null, /is not there/], [() => { throw new Error('x') }, /could not be fetched/]] as [typeof picture, RegExp][]) { picture = p; const j = await make([ids[2]]); assert.equal(j.state, 'failed'); assert.match(JSON.stringify(j.steps), why); assert.equal(j.cost ?? 0, 0) }
  picture = () => PNG; assert.equal(turns.length, n)
  for (const s of ['NONE', '', 'x'.repeat(500)]) { said = () => s; const j = await make([ids[2]]); assert.equal(j.state, 'failed'); assert.ok(j.cost! > 0); assert.equal((await proposals(j.id)).length, 0) }
  // somebody writes while it is being made
  let write = async () => {}; said = () => 'Something.'; setPictures(async () => { await write(); return PNG })
  write = async () => { const r = await ask('POST', `${M}/changes`, me, { edits: [{ ...rec(ids[2]), path: 'alt', value: 'Mine', base: await base(me, 'hand-block', 'artworks', ids[2]) }] }); assert.equal(r.status, 200) }
  const j = await make([ids[2]]); assert.equal(j.state, 'failed'); assert.match(JSON.stringify(j.steps), /Somebody has written a text meanwhile/); assert.equal((await proposals(j.id)).length, 0); setPictures(async (u) => { fetched.push(u); return picture() })
})

test('the day’s limits hold: money and acts pause the job before anything is paid, and it goes on where it was', async () => {
  said = () => 'A bowl.'; await empty(ids[3]); await empty(ids[4]); const t = await today(), n = turns.length
  await limits({ acts: t.acts + 1 }); const j = await make([ids[3], ids[4]]); assert.equal(j.state, 'paused', JSON.stringify(j.steps)); assert.match(JSON.stringify(j.steps.at(-1)), /acts .*in a day are done/); assert.equal(turns.length, n + 1); assert.equal((await proposals(j.id)).length, 1)
  assert.equal((await ask('POST', `${M}/make`, me, { kind: 'describe', records: [rec(ids[4])], most: 100 })).body.error, 'day_full')
  await limits({}); assert.equal((await ask('PATCH', `${M}/jobs/${j.id}`, me, { state: 'waiting' })).status, 200); await doWhatIsDue(db); const k = await settled(j.id); assert.equal(k.state, 'proposed'); assert.equal((await proposals(j.id)).length, 2); assert.equal(turns.length, n + 2)
  await empty(ids[5]); await limits({ money: 0.01 }); const e = (await estimate([ids[5]])).body; assert.equal(e.room, false); assert.match(e.why!, /in a day are used up/); await limits({})
})

test('the price is never more than what was said before', () => { const s = { service: 'anthropic', model: 'claude-opus-5-6', language: 'English', title: 'x', most: 400 } as const; assert.ok(atMost(s) >= ((4784 + 1500) * 4 + 4000 * 20) / 1e6 * 100) })
