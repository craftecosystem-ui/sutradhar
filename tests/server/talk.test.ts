/** A job as a conversation: saying more, pausing, a trial, the plan, taking back. With a stand-in for Anthropic; nothing here calls anybody. */
import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import type Anthropic from '@anthropic-ai/sdk'
import type { Db } from '../../src/server/db'
import { setClaude } from '../../src/server/agent/companies'
import { ask, OWNER, signIn } from './world'
import { base, fullWorld, grant } from './museums'

type Params = Anthropic.Beta.Messages.MessageCreateParamsNonStreaming
type Block = Record<string, unknown>
let db: Db, me: string, turns: ((p: Params) => unknown)[] = [], asked: Params[] = []
const M = '/museums/clay'
const message = (content: Block[], stop = 'end_turn', read = 1000) => ({ id: 'm', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content, stop_reason: stop, stop_sequence: null, usage: { input_tokens: read, output_tokens: 100, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } })
const says = (text: string, read?: number) => message([{ type: 'text', text }], 'end_turn', read), calls = (...c: [string, unknown][]) => message(c.map(([name, input], i) => ({ type: 'tool_use', id: `t${i}`, name, input })), 'tool_use')
const results = (p: Params) => (p.messages.at(-1)!.content as { is_error?: boolean; content: { text: string }[] }[]).map((r) => ({ bad: r.is_error === true, text: r.content.map((x) => x.text).join('\n') }))
const last = (p: Params) => p.messages.at(-1)!.content as string
before(async () => {
  db = await fullWorld(); me = await signIn(db, OWNER)
  process.env.SUTRADHAR_SEAL = 'a word that is long enough to lock with'; process.env.SUTRADHAR_RUPEES_PER_DOLLAR = '100'; process.env.CRON_SECRET = 'the-word'
  setClaude({ probe: async () => {}, turn: async (_key, p) => { asked.push(structuredClone(p)); const t = turns.shift(); if (!t) throw new Error('nothing more was expected'); return (await t(p)) as never } })
  assert.equal((await ask('PUT', `${M}/key`, me, { key: `sk-ant-${'k'.repeat(40)}wxyz`, limit: 5000 })).status, 200)
})
after(async () => { setClaude(); await db.close() })
beforeEach(() => { turns = []; asked = [] })

const start = async (request: string, more: object = {}) => { const r = await ask('POST', `${M}/jobs`, me, { request, own: true, ...more }); assert.equal(r.status, 201, JSON.stringify(r.body)); return r.body.id as string }
const get = async (id: string) => (await ask('GET', `${M}/jobs/${id}`, me)).body
const say = (id: string, text: string, more: object = {}, who = me) => ask('POST', `${M}/jobs/${id}/say`, who, { text, ...more })
const patch = async (id: string, state: string) => { const r = await ask('PATCH', `${M}/jobs/${id}`, me, { state }); assert.equal(r.status, 200, JSON.stringify(r.body)); return r }
async function rest(id: string) {
  for (let i = 0; i < 300; i++) {
    const free = await db.one<{ lease: string | null }>('SELECT lease FROM sd_runs WHERE job = $1', [id]), j = await get(id)
    if (!['waiting', 'running'].includes(j.state) && !free!.lease) return j
    await new Promise((ok) => setTimeout(ok, 50))
  }
  throw new Error(`it did not end: ${JSON.stringify(await get(id))}`)
}
const edit = async (path: string, value: string) => ({ museum: 'clay', why: 'Clearer', edits: [{ type: 'artwork', id: 'a1', path, value, base: await base(me, 'clay', 'artwork', 'a1') }] })
const texts = (j: { talk: { by: string; text: string }[] }) => j.talk.map((s) => [s.by, s.text])

test('after its end one goes on with all that was said; its plan is shown', async () => {
  turns = [() => calls(['my_plan', { steps: [{ text: 'Read', done: true }, { text: 'Write', done: false }] }], ['my_plan', { steps: 'no' }]), (p) => { assert.deepEqual(results(p).map((r) => r.bad), [false, true]); return says('Which of the two?') }]
  const id = await start('Make it clearer'), one = await rest(id)
  assert.deepEqual([one.state, one.plan, one.writing], ['done', [{ text: 'Read', done: true }, { text: 'Write', done: false }], null])
  assert.deepEqual(texts(one), [['person', 'Make it clearer'], ['agent', 'Which of the two?']])
  turns = [(p) => { assert.equal(last(p), 'The first.'); assert.match(JSON.stringify(p.messages), /Make it clearer.*Which of the two\?/); return says('Done with the first.') }]
  assert.equal((await say(id, ' The first. ')).status, 200)
  const two = await rest(id)
  assert.deepEqual(texts(two).slice(2), [['person', 'The first.'], ['agent', 'Done with the first.']])
  assert.equal(asked.length, 3)
  for (const b of [{ text: ' ' }, { text: 'x', limit: 0 }, { text: 'x', trial: true }]) assert.equal((await ask('POST', `${M}/jobs/${id}/say`, me, b)).status, 400)
  assert.equal((await ask('POST', `/museums/stone/jobs/${id}/say`, me, { text: 'x' })).status, 404)
  // held: nobody sets it going
  await ask('PUT', `${M}/stop`, me, { on: true })
  assert.equal((await say(id, 'More')).status, 409); assert.equal(texts(await get(id)).length, 4)
  await ask('PUT', `${M}/stop`, me, { on: false })
})

test('what is said during its last turn is heard, and nobody else steers it meanwhile', async () => {
  const helper = await signIn(db, 'helper@example.org'); await grant(db, 'helper@example.org', 'clay', 'translator')
  let id = ''
  turns = [async () => { const r = await say(id, 'And the second.'); assert.equal(r.status, 200, JSON.stringify(r.body)); assert.equal((await say(id, 'Something else', {}, helper)).status, 409); return says('The first is done.') }, (p) => { assert.equal(last(p), 'And the second.'); return says('Both are done.') }]
  id = await start('The first')
  assert.deepEqual(texts(await rest(id)), [['person', 'The first'], ['person', 'And the second.'], ['agent', 'The first is done.'], ['agent', 'Both are done.']])
  // afterwards the other may, and then it works with that person's rights
  turns = [() => says('Yes.')]
  assert.equal((await say(id, 'And this?', {}, helper)).status, 200); await rest(id)
  assert.equal((await db.one<{ email: string }>("SELECT u.email FROM sd_runs r JOIN users u ON u.id = r.person WHERE r.job = $1", [id]))!.email, 'helper@example.org')
  assert.equal((await db.one<{ email: string }>("SELECT email FROM sd_tokens WHERE app = 'own' ORDER BY expires_at DESC LIMIT 1"))!.email, 'helper@example.org')
})

test('paused and set going within one turn; paused and gone on with; begun again from the beginning', async () => {
  let id = ''
  turns = [async () => { await patch(id, 'paused'); await patch(id, 'waiting'); return says('Here it is.') }]
  id = await start('Quick')
  assert.equal((await rest(id)).state, 'done'); assert.equal(asked.length, 1, 'nothing is asked twice')

  turns = [async () => { await patch(id, 'paused'); return calls(['my_plan', { steps: [] }]) }]
  id = await start('Slow')
  const p = await rest(id)
  assert.deepEqual([p.state, p.pausedBy], ['paused', 'Paused'])
  turns = [(q) => { assert.deepEqual(results(q).map((r) => r.bad), [false]); return says('Gone on.') }]
  await patch(id, 'waiting')
  assert.equal((await rest(id)).state, 'done')

  // the first session is still at its turn when it is begun again: what it brings is not written down
  asked = []
  turns = [async () => { await patch(id, 'stopped'); await patch(id, 'waiting'); return says('Of the first round.') }, (q) => { assert.equal(q.messages.length, 1); return says('Of the second round.') }]
  id = await start('Twice')
  assert.deepEqual(texts(await rest(id)), [['person', 'Twice'], ['agent', 'Of the second round.']])
})

test('a long conversation begins anew from what was said', async () => {
  turns = [() => says('A long one.', 250_000)]
  const id = await start('Look at everything'); await rest(id)
  turns = [(p) => { assert.equal(last(p), 'Shorter.'); assert.match(JSON.stringify(p.messages[0]), /You: A long one\./); assert.equal(p.messages.length, 2); return says('Short.') }]
  await say(id, 'Shorter.'); assert.equal((await rest(id)).state, 'done')
})

test('a trial changes nothing, whatever it tries, and can become a real job', async () => {
  const e = await edit('title', 'From a trial'), count = async () => (await db.one<{ n: number }>("SELECT count(*) AS n FROM sd_changes WHERE after::text LIKE '%From a trial%'"))!.n
  turns = [(p) => { assert.ok(!p.tools!.some((t) => 'name' in t && t.name === 'propose_changes')); assert.match(last(p), /This is a trial/); return calls(['propose_changes', e]) }, (p) => { assert.equal(results(p)[0].bad, true); return says('I would change the title.') }]
  const id = await start('Try it', { trial: true }), t = await rest(id)
  assert.deepEqual([t.state, t.trial, await count()], ['done', true, 0])
  assert.deepEqual((await db.one<{ scopes: string[] }>("SELECT scopes FROM sd_tokens WHERE app = 'own' ORDER BY expires_at DESC LIMIT 1"))!.scopes, ['read'], 'the door would refuse it too')
  turns = [(p) => { assert.match(last(p), /The trial is over/); assert.ok(p.tools!.some((x) => 'name' in x && x.name === 'propose_changes')); return calls(['propose_changes', e]) }, () => says('Proposed.')]
  assert.equal((await say(id, 'Do it', { trial: false })).status, 200)
  const r = await rest(id)
  assert.deepEqual([r.state, r.trial, r.changes.proposed, await count()], ['proposed', undefined, 1, 1], JSON.stringify(r))
  assert.equal((await ask('POST', `${M}/jobs`, me, { request: 'x', trial: true })).status, 400)
  assert.equal((await ask('POST', `${M}/jobs/${id}/undo`, me)).body.back, 1)
})

test('taking a job back: what waits goes, what went out or was built on stays and is named, and nothing comes after it', async () => {
  const e = await edit('title', 'Taken back')
  turns = [() => calls(['propose_changes', e]), () => says('One.')]
  const id = await start('Propose'); await rest(id)
  const helper = await signIn(db, 'helper@example.org')
  assert.equal((await ask('POST', `${M}/jobs/${id}/undo`, helper)).status, 403)
  // a person takes it, and another draft is built on it
  const c = await db.one<{ id: number }>("SELECT id FROM sd_changes WHERE job = $1 AND state = 'proposed'", [id])
  await db.run("UPDATE sd_changes SET state = 'draft' WHERE id = $1", [c!.id])
  await db.run(`INSERT INTO sd_changes (museum, exhibition, type, item, title, path, before, after, op, state, base, by_email, at) SELECT museum, exhibition, type, item, title, path, before, '"Mine"', op, 'draft', base, 'someone@example.org', now() FROM sd_changes WHERE id = $1`, [c!.id])
  const u = await ask('POST', `${M}/jobs/${id}/undo`, me)
  assert.deepEqual([u.status, u.body.back, u.body.left.length], [200, 0, 1]); assert.match(u.body.left[0].why, /someone@example\.org/)
  await db.run("DELETE FROM sd_changes WHERE after::text = '\"Mine\"'")
  assert.equal((await ask('POST', `${M}/jobs/${id}/undo`, me)).body.back, 1)
  await db.run("UPDATE sd_changes SET state = 'published', batch = 7 WHERE id = $1", [c!.id])
  assert.match((await ask('POST', `${M}/jobs/${id}/undo`, me)).body.left[0].why, /publication 7/)
  await db.run('DELETE FROM sd_changes WHERE id = $1', [c!.id])

  // taken back while it is at a turn: what that turn asks for comes to nothing
  let late = ''
  turns = [async () => { assert.equal((await ask('POST', `${M}/jobs/${late}/undo`, me)).status, 200); return calls(['propose_changes', e]) }]
  late = await start('Late')
  assert.equal((await rest(late)).state, 'stopped')
  assert.equal((await db.one<{ n: number }>('SELECT count(*) AS n FROM sd_changes WHERE job = $1', [late]))!.n, 0)
  // and it is refused at the door itself, not only by the loop
  const { put, readEdit, JOB_OVER } = await import('../../src/server/museum/changes'), { findMuseum } = await import('../../src/server/museum/registry'), { rightsOf } = await import('../../src/server/auth/access'), { toSignedIn } = await import('../../src/server/auth/session')
  const u2 = await db.one<never>('SELECT * FROM users WHERE email = $1', [OWNER]), who = toSignedIn(u2!), rights = await rightsOf(db, who), m = await findMuseum(db, 'clay')
  const asker = { db, museum: m, access: rights.in('clay'), who: { person: who, rights, agent: { id: late, key: `${who.id} own`, name: 'Sutradhar’s agent', scopes: ['read', 'propose'], limits: { museums: null, types: null, langs: null } } } } as never
  const other = { ...(asker as { who: { agent: object } }), who: { ...(asker as { who: { agent: object } }).who, agent: { ...(asker as { who: { agent: object } }).who.agent, key: 'a program with the same name' } } } as never
  await assert.rejects(put(other, [await readEdit(other, e.edits[0], 0)], { proposal: true, job: late }), /museum’s own agent/)
  await assert.rejects(put(asker, [await readEdit(asker, e.edits[0], 0)], { proposal: true, job: late }), { message: JOB_OVER })
})

test('two jobs at once, each with its own talk; after a failure it begins anew from what was said', async () => {
  let both = 0, open: () => void = () => {}
  const together = new Promise<void>((ok) => { open = ok }), meet = async (p: Params) => { if (++both === 2) open(); await together; return says(`About: ${/(first|second) job$/.exec(last(p))![1]}`) }
  turns = [meet, meet]
  const [a, b] = await Promise.all([start('The first job'), start('The second job')])
  assert.deepEqual([texts(await rest(a))[1][1], texts(await rest(b))[1][1]], ['About: first', 'About: second'])
  turns = [() => message([{ type: 'text', text: 'No.' }], 'refusal')]
  await say(a, 'And more'); assert.equal((await rest(a)).state, 'failed')
  turns = [(p) => { assert.equal(p.messages.length, 2); assert.match(JSON.stringify(p.messages[0]), /You: About: first.*The person: And more/); assert.equal(last(p), 'Otherwise'); return says('Yes.') }]
  await say(a, 'Otherwise'); assert.equal((await rest(a)).state, 'done')
})
