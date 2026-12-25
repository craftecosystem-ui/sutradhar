/** Resources, prompts, completion and listening, by the official clients of both ages. */
import assert from 'node:assert/strict'
import { after, before as first, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { matching, TEMPLATES, whereIs } from '../../src/server/agent/kit/things'
import { setPace } from '../../src/server/agent/listen'
import { TOOLS } from '../../src/server/agent/tools'
import { before, serve, today, token, type Served } from './connector'
import { change, fullWorld, grant } from './museums'
import { ask, OWNER, signIn } from './world'

let db: Db, s: Served, me: string, all: string
first(async () => { db = await fullWorld(); me = await signIn(db, OWNER); s = await serve(); all = await token(db, OWNER) })
after(async () => { setPace(); await s.close(); await db.close() })
type Text = { uri: string; text: string }
const M = 'sutradhar://museum/clay'

test('what lies at an address is what the tool says, for the clients of both ages', async () => {
  const [a, b] = [await today(s.url, all), await before(s.url, all)], ch = (await change(me, 'clay', 'artwork', 'a2', 'title', 'A name')).body.changes[0].id as number
  const listed = (await a.listResources()).resources
  assert.equal(listed[0].uri, 'sutradhar://museums'); assert.deepEqual(listed.slice(1).map((r) => r.uri).filter((u) => !u.startsWith('skill:')).sort(), ['clay', 'hand-block', 'stone'].map((m) => `sutradhar://museum/${m}`)); assert.deepEqual((await b.listResources()).resources, listed)
  assert.deepEqual((await a.listResourceTemplates()).resourceTemplates.map((t) => t.uriTemplate), TEMPLATES.map((t) => t.uriTemplate)); assert.equal((await b.listResourceTemplates()).resourceTemplates.length, TEMPLATES.length)
  for (const uri of ['sutradhar://museums', M, `${M}/type/artwork`, `${M}/record/artwork/a1`, `${M}/record/artwork/a1?exhibition=clay-traditions`, `${M}/change/${ch}`]) for (const c of [a, b]) {
    const w = whereIs(uri)!, [r] = (await c.readResource({ uri })).contents as Text[], t = await a.callTool({ name: w.tool, arguments: w.args })
    assert.equal(r.uri, uri); assert.deepEqual(JSON.parse(r.text), t.structuredContent, uri)
  }
  for (const uri of ['sutradhar://museum/nowhere', `${M}/record/artwork/none`, `${M}/change/x`, `${M}/change/99999999`, `${M}/%zz`, `${M}/record/artwork/a1?x=1`, 'https://example.org/', 'file:///etc/passwd', '']) for (const c of [a, b]) await assert.rejects(c.readResource({ uri }), (e: { code?: number }) => e.code === -32602, uri)
  await a.close(); await b.close()
})

test('nothing of a museum the person may not see: not listed, not read, not offered while typing', async () => {
  await grant(db, 'clay@example.org', 'clay', 'viewer'); await signIn(db, 'clay@example.org')
  const c = await today(s.url, await token(db, 'clay@example.org')), args = (museum: string) => ({ ref: { type: 'ref/resource' as const, uri: TEMPLATES[3].uriTemplate }, argument: { name: 'id', value: '' }, context: { arguments: { museum, type: museum === 'clay' ? 'artwork' : 'sculpture' } } })
  assert.deepEqual((await c.listResources()).resources.map((r) => r.uri).filter((u) => !u.startsWith('skill:')), ['sutradhar://museums', M])
  await assert.rejects(c.readResource({ uri: 'sutradhar://museum/stone' }), (e: { code?: number }) => e.code === -32602)
  assert.deepEqual((await c.complete({ ref: { type: 'ref/prompt', name: 'answer_points' }, argument: { name: 'museum', value: '' } })).completion.values, ['clay'])
  assert.deepEqual([(await c.complete(args('clay'))).completion.values, (await c.complete(args('stone'))).completion.values], [['a1', 'a2', 'a3'], []])
  await c.close()
})

test('the tasks of a curator: each can be begun, names only tools there are, and says what it lacks', async () => {
  const [a, b] = [await today(s.url, all), await before(s.url, all)], { prompts } = await a.listPrompts(), names = new Set(TOOLS.map((t) => t.name))
  assert.deepEqual((await b.listPrompts()).prompts, prompts); assert.equal(prompts.length, 4)
  for (const p of prompts) for (const c of [a, b]) {
    const r = await c.getPrompt({ name: p.name, arguments: Object.fromEntries((p.arguments ?? []).map((x) => [x.name, `the-${x.name}`])) }), text = (r.messages[0].content as { text: string }).text
    for (const x of p.arguments ?? []) assert.ok(text.includes(`the-${x.name}`), `${p.name}: ${x.name}`)
    for (const w of text.match(/\b[a-z]+(_[a-z]+)+\b/g) ?? []) assert.ok(names.has(w), `${p.name} names ${w}`)
  }
  for (const [name, args] of [['no_such', {}], ['translate_room', { museum: 'clay' }], ['answer_points', { museum: 'clay', other: 'x' }], ['answer_points', { museum: 'x'.repeat(600) }]] as const) await assert.rejects(a.getPrompt({ name, arguments: args as Record<string, string> }), (e: { code?: number }) => e.code === -32602, name)
  await a.close(); await b.close()
})

test('names while typing: by id or name, what begins so first', async () => {
  assert.deepEqual(matching([{ id: 'x-hall', name: 'The long hall' }, { id: 'hall', name: 'Entrance' }, { id: 'yard', name: 'Yard' }], 'hal'), ['hall', 'x-hall'])
  const c = await today(s.url, all), of = async (name: string, value: string, museum?: string) => (await c.complete({ ref: { type: 'ref/prompt', name: 'translate_room' }, argument: { name, value }, ...(museum ? { context: { arguments: { museum } } } : {}) })).completion
  assert.deepEqual((await of('museum', 'cl')).values, ['clay']); // rooms and languages: library.test.ts, where the museums have some
  assert.deepEqual((await of('room', '')).values, [], 'which museum is not known yet')
  await assert.rejects(of('other', ''), (e: { code?: number }) => e.code === -32602)
  await assert.rejects(c.complete({ ref: { type: 'ref/prompt', name: 'no_such' }, argument: { name: 'x', value: '' } }), (e: { code?: number }) => e.code === -32602)
  await c.close()
})

const V = 'io.modelcontextprotocol/', SUB = `${V}subscriptionId`
interface Said { method?: string; id?: unknown; params?: { uri?: string; notifications?: object; _meta: Record<string, unknown> }; result?: { resultType: string } }
async function hear(t: string, notifications: object, id = 7) {
  const stop = new AbortController(), r = await fetch(`${s.url}/agent`, { method: 'POST', signal: stop.signal, headers: { authorization: `Bearer ${t}`, 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'mcp-protocol-version': '2026-07-28', 'mcp-method': 'subscriptions/listen' }, body: JSON.stringify({ jsonrpc: '2.0', id, method: 'subscriptions/listen', params: { notifications, _meta: { [`${V}protocolVersion`]: '2026-07-28', [`${V}clientCapabilities`]: {} } } }) })
  const said: Said[] = [], over = (async () => { let rest = ''; try { for await (const c of r.body as unknown as AsyncIterable<Uint8Array>) { rest += Buffer.from(c).toString(); const parts = rest.split('\n\n'); rest = parts.pop()!; for (const p of parts) { const d = /^data: (.*)$/m.exec(p); if (d) said.push(JSON.parse(d[1]) as Said) } } } catch { /* stopped */ } })()
  const until = async (f: () => boolean) => { for (let i = 0; i < 200 && !f(); i++) await new Promise((ok) => setTimeout(ok, 25)); assert.ok(f(), JSON.stringify(said)) }
  return { status: r.status, type: r.headers.get('content-type'), said, over, until, stop: () => stop.abort() }
}

test('listening: first what was agreed, then only what changed, and a graceful end', async () => {
  setPace(100, 4000)
  const uri = `${M}/record/artwork/a3`, h = await hear(all, { resourceSubscriptions: [uri, `${M}/record/artwork/a1`, 'https://example.org/'], toolsListChanged: true, resourcesListChanged: true })
  assert.equal(h.type, 'text/event-stream')
  await h.until(() => h.said.length > 0)
  assert.deepEqual([h.said[0].method, h.said[0].params?.notifications], ['notifications/subscriptions/acknowledged', { resourcesListChanged: true, resourceSubscriptions: [uri, `${M}/record/artwork/a1`] }])
  await new Promise((ok) => setTimeout(ok, 400)); assert.equal(h.said.length, 1, 'nothing changed')
  await change(me, 'clay', 'artwork', 'a3', 'title', 'Heard of')
  await h.until(() => h.said.length > 1); assert.deepEqual([h.said[1].method, h.said[1].params?.uri], ['notifications/resources/updated', uri])
  await h.over
  const end = h.said.at(-1)!; assert.deepEqual([end.id, end.result?.resultType], [7, 'complete'])
  for (const x of h.said) assert.equal((x.params ?? x.result as unknown as { _meta: Record<string, unknown> })._meta[SUB], 7)
})

test('listening ends when somebody is taken off the roster, and nobody listens in more than three places', async () => {
  setPace(100, 20_000)
  await grant(db, 'gone@example.org', 'clay', 'curator'); await signIn(db, 'gone@example.org')
  const t = await token(db, 'gone@example.org'), on = { resourceSubscriptions: [M] }, l = [await hear(t, on), await hear(t, on), await hear(t, on)]
  assert.equal((await hear(t, on)).status, 429)
  l[0].stop(); await l[0].over; await new Promise((ok) => setTimeout(ok, 300))
  const again = await hear(t, on); assert.equal(again.status, 200)
  await db.run("DELETE FROM sd_grants WHERE pattern = 'gone@example.org'")
  await Promise.all([l[1].over, l[2].over, again.over])
  assert.equal(again.said.at(-1)?.result?.resultType, 'complete')
})

test('the official client listens too', async () => {
  setPace(100, 20_000)
  const heard: string[] = [], c = await today(s.url, all)
  c.setNotificationHandler('notifications/resources/updated', (n) => { heard.push(n.params.uri) })
  const sub = await c.listen({ resourceSubscriptions: [`${M}/record/artwork/a1`] })
  await new Promise((ok) => setTimeout(ok, 500))
  await change(me, 'clay', 'artwork', 'a1', 'title', 'Heard by the client')
  for (let i = 0; i < 200 && !heard.length; i++) await new Promise((ok) => setTimeout(ok, 25))
  assert.deepEqual(heard, [`${M}/record/artwork/a1`])
  await sub.close(); await c.close()
})

test('how a museum writes: a person sets it, an agent reads it by its tool and by its address, and cannot change it', async () => {
  const c = await today(s.url, all), H = '/museums/clay/house', was = (await ask('GET', H, me)).body
  try {
    const kept = await ask('PUT', H, me, { style: 'Short and warm.', glossary: [{ word: 'surahi', about: 'a water pot', never: true }], base: was.base }); assert.equal(kept.status, 200, JSON.stringify(kept.body))
    const r = await c.callTool({ name: 'house_style', arguments: { museum: 'clay' } }) as { structuredContent: { style: string; glossary: { word: string; never: boolean }[] } }
    assert.deepEqual([r.structuredContent.style, r.structuredContent.glossary.map((t) => [t.word, t.never])], ['Short and warm.', [['surahi', true]]]); assert.ok(!JSON.stringify(r).includes('@'), 'no address of a person')
    assert.deepEqual(JSON.parse(((await c.readResource({ uri: `${M}/house` })).contents[0] as { text: string }).text), r.structuredContent)
    assert.equal((await ask('PUT', H, `Bearer ${all}`, { style: 'Mine', glossary: [], base: kept.body.base })).status, 403)
    await ask('PUT', H, me, { style: '', glossary: [], base: kept.body.base })
  } finally { await c.close() }
})
