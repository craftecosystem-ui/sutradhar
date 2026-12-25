/** Keys of companies, who does what, and money. Nothing here calls anybody. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import Anthropic from '@anthropic-ai/sdk'
import { seal } from '../../src/server/auth/seal'
import { setClaude, setGpt } from '../../src/server/agent/companies'
import { hold, letGo, settle } from '../../src/server/agent/money'
import { choose, type Choice } from '../../src/server/agent/services'
import type { Db } from '../../src/server/db'
import type { Services } from '../../src/shared/types'
import { fullWorld, grant } from './museums'
import { ask, OWNER, signIn } from './world'

const CLAUDE = `sk-ant-${'k'.repeat(40)}wxyz`, OTHER = `sk-ant-${'m'.repeat(40)}abcd`, GPT = `sk-proj-${'g'.repeat(40)}4321`, M = '/museums/clay'
let db: Db, me: string, tried: string[] = []
before(async () => {
  db = await fullWorld(); me = await signIn(db, OWNER)
  process.env.SUTRADHAR_SEAL = 'a word that is long enough to lock with'; process.env.SUTRADHAR_RUPEES_PER_DOLLAR = '100'
  setClaude({ probe: async (key) => { tried.push(key); if (key.includes('refused')) throw new Anthropic.AuthenticationError(401, undefined, 'no', new Headers()) }, list: async () => [{ id: 'claude-opus-5-6', name: 'Claude Opus 5.6' }, { id: 'claude-new', name: 'Claude New' }], turn: async () => { throw new Error('not asked') } })
  setGpt({ probe: async (key) => { tried.push(key) }, turn: async () => { throw new Error('not asked') } })
})
after(async () => { setClaude(); setGpt(); await db.close() })
const use = (s: Services, u = 'agent') => s.uses.find((x) => x.use === u)!, item = (s: Services, id = 'anthropic') => s.items.find((x) => x.id === id)!
const chosen = async (m: string) => { const c = await choose(db, m, 'agent'); assert.notEqual(typeof c, 'string', String(c)); return c as Choice }

test('the key of the first building is moved without being entered again, and stays gone once it is taken away', async () => {
  await db.run("INSERT INTO sd_keys (museum, sealed, last4, model, month_limit, by_email, company) VALUES ('clay', $1, 'wxyz', 'claude-sonnet-5-6', 300, 'owner@example.org', 'anthropic')", [seal('clay', CLAUDE)])
  const s = (await ask('GET', `${M}/services`, me)).body as Services
  assert.deepEqual([item(s).key!.last4, use(s).service, use(s).model, s.money.limit], ['wxyz', 'anthropic', 'claude-sonnet-5-6', 300])
  assert.equal((await chosen('clay')).key(), CLAUDE)
  // what still runs the old program finds its row, and what it changes there comes after
  await db.run("UPDATE sd_keys SET sealed = $1, last4 = 'abcd', at = now() + interval '1 second'", [seal('clay', OTHER)])
  assert.equal((await chosen('clay')).key(), OTHER)
  assert.equal(item((await ask('DELETE', `${M}/services/anthropic`, me)).body).key, null)
  assert.equal(item((await ask('GET', `${M}/services`, me)).body).key, null, 'it does not come back')
  assert.match(use((await ask('GET', `${M}/services`, me)).body).why!, /no key of that company any more/)
  await ask('PUT', `${M}/uses/agent`, me, { service: null })
})

test('a key is tried, kept sealed, and cannot be entered where nothing works with it yet; what is not known is said plainly', async () => {
  const s0 = (await ask('GET', `${M}/services`, me)).body as Services
  for (const i of s0.items) if (!i.usable) { assert.ok(i.why); assert.deepEqual(i.uses, []); assert.equal((await ask('PUT', `${M}/services/${i.id}`, me, { key: 'x'.repeat(40) })).body.field, 'service') } else assert.ok(i.sends.includes(i.name.replace('Google ', '')))
  assert.match(use(s0).why!, /no key/)
  for (const key of ['hello', GPT, `sk-ant-refused-${'k'.repeat(30)}`, undefined]) assert.equal((await ask('PUT', `${M}/services/anthropic`, me, { key })).body.field, 'key')
  assert.equal((await ask('PUT', `${M}/services/other`, me, { key: CLAUDE })).status, 404)
  tried = []; const r = await ask('PUT', `${M}/services/anthropic`, me, { key: CLAUDE })
  assert.deepEqual([r.status, tried, item(r.body).key!.last4, use(r.body).service, use(r.body).chosen], [200, [CLAUDE], 'wxyz', 'anthropic', false])
  const all = JSON.stringify([r.body, await db.query('SELECT * FROM sd_service_keys'), (await ask('GET', '/log?museum=clay', me)).body]); assert.ok(!all.includes(CLAUDE.slice(0, 20)))
  const list = (await ask('GET', `${M}/services/anthropic/models`, me)).body.items
  assert.deepEqual(list.map((m: { id: string; usable: boolean }) => [m.id, m.usable]), [['claude-opus-5-6', true], ['claude-new', false]]); assert.match(list[1].why, /costs is not known/); assert.match(list[0].price, /\$4 read, \$20 written/)
  assert.equal((await ask('PUT', `${M}/uses/agent`, me, { service: 'anthropic', model: 'claude-new' })).body.field, 'model')
  assert.equal((await ask('PUT', `${M}/uses/agent`, me, { service: 'openai' })).body.field, 'service', 'no key of it')
  assert.equal((await ask('PUT', `${M}/uses/guide`, me, { service: 'anthropic' })).body.field, 'service', 'it does not speak')
  assert.equal((await ask('PUT', `${M}/uses/agent`, me, { service: 'anthropic', model: 'claude-haiku-5-5' })).body.uses[0].model, 'claude-haiku-5-5')
})

test('only an owner touches keys, choices and money; an owner of one museum does not touch the key for all', async () => {
  const editor = await signIn(db, 'editor@example.org'), one = await signIn(db, 'one@example.org')
  await grant(db, 'editor@example.org', 'clay', 'editor'); await grant(db, 'one@example.org', 'clay', 'owner')
  for (const [method, path, body] of [['PUT', '/services/anthropic', { key: CLAUDE }], ['DELETE', '/services/anthropic', undefined], ['PUT', '/uses/agent', { allowed: true }], ['PUT', '/money', { limit: 5 }], ['GET', '/services/anthropic/models', undefined]] as const) assert.equal((await ask(method, M + path, editor, body)).status, 403, path)
  assert.equal((await ask('GET', `${M}/services`, editor)).status, 200)
  for (const [method, path] of [['GET', '/services'], ['PUT', '/services/anthropic'], ['DELETE', '/services/anthropic'], ['PUT', '/services/money']]) assert.equal((await ask(method, path, one, method === 'PUT' ? { key: CLAUDE, limit: 5 } : undefined)).status, 403)
  assert.equal((await ask('PUT', `${M}/money`, one, { limit: 200 })).body.money.limit, 200)
  for (const limit of [0, -1, '5', null]) assert.equal((await ask('PUT', `${M}/money`, one, { limit })).body.field, 'limit')
})

test('the key for all museums: a museum’s own goes first, it does not open as a museum’s, and it has a limit of its own', async () => {
  const s = (await ask('PUT', '/services/anthropic', me, { key: OTHER })).body as Services
  assert.deepEqual([item(s).key!.last4, s.uses], ['abcd', []])
  assert.deepEqual([(await chosen('clay')).key(), (await chosen('clay')).shared], [CLAUDE, false])
  assert.deepEqual([(await chosen('stone')).key(), (await chosen('stone')).shared], [OTHER, true])
  const stone = (await ask('GET', '/museums/stone/services', me)).body as Services
  assert.deepEqual([item(stone).key, item(stone).shared, stone.money.all], [null, true, { limit: null, spent: 0 }])
  // nothing that costs begins without both limits
  const start = () => ask('POST', '/museums/stone/jobs', me, { request: 'Look', own: true })
  assert.match((await start()).body.message, /No limit has been set yet for what this museum/); await ask('PUT', '/museums/stone/money', me, { limit: 100 })
  const no = await start(); assert.deepEqual([no.status, no.body.error], [409, 'no_money']); assert.match(no.body.message, /all museums/)
  assert.equal((await db.one<{ n: number }>("SELECT count(*) AS n FROM sd_jobs WHERE museum = 'stone'"))!.n, 0)
  assert.equal((await ask('PUT', '/services/money', me, { limit: 60 })).body.money.limit, 60)
  const paid = (museum: string) => ({ museum, job: 'j', service: 'anthropic' as const, model: 'm', use: 'agent' as const, shared: true })
  await ask('PUT', '/museums/hand-block/money', me, { limit: 100 })
  const a = await hold(db, paid('stone'), 50)
  await assert.rejects(hold(db, paid('hand-block'), 20), /all museums may spend in a month ₹10 are left/)
  await settle(db, a, 30); await hold(db, paid('hand-block'), 20)
  const m = (await ask('GET', '/museums/hand-block/services', me)).body.money; assert.deepEqual([m.spent, m.held, m.all], [0, 20, { limit: 60, spent: 50 }])
})

test('money is kept aside before a call: two at once cannot both have the last of it, a refusal costs nothing, silence stays counted', async () => {
  await ask('PUT', `${M}/money`, me, { limit: 10 })
  const p = { museum: 'clay', job: 'job-1', service: 'openai' as const, model: 'm', use: 'guide' as const, shared: false }
  const both = await Promise.allSettled([hold(db, p, 6), hold(db, p, 6)]), got = both.filter((x) => x.status === 'fulfilled') as PromiseFulfilledResult<string>[]
  assert.equal(got.length, 1); assert.match(String((both.find((x) => x.status === 'rejected') as PromiseRejectedResult).reason), /up to ₹6.*₹4 are left/)
  await letGo(db, got[0].value); const b = await hold(db, p, 6); await settle(db, b, 5.5)
  await letGo(db, b); assert.equal((await ask('GET', `${M}/services`, me)).body.money.spent, 5.5, 'what is paid is not let go')
  await hold(db, p, 4)
  const s = (await ask('GET', `${M}/spending`, me)).body; assert.equal(s.total, 9.5); assert.deepEqual(s.by, [{ service: 'openai', model: 'm', use: 'guide', rupees: 9.5, calls: 2 }]); assert.deepEqual(s.jobs, [{ job: 'job-1', title: '', rupees: 9.5 }])
  assert.equal((await ask('GET', `${M}/spending?month=2020-01`, me)).body.total, 0); assert.equal((await ask('GET', `${M}/spending?month=x`, me)).body.field, 'month')
})
