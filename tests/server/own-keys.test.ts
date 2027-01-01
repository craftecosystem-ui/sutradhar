/** Keys of a person's own: who sees them, what they pay for, what happens when they cannot pay, and that the museum never pays in their place. The companies are played here; nobody is called. */
import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import { forgetStrayKeys } from '../../src/server/agent/askers'
import { COMPANIES } from '../../src/server/agent/companies'
import { hold, letGo, settle } from '../../src/server/agent/money'
import { setPictures } from '../../src/server/agent/pictures'
import { ROUTES } from '../../src/server/api/routes'
import { hashOf } from '../../src/server/auth/session'
import type { Db } from '../../src/server/db'
import { setFiles } from '../../src/server/museum/storage'
import type { AgentAskers, AgentLimits, Change, Estimate, MyServices, Services, Spending, Use } from '../../src/shared/types'
import { base, grant, HOME, memoryFiles, publish, realWorld } from './museums'
import { atRest, clear, giveKey, itemOf, keyOf, mine, NAMES, noStandIns, play, standIns, THREE } from './three'
import { ask, OWNER, signIn } from './world'

const M = '/museums/clay', H = '/museums/hand-block', KETTLE = { type: 'artworks', id: 'clay-c-01', exhibition: HOME.clay }, WORDS = { kind: 'translate', records: [KETTLE], langs: ['hi'], paths: ['title'], again: true }
const MUSEUMS = keyOf('anthropic', 'museum', 'wxyz'), PNG = Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'), Buffer.from('dots')])
let db: Db, me: string, pictures: string[] = []
before(async () => {
  db = await realWorld(); me = await signIn(db, OWNER); setFiles(memoryFiles().of); setPictures(async () => PNG)
  process.env.SUTRADHAR_SEAL = 'a word that is long enough to lock with'; process.env.SUTRADHAR_RUPEES_PER_DOLLAR = '100'
  standIns()
  // both museums have a key and money: whatever goes wrong with a person's own key, these could pay
  for (const m of [M, H]) { assert.equal((await ask('PUT', `${m}/services/anthropic`, me, { key: MUSEUMS })).status, 200); assert.equal((await ask('PUT', `${m}/money`, me, { limit: 5000 })).status, 200) }
  pictures = (await ask('GET', `${H}/records?type=artworks&limit=6`, me)).body.items.map((x: { id: string }) => x.id)
})
after(async () => { noStandIns(); setPictures(); setFiles(undefined); await db.close() })
beforeEach(clear)

const person = async (name: string, role = 'curator') => { for (const m of ['clay', 'hand-block']) await grant(db, `${name}@example.org`, m, role); return signIn(db, `${name}@example.org`) }
const idOf = async (name: string) => (await db.one<{ id: string }>('SELECT id FROM users WHERE email = $1', [`${name}@example.org`]))!.id
const start = (as: string, request = 'Look') => ask('POST', `${M}/jobs`, as, { request, own: true })
const run = async (as: string, request?: string) => { const r = await start(as, request); assert.equal(r.status, 201, JSON.stringify(r.body)); return { id: r.body.id as string, ...(await atRest(db, r.body.id)) } }
const make = async (as: string, b: object, m = M) => { const r = await ask('POST', `${m}/make`, as, { ...b, most: 100 }); assert.equal(r.status, 201, JSON.stringify(r.body)); return { id: r.body.id as string, ...(await atRest(db, r.body.id)) } }
const estimate = async (as: string, b: object, m = M) => (await ask<Estimate>('POST', `${m}/make/estimate`, as, b)).body
const refuse = async (job: string) => { const l = (await ask<{ items: Change[] }>('GET', `${M}/changes?state=proposed&job=${job}`, me)).body.items; if (l.length) assert.equal((await ask('POST', `${M}/changes/decide`, me, { ids: l.map((x) => x.id), take: false })).status, 200); return l }
const payerOf = async (as: string, u: Use) => (await ask<Services>('GET', `${M}/services`, as)).body.uses.find((x) => x.use === u)!
const paid = async () => Number((await db.one<{ n: number }>('SELECT coalesce(sum(rupees), 0) AS n FROM sd_spend'))!.n)
const near = (a: number, b: number, what = '') => assert.ok(Math.abs(a - b) < 1e-6, `${what} ${a} ${b}`)
const whose = () => [...new Set(play.heard.map((h) => h.key))]
/** For visitors, without a text for the picture, so that it may be described. */
async function empty(id: string) {
  const r = await ask('POST', `${H}/changes`, me, { edits: [{ type: 'artworks', id, exhibition: HOME['hand-block'], path: 'alt', op: 'unset', base: await base(me, 'hand-block', 'artworks', id) }] }); assert.equal(r.status, 200, JSON.stringify(r.body))
  const p = await publish(me, 'hand-block', r.body.changes.map((c: Change) => c.id)); assert.equal(p.status, 200, JSON.stringify(p.body))
}

for (const [i, c] of THREE.entries()) test(`${NAMES[c]}, from end to end: tried, kept, used for all it can do, counted for its person alone, said plainly when it cannot pay, taken away`, async () => {
  const name = `with-${c}`, as = await person(name), key = keyOf(c, name), was = itemOf(await mine(as), c), other = THREE.find((x) => x !== c)!
  assert.deepEqual([was.name, was.usable, was.why, was.uses, was.key], [NAMES[c], true, null, ['agent', 'translate', 'pictures'], null])
  // tried at the company before it is kept; what is wrong is said with its name, and nothing is kept
  for (const [bad, says] of [[keyOf(c, 'refused'), /does not accept this key/], [keyOf(c, 'empty'), /no credit left/], [keyOf(c, 'small'), /does not let this key use the model/], ['hello', /./], [keyOf(other, 'x'), /./]] as const) {
    const r = await ask('PUT', `/me/services/${c}`, as, { key: bad })
    assert.deepEqual([r.status, r.body.field], [400, 'key'], `${bad.slice(0, 20)} ${JSON.stringify(r.body)}`); assert.match(r.body.message, says); if (/refused|empty|small/.test(bad)) assert.ok(r.body.message.includes(NAMES[c]), r.body.message)
  }
  assert.equal(itemOf(await mine(as), c).key, null)
  const kept = await ask<MyServices>('PUT', `/me/services/${c}`, as, { key }); assert.equal(kept.status, 200, JSON.stringify(kept.body)); assert.equal(itemOf(kept.body, c).key!.last4, '4321'); assert.deepEqual(kept.body.money, { limit: null, spent: 0, held: 0, rupeesPerDollar: 100 })
  // without a limit of their own nothing begins, though the museum has both key and money
  const none = await start(as); assert.deepEqual([none.status, none.body.error], [409, 'no_money']); assert.match(none.body.message, /one’s own.*no limit.*The museum is not charged instead/); assert.equal(play.heard.length, 0)
  assert.equal((await ask('PUT', '/me/services/money', as, { limit: 500 })).status, 200)
  for (const u of ['agent', 'translate', 'pictures'] as const) { const x = await payerOf(as, u); assert.deepEqual([x.usable, x.why, x.pays, x.withheld], [true, null, 'me', null], u) }
  const texts = await payerOf(as, 'texts'); assert.deepEqual([texts.usable, texts.pays], [false, null], 'short texts are made with no company yet')

  // the agent, a translation and a picture
  const before = await paid(), look = await run(as); assert.deepEqual([look.state, look.last], ['done', 'Looked.'], look.steps.join(' | ')); assert.ok(look.cost > 0)
  const e = await estimate(as, WORDS); assert.equal(e.room, true, String(e.why)); assert.deepEqual(e.by.map((x) => x.service), [c]); assert.ok(e.sends.includes(NAMES[c])); assert.match(e.sends, /paid with your own key/)
  const words = await make(as, WORDS), l = await refuse(words.id); assert.equal(words.state, 'proposed', words.steps.join(' | ')); assert.deepEqual(l.map((x) => [x.path, x.made!.service]), [['i18n.hi.title', c]])
  await empty(pictures[i]); const seen = await make(as, { kind: 'describe', records: [{ type: 'artworks', id: pictures[i], exhibition: HOME['hand-block'] }] }, H); assert.equal(seen.state, 'proposed', seen.steps.join(' | '))
  assert.deepEqual(play.heard.map((h) => [h.company, h.kind, h.model]), (['agent', 'translate', 'pictures'] as const).map((k) => [c, k, COMPANIES[c].models[0]])); assert.deepEqual(whose(), [key])
  const now = (await mine(as)).money; near(now.spent, look.cost + words.cost + seen.cost, 'their own'); assert.equal(now.held, 0); assert.equal(await paid(), before, 'the museum pays nothing')

  // refused by the company, or without credit: it stops, names the company, and the museum's key is not taken
  for (const [fail, says] of [['key', /does not accept the own key/], ['credit', /has no credit left/], ['model', /use the model/]] as const) {
    play.fail = fail; for (const j of [await run(as), await make(as, WORDS)]) { assert.equal(j.state, 'failed'); assert.match(j.last, says); assert.ok(j.last.includes(NAMES[c])); assert.match(j.last, /The museum is not charged instead/); assert.ok(!j.last.includes('4321') && !j.last.includes(name)) }
    play.fail = null
  }
  assert.deepEqual(whose(), [key]); assert.equal(await paid(), before)
  // it lies locked, and stands nowhere else: not in the log, a job or an answer, and not even that there is one
  const all = JSON.stringify([kept.body, await db.query('SELECT * FROM sd_person_keys'), await db.query('SELECT * FROM sd_log'), await db.query('SELECT steps FROM sd_jobs'), (await ask('GET', `${M}/services`, me)).body, (await ask('GET', '/log?museum=clay', me)).body]); assert.ok(!all.includes(key.slice(0, 20)))

  const gone = await ask<MyServices>('DELETE', `/me/services/${c}`, as); assert.equal(gone.status, 200); assert.equal(itemOf(gone.body, c).key, null); assert.equal(gone.body.money.limit, 500, 'the limit stays')
  clear(); assert.equal((await payerOf(as, 'agent')).pays, 'museum'); assert.equal((await run(as)).state, 'done'); assert.deepEqual(whose(), [MUSEUMS]); assert.ok(await paid() > before, 'from now on the museum pays again')
})

test('with keys of all three: the company the museum chose goes first, with the model it chose; without that one, the first that can', async () => {
  const as = await person('all-three'), key = (c: typeof THREE[number]) => keyOf(c, 'all-three')
  for (const c of THREE) { await giveKey(as, c, key(c)); assert.equal((await ask('PUT', `${M}/services/${c}`, me, { key: c === 'anthropic' ? MUSEUMS : keyOf(c, 'museum') })).status, 200) }
  for (const c of THREE) {
    const model = COMPANIES[c].models.at(-1)!; clear(); assert.equal((await ask('PUT', `${M}/uses/agent`, me, { service: c, model })).status, 200); assert.equal((await ask('PUT', `${M}/uses/translate`, me, { service: c })).status, 200)
    assert.equal((await run(as)).state, 'done'); await refuse((await make(as, WORDS)).id)
    assert.deepEqual(play.heard.map((h) => [h.company, h.key]), [[c, key(c)], [c, key(c)]]); assert.equal(play.heard[0].model, model)
    const u = await payerOf(as, 'agent'); assert.deepEqual([u.pays, u.service, u.chosen], ['me', c, true])
  }
  // the museum has chosen Google; their own from Google goes: another of theirs pays, never the museum's
  clear(); await ask('DELETE', '/me/services/google', as); const u = await payerOf(as, 'agent'); assert.deepEqual([u.pays, u.service, u.usable], ['me', 'google', true], 'what the museum has chosen still stands there')
  assert.equal((await run(as)).state, 'done'); assert.deepEqual(play.heard.map((h) => [h.key, h.model]), [[key('anthropic'), COMPANIES.anthropic.models[0]]])
  for (const c of ['openai', 'google']) assert.equal((await ask('DELETE', `${M}/services/${c}`, me)).status, 200)
  for (const x of ['agent', 'translate']) assert.equal((await ask('PUT', `${M}/uses/${x}`, me, { service: null })).status, 200)
})

test('nobody sees, uses or changes the key of another; owners neither, and no agent', async () => {
  const a = await person('asha'), b = await person('bina'), A = keyOf('anthropic', 'asha', '1111'), B = keyOf('openai', 'bina', '2222'); await giveKey(a, 'anthropic', A); await giveKey(b, 'openai', B)
  for (const as of [b, me]) { const r = await ask<MyServices>('GET', `/me/services?person=${await idOf('asha')}`, as); assert.equal(itemOf(r.body, 'anthropic').key, null); assert.equal(JSON.stringify(r.body).includes('1111'), false) }
  for (const p of [`${M}/services`, '/services', '/people', `${M}/spending`, `${M}/agent/people`]) assert.ok(!JSON.stringify((await ask('GET', p, me)).body).includes('1111'), p)
  // no other person is taken from what is asked
  const other = keyOf('anthropic', 'owners', '3333'), id = await idOf('asha'); assert.equal((await ask('PUT', `/me/services/anthropic?person=${id}`, me, { key: other, person: id })).status, 200); assert.equal((await ask('DELETE', `/me/services/anthropic?person=${id}`, me, { person: id })).status, 200); assert.equal((await ask('PUT', '/me/services/money', me, { limit: 1, person: id })).status, 200)
  const still = await mine(a); assert.deepEqual([itemOf(still, 'anthropic').key!.last4, still.money.limit], ['1111', 500])
  // who goes on with a conversation pays for it
  const j = await run(a); assert.equal(play.heard.at(-1)!.key, A)
  assert.equal((await ask('POST', `${M}/jobs/${j.id}/say`, b, { text: 'And the lamps?' })).status, 200); const more = await atRest(db, j.id); assert.equal(more.state, 'done', more.steps.join(' | ')); assert.equal(play.heard.at(-1)!.key, B); assert.match(more.steps.join(' | '), /From here on it is paid with the own key of whoever let it go on/)
  const c = await person('without'); assert.equal((await ask('POST', `${M}/jobs/${j.id}/say`, c, { text: 'And the bells?' })).status, 200); assert.match((await atRest(db, j.id)).steps.join(' | '), /From here on it is paid with the key the museum uses/); assert.equal(play.heard.at(-1)!.key, MUSEUMS)
  // while it works with somebody's key, nobody else speaks to it
  let no = 0; play.next = [async () => { no = (await ask('POST', `${M}/jobs/${(await db.one<{ id: string }>("SELECT id FROM sd_jobs WHERE state = 'running'"))!.id}/say`, b, { text: 'Me too' })).status; return { text: 'Looked.' } }]; await run(a); assert.equal(no, 409)
  // the same row under another person, or another company, does not open
  const sealed = (await db.one<{ sealed: string }>('SELECT sealed FROM sd_person_keys WHERE person = $1', [id]))!.sealed, c_ = await idOf('without'); clear()
  await db.run("INSERT INTO sd_person_keys (person, service, sealed, last4) VALUES ($1, 'anthropic', $2, '1111')", [c_, sealed]); await ask('PUT', '/me/services/money', c, { limit: 500 })
  const s = await start(c); assert.equal(s.status, 201); for (let i = 0; i < 200 && !(await db.one('SELECT 1 FROM sd_runs WHERE job = $1 AND lease IS NULL AND tries > 0', [s.body.id])); i++) await new Promise((ok) => setTimeout(ok, 25))
  assert.equal(play.heard.length, 0, 'neither with the stolen key nor with the museum’s'); await ask('PATCH', `${M}/jobs/${s.body.id}`, c, { state: 'stopped' }); await ask('DELETE', '/me/services/anthropic', c)
  // the addresses: for people who are signed in, lately where they change anything, and never for an agent
  const l = ROUTES.filter((r) => r.path.startsWith('/me/services')); assert.equal(l.length, 4); assert.ok(l.every((r) => r.agents === 'never' && r.for === 'signed-in' && (r.method === 'GET' || r.fresh === true)))
  assert.equal((await ask('GET', '/me/services')).status, 401)
  await db.run("UPDATE sessions SET created_at = now() - interval '13 hours' WHERE token_hash = $1", [hashOf(b.split('=')[1])])
  for (const [method, path, body] of [['PUT', '/me/services/openai', { key: B }], ['DELETE', '/me/services/openai', undefined], ['PUT', '/me/services/money', { limit: 5 }]] as const) { const r = await ask(method, path, b, body); assert.deepEqual([r.status, r.body.error], [401, 'sign_in_again'], path) }
  assert.equal(itemOf(await mine(b), 'openai').key!.last4, '2222', 'to look needs none'); assert.equal((await ask('GET', '/me/services/other', a)).status >= 400, true); assert.equal((await ask('PUT', '/me/services/other', a, { key: A })).status, 404)
  for (const limit of [0, -1, '5', null, 1e8]) assert.equal((await ask('PUT', '/me/services/money', a, { limit })).body.field, 'limit', String(limit))
})

test('the limit is theirs alone: reached, it stops and the museum does not pay; the museum’s limits do not hold it back, and it uses none of them up', async () => {
  const as = await person('money'), key = keyOf('anthropic', 'money'); await giveKey(as, 'anthropic', key)
  const spending = async () => (await ask<Spending>('GET', `${M}/spending`, me)).body, museum = async () => (await ask<Services>('GET', `${M}/services`, me)).body.money, s0 = await spending(), m0 = await museum()
  // the museum's month is used up, and its day; the person's own key works
  await ask('PUT', `${M}/money`, me, { limit: 0.01 }); assert.equal((await ask<AgentLimits>('PUT', `${M}/agent/limits`, me, { money: 0.01 })).status, 200)
  const without = await person('poor'); assert.equal((await start(without)).body.error, 'no_money'); const j = await run(as); assert.equal(j.state, 'done', j.steps.join(' | ')); const t = await make(as, WORDS); assert.equal(t.state, 'proposed', t.steps.join(' | ')); await refuse(t.id)
  const s1 = await spending(), m1 = await museum(); assert.deepEqual([s1.total, s1.by, s1.jobs], [s0.total, s0.by, s0.jobs]); near(s1.byPeople - s0.byPeople, j.cost + t.cost, 'shown apart'); assert.deepEqual([m1.spent, m1.held], [m0.spent, m0.held]); assert.ok(!JSON.stringify(s1).includes('money@example.org'), 'without names')
  near((await ask<AgentLimits & { today: { money: number } }>('GET', `${M}/agent/limits`, me)).body.today.money, Number((await db.one<{ n: number }>("SELECT coalesce(sum(rupees), 0) AS n FROM sd_spend WHERE museum = 'clay' AND what IN ('agent', 'pictures')"))!.n), 'the day is the museum’s money')
  await ask('PUT', `${M}/agent/limits`, me, { money: null }); await ask('PUT', `${M}/money`, me, { limit: 5000 })
  // what the museum has stopped is stopped for everybody, whoever pays
  await ask('PUT', `${M}/stop`, me, { on: true }); assert.equal((await start(as)).body.error, 'stopped'); assert.equal((await ask('POST', `${M}/make`, as, { ...WORDS, most: 100 })).body.error, 'stopped'); await ask('PUT', `${M}/stop`, me, { on: false })
  // reached before it begins
  clear(); const before = await paid(); await ask('PUT', '/me/services/money', as, { limit: 1 }); const no = await start(as); assert.equal(no.body.error, 'no_money'); assert.match(no.body.message, /limit for the key of one’s own.*is reached.*The museum is not charged instead/)
  const e = await estimate(as, WORDS); assert.equal(e.room, false); assert.match(e.why!, /The museum is not charged instead/); assert.equal((await ask('POST', `${M}/make`, as, { ...WORDS, most: 100 })).body.error, 'no_money'); assert.equal(play.heard.length, 0)
  // reached in the middle; the key taken away in the middle: in the job, where others read it, stands no amount that only they know
  await ask('PUT', '/me/services/money', as, { limit: 500 }); play.next = [async () => { await ask('PUT', '/me/services/money', as, { limit: 1 }); return { calls: [['list_museums', {}]] } }]
  const half = await run(as); assert.equal(half.state, 'stopped'); assert.match(half.last, /limit for the key of one’s own.*is reached/); assert.ok(!half.last.includes('₹')); assert.equal(play.heard.length, 1)
  await ask('PUT', '/me/services/money', as, { limit: 500 }); play.next = [async () => { await ask('DELETE', '/me/services/anthropic', as); return { calls: [['list_museums', {}]] } }]
  const gone = await run(as); assert.equal(gone.state, 'stopped'); assert.match(gone.last, /own key from Anthropic that this was begun with is there no more.*The museum is not charged instead/); assert.equal(play.heard.length, 2)
  assert.deepEqual(whose(), [key]); assert.equal(await paid(), before)
})

test('two at once do not pass the person’s own limit together, in one museum or in two', async () => {
  await person('twice'); const id = await idOf('twice'), one = (museum: string) => hold(db, { museum, job: 'x', service: 'anthropic', model: 'm', use: 'guide', shared: false, person: id, own: true }, 60)
  await assert.rejects(one('clay'), /no limit has been set yet/); await db.run('INSERT INTO sd_person_money (person, month_limit) VALUES ($1, 100)', [id])
  const r = await Promise.allSettled([one('clay'), one('hand-block'), one('clay')]), ok = r.flatMap((x) => (x.status === 'fulfilled' ? [x.value] : [])); assert.equal(ok.length, 1); assert.match(String((r.find((x) => x.status === 'rejected') as PromiseRejectedResult).reason), /more than is left this month/)
  const row = () => db.one<{ n: number; held: number }>('SELECT coalesce(sum(rupees), 0) AS n, count(*) FILTER (WHERE held) AS held FROM sd_person_spend WHERE person = $1', [id])
  await letGo(db, ok[0]); assert.equal(Number((await row())!.n), 0); const again = await one('clay'); await settle(db, again, 12); const x = (await row())!; assert.deepEqual([Number(x.n), Number(x.held)], [12, 0])
  assert.equal(Number((await db.one<{ n: number }>("SELECT count(*) AS n FROM sd_spend WHERE job = 'x'"))!.n), 0)
})

test('a translator needs the owner’s tick only where the museum pays; whoever only looks gains nothing by a key', async () => {
  const as = await person('words', 'translator'), you = async () => (await ask<AgentAskers>('GET', `${M}/agent/people`, as)).body.you
  const no = await start(as); assert.deepEqual([no.status, no.body.error], [403, 'not_allowed']); assert.equal((await estimate(as, WORDS)).room, false); assert.equal((await you()).may, false)
  await giveKey(as, 'google', keyOf('google', 'words')); assert.equal((await you()).may, true)
  const e = await estimate(as, WORDS); assert.equal(e.room, true, String(e.why)); const j = await make(as, WORDS); assert.equal(j.state, 'proposed', j.steps.join(' | ')); await refuse(j.id); assert.equal((await run(as)).state, 'done'); assert.deepEqual(whose(), [keyOf('google', 'words')])
  // what their own key pays does not use up what an owner has allowed them
  assert.equal((await ask('PUT', `${M}/agent/people`, me, { address: 'words@example.org', limit: 50 })).status, 200); assert.equal((await you()).spent, 0); await ask('PUT', `${M}/agent/people`, me, { address: 'words@example.org', limit: null })
  await ask('DELETE', '/me/services/google', as); assert.equal((await start(as)).status, 403)
  const looks = await person('looks', 'viewer'), r = await ask('PUT', '/me/services/google', looks, { key: keyOf('google', 'looks') }); assert.deepEqual([r.status, r.body.error], [403, 'not_allowed']); assert.equal((await ask('PUT', '/me/services/money', looks, { limit: 5 })).status, 403)
  // somebody who had one, and may only look by now: it starts nothing, and they can still take it away
  const was = await person('was'); await giveKey(was, 'google', keyOf('google', 'was')); await person('was', 'viewer'); clear(); assert.equal((await start(was)).status, 403); assert.equal((await ask('POST', `${M}/make`, was, { ...WORDS, most: 5 })).status, 403); assert.equal(play.heard.length, 0)
  assert.equal((await ask('DELETE', '/me/services/google', was)).status, 200); assert.equal(Number((await db.one<{ n: number }>('SELECT count(*) AS n FROM sd_person_keys WHERE person = $1', [await idOf('was')]))!.n), 0)
})

test('what was begun with one key and is let go on by another: paid by who lets it, or asked for anew when their company is another', async () => {
  const a = await person('first'), g = await person('google-only'), own = keyOf('anthropic', 'first'); await giveKey(g, 'google', keyOf('google', 'google-only'))
  play.fail = 'credit'; const j = await make(me, WORDS); assert.equal(j.state, 'failed'); assert.doesNotMatch(j.last, /own key/, 'the museum’s own account'); play.fail = null; clear()
  const no = await ask('PATCH', `${M}/jobs/${j.id}`, g, { state: 'waiting' }); assert.equal(no.status, 409); assert.match(no.body.message, /begun with Anthropic.*your own key is from Google.*anew/); assert.equal(play.heard.length, 0)
  await giveKey(a, 'anthropic', own); assert.equal((await ask('PATCH', `${M}/jobs/${j.id}`, a, { state: 'waiting' })).status, 200); const done = await atRest(db, j.id); assert.equal(done.state, 'proposed', done.steps.join(' | ')); assert.match(done.steps.join(' | '), /From here on it is paid with the own key/); assert.deepEqual(whose(), [own]); await refuse(j.id)
})

test('the guide keeps the voices the museum chose; for each company its person’s key goes before the museum’s, and the estimate says so', async () => {
  const SARVAM = keyOf('sarvam', 'guide'), ELEVEN = keyOf('elevenlabs', 'museum'), as = await person('guide'), body = { kind: 'guide', records: [KETTLE], langs: ['en', 'hi'] }
  assert.equal((await ask('PUT', `${M}/services/elevenlabs`, me, { key: ELEVEN })).status, 200); assert.equal((await ask('PUT', `${M}/uses/guide`, me, { voices: { en: { service: 'elevenlabs', model: 'eleven_v4', voice: 'v1' } } })).status, 200)
  // an owner may look at voices, hear and choose them with a key of their own, where the museum has none of that company; nobody else is told
  const offers = async (who: string, u: Use) => (await payerOf(who, u)).offers.map((x) => x.service), others = async (who: string) => Promise.all((['agent', 'translate', 'pictures', 'sounds', 'listen'] as const).map((u) => offers(who, u))), had = await others(me); assert.deepEqual(await offers(me, 'guide'), ['elevenlabs'])
  assert.equal((await ask('GET', `${M}/voices?service=sarvam&lang=hi`, me)).status, 409); await giveKey(me, 'sarvam', keyOf('sarvam', 'owners'))
  assert.deepEqual(await offers(me, 'guide'), ['elevenlabs', 'sarvam']); assert.deepEqual(await offers(as, 'guide'), ['elevenlabs']); assert.deepEqual(await others(me), had, 'other work is chosen among the museum’s companies, as before')
  const its0 = await paid(), mine0 = (await mine(me)).money.spent, heard = await ask('POST', `${M}/voices/hear`, me, { service: 'sarvam', model: 'bulbul:v3', voice: 'ishita', lang: 'hi', text: 'नमस्ते' }); assert.equal(heard.status, 200, JSON.stringify(heard.body)); assert.equal(play.spoken.at(-1)!.key, keyOf('sarvam', 'owners')); assert.ok((await mine(me)).money.spent > mine0); assert.equal(await paid(), its0); clear()
  assert.equal((await ask('GET', `${M}/voices?service=sarvam&lang=hi`, me)).status, 200)
  const v = await ask('PUT', `${M}/uses/guide`, me, { voices: { hi: { service: 'sarvam', model: 'bulbul:v3', voice: 'ishita' } } }); assert.equal(v.status, 200, JSON.stringify(v.body)); await ask('DELETE', '/me/services/sarvam', me)
  await db.run(`UPDATE content_items SET json = jsonb_set(json, '{i18n}', '{"hi":{"title":"केतली","description":"यह एक केतली है।"}}') WHERE exhibition_id = $1 AND collection = 'artworks' AND id = 'clay-c-01'`, [HOME.clay])
  const before = await estimate(as, body); assert.deepEqual(before.by.map((x) => x.service), ['elevenlabs']); assert.match(before.skipped.find((x) => x.lang === 'hi')!.why, /no key from Sarvam/)
  await giveKey(as, 'sarvam', SARVAM); const e = await estimate(as, body); assert.deepEqual(e.by.map((x) => x.service).sort(), ['elevenlabs', 'sarvam']); assert.match(e.sends, /What goes to Sarvam is paid with your own key, the rest by the museum/); assert.equal((await payerOf(as, 'guide')).pays, 'museum', 'not all of it is theirs')
  const was = await paid(), j = await make(as, body); assert.equal(j.state, 'proposed', j.steps.join(' | ')); assert.deepEqual([...new Set(play.spoken.map((x) => `${x.service} ${x.key}`))].sort(), [`elevenlabs ${ELEVEN}`, `sarvam ${SARVAM}`])
  const own = (await mine(as)).money.spent, its = await paid() - was; assert.ok(own > 0 && its > 0); near(own + its, j.cost, 'the job has cost both')
  // to hear a voice costs a little: theirs
  const h = await ask('POST', `${M}/voices/hear`, as, { service: 'sarvam', model: 'bulbul:v3', voice: 'ishita', lang: 'hi', text: 'नमस्ते' }); assert.equal(h.status, 200, JSON.stringify(h.body)); assert.equal(play.spoken.at(-1)!.key, SARVAM); assert.ok((await mine(as)).money.spent > own); near(await paid() - was, its)
  await giveKey(as, 'elevenlabs', keyOf('elevenlabs', 'guide')); assert.equal((await payerOf(as, 'guide')).pays, 'me')
})

test('whoever is taken off the list takes their keys with them, and nobody else’s', async () => {
  const count = async (name: string) => Number((await db.one<{ n: number }>('SELECT (SELECT count(*) FROM sd_person_keys WHERE person = $1) + (SELECT count(*) FROM sd_person_money WHERE person = $1) AS n', [await idOf(name)]))!.n)
  for (const n of ['leaves', 'stays', 'role']) await giveKey(await person(n), 'openai', keyOf('openai', n))
  assert.equal((await ask('DELETE', '/people/person?pattern=leaves@example.org', me)).status, 200); assert.deepEqual([await count('leaves'), await count('stays')], [0, 2])
  // a role taken in one museum, and then in the last
  const drop = (museum: string) => ask('PATCH', '/people', me, { pattern: 'role@example.org', museum, role: null }); assert.equal((await drop('clay')).status, 200); assert.equal(await count('role'), 2); assert.equal((await drop('hand-block')).status, 200); assert.equal(await count('role'), 0)
  // an account that is gone altogether
  await db.run("INSERT INTO sd_person_keys (person, service, sealed, last4) VALUES ('nobody', 'openai', 'x', 'xxxx')"); await forgetStrayKeys(db); assert.equal(Number((await db.one<{ n: number }>("SELECT count(*) AS n FROM sd_person_keys WHERE person = 'nobody'"))!.n), 0); assert.equal(await count('stays'), 2)
})
