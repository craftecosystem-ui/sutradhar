/** Remarks among people, and what names somebody: who may read, write and delete, whom one may name, and what an e-mail says. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { Named, Remark } from '../../src/shared/types'
import type { Db } from '../../src/server/db'
import { ROUTES } from '../../src/server/api/routes'
import { setMail, type Letter } from '../../src/server/mail'
import { doWhatIsDue } from '../../src/server/museum/clock'
import { ask, OWNER, signIn } from './world'
import { change, fullWorld, grant } from './museums'

let db: Db, me: string, asha: string, viewer: string, task: string
const M = '/museums/clay', on = (kind: string, id: string, more = '') => `${M}/remarks?kind=${kind}&id=${id}${more}`
before(async () => {
  db = await fullWorld(); me = await signIn(db, OWNER)
  await grant(db, 'asha@example.org', 'clay', 'translator'); asha = await signIn(db, 'asha@example.org'); await grant(db, 'looks@example.org', 'clay', 'viewer'); viewer = await signIn(db, 'looks@example.org')
  await grant(db, 'stone@example.org', 'stone', 'editor'); await signIn(db, 'stone@example.org')
  task = (await ask('POST', `${M}/tasks`, me, { title: 'Mend the lamp' })).body.id
})
after(async () => { setMail(); await db.close() })
const write = async (where: string, text: string, people: string[] = [], as = me): Promise<Remark> => { const r = await ask<Remark>('POST', where, as, { text, people }); assert.equal(r.status, 201, JSON.stringify(r.body)); return r.body }
const read = async (where: string, as = me) => (await ask<{ items: Remark[] }>('GET', where, as)).body.items
const named = async (as = asha) => (await ask<Named>('GET', '/me/named', as)).body

test('on a record, a task and a point; the newest last; each at its own place', async () => {
  const point = (await ask('POST', `${M}/points`, me, { room: '', kind: 'light', words: 'Too dark' })).body.id, record = on('record', 'a1', '&type=artwork')
  await write(on('task', task), 'First'); await write(on('task', task), ' Second ', [], asha); await write(on('point', point), 'Here'); const r = await write(record, 'This title?', ['Asha@example.org', 'asha@example.org', 'looks@example.org'])
  assert.deepEqual(r.people.map((p) => p.address), ['asha@example.org', 'looks@example.org'], 'one mailbox once'); assert.ok(r.people.every((p) => p.name)); assert.equal(r.mine, true)
  assert.deepEqual((await read(on('task', task), viewer)).map((x) => [x.text, x.by, x.mine]), [['First', OWNER, false], ['Second', 'asha@example.org', false]])
  assert.deepEqual([(await read(on('point', point))).length, (await read(record)).length, (await read(on('record', 'a2', '&type=artwork'))).length], [1, 1, 0])
  // the default exhibition and its own name are the same place; a new record that is only a draft has remarks too
  const ex = (await ask('GET', '/me/named', asha)).body.items[0].exhibition; assert.ok(ex); assert.equal((await read(`${record}&exhibition=${ex}`)).length, 1)
  const c = await change(me, 'clay', 'artwork', 'brand-new', '', { title: 'Brand new' }, { op: 'create' }); assert.equal(c.status, 200, JSON.stringify(c.body)); await write(on('record', 'brand-new', '&type=artwork'), 'Not yet out')
})

test('what is refused, and nothing is written then', async () => {
  const n = async () => (await db.one<{ n: number }>('SELECT count(*) AS n FROM sd_remarks'))!.n, was = await n(), T = on('task', task)
  for (const [where, body, status, field] of [[T, { text: ' ' }, 400, 'text'], [T, { text: 'x'.repeat(4001) }, 400, 'text'], [T, { text: 'x', people: 'a@example.org' }, 400, 'people'], [T, { text: 'x', people: ['asha'] }, 400, 'people'], [on('job', 'x'), { text: 'x' }, 400, 'kind'], [`${M}/remarks?kind=task`, { text: 'x' }, 400, 'id'], [on('record', 'a1'), { text: 'x' }, 400, 'type'], [on('task', 'none'), { text: 'x' }, 404, undefined], [on('point', 'none'), { text: 'x' }, 404, undefined], [on('record', 'none', '&type=artwork'), { text: 'x' }, 404, undefined]] as const) {
    const r = await ask('POST', where, me, body); assert.deepEqual([r.status, r.body.field], [status, field], `${where} ${JSON.stringify(r.body)}`)
  }
  // one of another museum and one nobody knows get the same words
  const say = async (a: string) => { const r = await ask('POST', T, me, { text: 'x', people: [a] }); assert.deepEqual([r.status, r.body.field], [400, 'people']); return JSON.stringify(r.body).replaceAll(a, 'ADDRESS') }
  assert.equal(await say('stone@example.org'), await say('nobody@example.org'))
  assert.equal((await ask('POST', T, viewer, { text: 'x' })).status, 403); assert.equal((await ask('GET', T, await signIn(db, 'stone@example.org'))).status, 404); assert.equal(await n(), was)
})

test('only one’s own is deleted, or anybody’s by an owner; never through another museum', async () => {
  const a = await write(on('task', task), 'Of the owner'), b = await write(on('task', task), 'Of Asha', [OWNER], asha), drop = (id: string, as: string, m = 'clay') => ask('DELETE', `/museums/${m}/remarks/${id}`, as)
  assert.equal((await drop(a.id, asha)).status, 403); assert.equal((await drop(a.id, me, 'stone')).status, 404)
  assert.equal((await named(me)).items.some((x) => x.id === b.id), true); assert.equal((await drop(b.id, me)).status, 200); assert.equal((await named(me)).items.some((x) => x.id === b.id), false)
  assert.equal((await drop(a.id, me)).status, 200); assert.equal((await drop(a.id, me)).status, 404)
})

test('what names me: not my own, read when I say so, and gone with my access', async () => {
  await db.run('DELETE FROM sd_remarks')
  const x = await write(on('task', task), 'Can you?', ['asha@example.org']), y = await write(on('task', task), 'And this?', ['asha@example.org', OWNER])
  assert.deepEqual((await named(me)).items, [], 'one’s own is no news'); assert.equal((await named(viewer)).unread, 0)
  const all = await named(); assert.deepEqual([all.unread, all.items.map((i) => i.id)], [2, [y.id, x.id]]); assert.deepEqual([all.items[1].kind, all.items[1].id_of, all.items[1].title, all.items[1].type, all.items[1].museum], ['task', task, 'Mend the lamp', null, 'clay']); assert.deepEqual(all.items.map((i) => i.text), ['And this?', 'Can you?'])
  const long = await write(on('task', task), 'w'.repeat(900), ['asha@example.org']); assert.equal((await named()).items[0].text.length, 200); await ask('DELETE', `${M}/remarks/${long.id}`, me); assert.ok(!JSON.stringify(await named()).includes('www'), 'nothing of a deleted one')
  // another cannot mark it for her
  await ask('PATCH', '/me/named', viewer, { read: [x.id] }); assert.equal((await named()).unread, 2)
  const one = (await ask<Named>('PATCH', '/me/named', asha, { read: [x.id] })).body; assert.deepEqual([one.unread, one.items.map((i) => i.read)], [1, [false, true]])
  for (const b of [{}, { read: 'some' }, { read: [1] }]) assert.equal((await ask('PATCH', '/me/named', asha, b)).status, 400)
  assert.equal((await ask('PATCH', '/me/named', asha, { read: 'all' })).body.unread, 0); assert.equal((await ask('PATCH', '/me/named', asha, { read: [] })).status, 200)
  // a task in the bin is not shown, and comes back with its remarks; gone for good, they go too
  await ask('DELETE', `${M}/tasks/${task}`, me); assert.equal((await named()).items.length, 0)
  const bin = async () => (await ask('GET', `${M}/bin`, me)).body.items.find((i: { item: string }) => i.item === task); await ask('POST', `${M}/bin/${(await bin()).id}/restore`, me); assert.equal((await named()).items.length, 2)
  await grant(db, 'both@example.org', 'clay', 'curator'); await grant(db, 'both@example.org', 'stone', 'curator'); const both = await signIn(db, 'both@example.org'); await write(on('task', task), 'You too', ['both@example.org']); assert.equal((await named(both)).unread, 1)
  await db.run("DELETE FROM sd_grants WHERE pattern = 'both@example.org' AND museum = 'clay'"); assert.deepEqual(await named(both), { items: [], unread: 0 })
  await ask('DELETE', `${M}/tasks/${task}`, me); assert.equal((await ask('POST', `${M}/bin/${(await bin()).id}/gone`, me, { title: 'Mend the lamp' })).status, 200)
  assert.deepEqual([(await db.one<{ n: number }>("SELECT count(*) AS n FROM sd_remarks WHERE kind = 'task'"))!.n, (await db.one<{ n: number }>('SELECT count(*) AS n FROM sd_named'))!.n], [0, 0])
})

test('agents have no way to them, and the log does not say what was written', async () => {
  const l = ROUTES.filter((r) => /remarks|me\/named/.test(r.path)); assert.equal(l.length, 5); assert.ok(l.every((r) => r.agents === 'never'))
  await write(on('record', 'a1', '&type=artwork'), 'SECRET WORDS', ['asha@example.org']); const log = JSON.stringify((await ask('GET', '/log?museum=clay', me)).body); assert.match(log, /Wrote a remark on/); assert.ok(!log.includes('SECRET'))
})

test('an e-mail only for who has turned it on, without the words, and not for what is read already', async () => {
  const sent: Letter[] = [], of = (to: string) => sent.filter((l) => l.to === to); setMail(async (l) => { sent.push(l) })
  const round = async () => { await db.run("UPDATE sd_mailed SET upto = now() - interval '2 hours'"); await db.run("UPDATE sd_remarks SET at = now() - interval '1 minute'"); await doWhatIsDue(db) }
  await ask('PATCH', '/me', asha, { prefs: { emails: { waiting: false, visitor: false, trouble: false } } }); await doWhatIsDue(db); sent.length = 0
  await round(); assert.equal(of('asha@example.org').length, 0, 'off until she turns it on')
  assert.equal((await ask('PATCH', '/me', asha, { prefs: { emails: { named: true } } })).body.prefs.emails.named, true); await round()
  assert.equal(of('asha@example.org').length, 1); assert.match(of('asha@example.org')[0].text, /owner@example\.org has named you in a remark on “/); assert.ok(!JSON.stringify(sent).includes('SECRET'))
  await ask('PATCH', '/me/named', asha, { read: 'all' }); await round(); assert.equal(of('asha@example.org').length, 1)
})
