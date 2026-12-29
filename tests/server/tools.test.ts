/** Every tool, asked by the official clients of both ages: they hold each answer against what the tool says it gives. */
import assert from 'node:assert/strict'
import { after, before as first, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { ROUTES } from '../../src/server/api/routes'
import { listTools, TOOLS } from '../../src/server/agent/tools'
import { FOR_PEOPLE, WITHOUT } from '../../src/server/agent/without'
import { before, serve, today, token, type Served } from './connector'
import { fullWorld, grant, item, photograph } from './museums'
import { ask, OWNER, signIn } from './world'

let db: Db, s: Served, me: string, all: string
first(async () => { db = await fullWorld(); me = await signIn(db, OWNER); s = await serve(); all = await token(db, OWNER) })
after(async () => { await s.close(); await db.close() })
type Out = { content: { type: string; text?: string; mimeType?: string }[]; structuredContent?: any; isError?: boolean } // eslint-disable-line @typescript-eslint/no-explicit-any

test('whatever an agent may ask has a tool, or a reason why not', () => {
  const open = ROUTES.filter((r) => r.agents !== 'never').map((r) => `${r.method} ${r.path}`), named = new Set(TOOLS.flatMap((t) => t.routes))
  assert.deepEqual(open.filter((r) => !named.has(r) && !WITHOUT[r]), [], 'without a tool: make one, or write down why not in src/server/agent/without.ts')
  assert.deepEqual([...named, ...Object.keys(WITHOUT)].filter((r) => !open.includes(r)), [], 'named, and no such address is open to agents')
  assert.deepEqual(Object.keys(WITHOUT).filter((r) => named.has(r)), [], 'has a tool after all')
  const by = new Map(ROUTES.map((r) => [`${r.method} ${r.path}`, r.agents]))
  for (const r of Object.keys(FOR_PEOPLE)) assert.equal(by.get(r), 'never', r)
})

test('what a tool says of itself is what its addresses are', () => {
  const by = new Map(ROUTES.map((r) => [`${r.method} ${r.path}`, r])), rank = { read: 0, propose: 1, draft: 2, never: 3 }
  assert.equal(new Set(TOOLS.map((t) => t.name)).size, TOOLS.length)
  for (const t of TOOLS) {
    const r = t.routes.map((x) => by.get(x)!), writes = r.some((x) => x.writes || x.files)
    assert.equal(rank[t.scope], Math.max(...r.map((x) => rank[x.agents])), `${t.name}: its scope`)
    assert.equal(!!t.does, writes, `${t.name}: whether it writes`)
    assert.match(t.name, /^[a-z_]{3,64}$/)
    assert.equal(t.output.type, 'object', `${t.name}: older programs know only an object`)
  }
  for (const t of listTools()) for (const k of ['readOnlyHint', 'destructiveHint', 'idempotentHint', 'openWorldHint'] as const) assert.equal(typeof t.annotations[k], 'boolean', `${t.name}.${k}`)
  assert.equal(JSON.stringify(listTools()), JSON.stringify(listTools()))
  assert.deepEqual(listTools({ for: 'own' }).filter((t) => ['update_job', 'list_jobs', 'decide_changes', 'start_upload'].includes(t.name)), [])
})

/** One or more questions for every tool that looks. A new one without a line here fails. */
const LOOKS: Record<string, (m: string, type: string) => object[]> = {
who_am_i: () => [{}], list_museums: () => [{}], describe_museum: (museum, type) => [{ museum }, { museum, type }], find_records: (museum, type) => [{ museum }, { museum, type, limit: 1, fields: ['title', 'description'], sort: 'title' }, { museum, type, limit: 2, sort: 'changed', down: true }],
  read_record: (museum, type) => [{ museum, type, id: 'a1' }], record_history: (museum, type) => [{ museum, type, id: 'a1' }], compare_versions: (museum, type) => [{ museum, type, id: 'a1' }], list_changes: (museum) => [{ museum }, { museum, state: 'undone', full: true }],
  check_changes: (museum) => [{ museum, quick: true }], publishing_rules: (museum) => [{ museum }], list_publications: (museum) => [{ museum }], list_prepared: (museum) => [{ museum }], list_trash: (museum) => [{ museum }], list_bin: (museum) => [{ museum }], read_values: (museum) => [{ museum }, { museum, scope: 'museum', key: 'note' }],
  translations: (museum) => [{ museum }], reading_marks: (museum) => [{ museum }], list_jobs: (museum) => [{ museum }], list_points: (museum) => [{ museum }], list_walks: (museum) => [{ museum }], list_tasks: (museum) => [{ museum }], find_files: (museum) => [{ museum }, { museum, unused: true, kind: 'image' }],
  visitor_figures: (museum) => [{ museum }, { museum, days: 7 }], room_speed: (museum) => [{ museum }], visitor_comments: (museum) => [{ museum }], visitor_prints: (museum) => [{ museum }], maker_stories: (museum) => [{ museum }], list_presets: (museum) => [{ museum }], house_style: (museum) => [{ museum }], search: () => [{ q: 'clay' }], what_was_done: (museum) => [{}, { museum, agents: true }],
}
const ELSEWHERE = ['room_plan', 'read_point', 'read_file', 'see_asked_file', 'read_prepared', 'read_change', /* waiting.test.ts: */ 'wait_for_person', /* controls.test.ts, where a museum has a ledger: */ 'find_controls', 'read_control', 'compare_controls']
test('every tool that looks answers as it says, to the clients of both ages', async () => {
  const [a, b] = [await today(s.url, all), await before(s.url, all)]
  assert.equal(a.getNegotiatedProtocolVersion(), '2026-07-28')
  const listed = (await a.listTools()).tools
  assert.deepEqual(listed.map((t) => t.name), TOOLS.map((t) => t.name)); assert.equal((await b.listTools()).tools.length, TOOLS.length)
  assert.deepEqual(TOOLS.filter((t) => !t.does && !LOOKS[t.name] && !ELSEWHERE.includes(t.name)).map((t) => t.name), [])
  for (const [museum, type] of [['clay', 'artwork'], ['stone', 'sculpture']]) for (const [name, of] of Object.entries(LOOKS)) for (const args of of(museum, type)) for (const c of [a, b]) {
    const r = (await c.callTool({ name, arguments: args as Record<string, unknown> })) as Out, t = listed.find((x) => x.name === name)!
    assert.ok(!r.isError, `${name} ${JSON.stringify(args)}: ${r.content[0]?.text}`)
    assert.deepEqual(JSON.parse(r.content[0].text!), r.structuredContent, name)
    assert.ok(t.annotations?.readOnlyHint)
  }
  await a.close(); await b.close()
})

test('a point and a file with their pictures', async () => {
  const c = await today(s.url, all), pt = await ask('POST', '/museums/stone/points', me, { room: 'gallery', words: 'Crooked', mends: 'agent', picture: 'data:image/png;base64,iVBORw0KGgo=' })
  const r = await c.callTool({ name: 'read_point', arguments: { museum: 'stone', id: pt.body.id } }) as Out
  assert.deepEqual([r.structuredContent.words, r.structuredContent.picture, r.content[1].type, r.content[1].mimeType], ['Crooked', undefined, 'image', 'image/png'])
  await c.close()
})

test('a refusal says what to do: an unknown word, a wrong kind, too much, a record changed meanwhile', async () => {
  const c = await today(s.url, all), call = async (name: string, args: Record<string, unknown>) => { const r = await c.callTool({ name, arguments: args }) as Out; assert.ok(r.isError, name); assert.equal(r.structuredContent, undefined); return JSON.parse(r.content[0].text!) as { error: string; message: string; next?: string } }
  assert.match((await call('find_records', { museum: 'clay', typ: 'x' })).message, /Not known: typ.*Known are: museum, type/)
  assert.match((await call('find_records', { museum: 'clay', limit: 'many' })).message, /“limit” must be a whole number/)
  assert.match((await call('visitor_figures', { museum: 'clay', days: 8 })).message, /one of 7, 30, 90, 365/)
  assert.match((await call('propose_changes', { museum: 'clay', why: 'x', edits: [] })).message, /empty/)
  assert.match((await call('propose_changes', { museum: 'clay', why: 'x', edits: [{ type: 'artwork', id: 'a1' }] })).message, /Missing: edits\[0\]\.base/)
  assert.match((await call('describe_museum', { museum: 'clay', type: 'nothing' })).message, /Kinds of record here: /)
  const x = await call('propose_changes', { museum: 'clay', why: 'x', edits: [{ type: 'artwork', id: 'a1', path: 'title', value: 'x', base: 'old~0' }] })
  assert.deepEqual([x.error, /Read the record again/.test(x.next!)], ['conflict', true])
  assert.equal((await call('read_record', { museum: 'nowhere', type: 'artwork', id: 'a1' })).error, 'not_found')
  await c.close()
})

test('trying a change makes every check and keeps nothing', async () => {
  const c = await today(s.url, all), r = (await c.callTool({ name: 'read_record', arguments: { museum: 'clay', type: 'artwork', id: 'a1' } }) as Out).structuredContent
  await ask('GET', '/museums', `Bearer ${all}`)
  const was = await photograph(db), edit = (value: unknown, path = 'title') => ({ museum: 'clay', why: 'x', dryRun: true, edits: [{ type: 'artwork', id: 'a1', path, value, base: r.base }] })
  const t = await c.callTool({ name: 'propose_changes', arguments: edit('Only tried') }) as Out
  assert.deepEqual([t.structuredContent.dryRun, t.structuredContent.changes[0].after, t.structuredContent.changes[0].id, t.structuredContent.bases], [true, 'Only tried', 0, {}], t.content[0].text)
  assert.equal((await c.callTool({ name: 'propose_changes', arguments: edit('x', 'no.such') }) as Out).isError, true)
  assert.deepEqual(await photograph(db), was)
  await c.close()
})

test('what may be drafted needs its own yes, and the program is told which', async () => {
  const less = await token(db, OWNER, ['read', 'propose']), r = await fetch(`${s.url}/agent`, { method: 'POST', headers: { authorization: `Bearer ${less}`, 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'decide_changes', arguments: { museum: 'clay', ids: [1], take: true } } }) })
  assert.equal(r.status, 403); assert.match(r.headers.get('www-authenticate')!, /insufficient_scope.*read propose draft/)
  const c = await today(s.url, all), base = (await c.callTool({ name: 'read_record', arguments: { museum: 'clay', type: 'artwork', id: 'a2' } }) as Out).structuredContent.base
  const p = (await c.callTool({ name: 'propose_changes', arguments: { museum: 'clay', why: 'x', proposal: true, edits: [{ type: 'artwork', id: 'a2', path: 'title', value: 'Taken', base }] } }) as Out).structuredContent
  assert.equal(p.changes[0].state, 'proposed')
  assert.equal((await c.callTool({ name: 'decide_changes', arguments: { museum: 'clay', ids: [p.changes[0].id], take: true } }) as Out).structuredContent.changes[0].state, 'draft')
  const d = (await c.callTool({ name: 'compare_versions', arguments: { museum: 'clay', type: 'artwork', id: 'a2' } }) as Out).structuredContent
  assert.deepEqual([d.same, d.changed.map((x: { path: string }) => x.path)], [false, ['title']])
  await c.close()
})

test('an agent sees no museum its person may not see, by any tool', async () => {
  await grant(db, 'one@example.org', 'clay', 'viewer'); await signIn(db, 'one@example.org')
  const c = await today(s.url, await token(db, 'one@example.org'))
  for (const [name, of] of Object.entries(LOOKS)) for (const args of of('stone', 'sculpture')) if ('museum' in args) {
    const r = await c.callTool({ name, arguments: args as Record<string, unknown> }) as Out
    assert.ok(r.isError || !r.structuredContent.items.length, `${name} told something of stone`)
  }
  await c.close()
})

test('whoever is taken off the roster has no connection any more, from the next question on', async () => {
  await ask('POST', '/people', me, { pattern: 'gone@example.org', museum: 'clay', role: 'curator' }); await signIn(db, 'gone@example.org')
  const t = await token(db, 'gone@example.org'), c = await today(s.url, t), old = await before(s.url, t)
  assert.ok(!(await c.callTool({ name: 'list_museums', arguments: {} }) as Out).isError)
  assert.equal((await ask('DELETE', '/people?pattern=gone@example.org&museum=clay', me)).status, 200)
  for (const x of [() => c.callTool({ name: 'list_museums', arguments: {} }), () => old.callTool({ name: 'list_museums', arguments: {} })]) await assert.rejects(x)
  const r = await fetch(`${s.url}/agent`, { method: 'POST', headers: { authorization: `Bearer ${t}`, 'content-type': 'application/json' }, body: '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' })
  assert.deepEqual([r.status, /invalid_token/.test(r.headers.get('www-authenticate') ?? '')], [401, true])
})

test('the bin: an agent sees nothing of visitors in it, and puts back only what no visitor sees by it', async () => {
  const t = await ask('POST', '/museums/clay/tasks', me, { title: 'Dust the shelf' })
  assert.equal((await ask('DELETE', `/museums/clay/tasks/${t.body.id}`, me)).status, 200)
  await db.run("INSERT INTO comments (id, user_id, body, site) SELECT 'binned', id, 'Private words', 'clay' FROM users WHERE email = $1", [OWNER])
  assert.equal((await ask('DELETE', '/museums/clay/comments/binned', me)).status, 200)
  const c = await today(s.url, all), items = (await c.callTool({ name: 'list_bin', arguments: { museum: 'clay' } }) as Out).structuredContent.items as { id: string; kind: string; canRestore: boolean }[]
  assert.deepEqual(items.map((x) => [x.kind, x.canRestore]), [['task', true]])
  const hidden = (await ask('GET', '/museums/clay/bin', me)).body.items.find((x: { kind: string }) => x.kind === 'comment').id as string
  assert.equal((await c.callTool({ name: 'take_from_bin', arguments: { museum: 'clay', id: hidden } }) as Out).isError, true)
  assert.ok(!(await c.callTool({ name: 'take_from_bin', arguments: { museum: 'clay', id: items[0].id } }) as Out).isError)
  assert.ok((await ask('GET', '/museums/clay/tasks', me)).body.items.some((x: { id: string }) => x.id === t.body.id))
  await c.close()
})

test('an agent puts a task and a file nothing uses into the bin; a file in use, and anything for good, is a person’s', async () => {
  const t = await ask('POST', '/museums/stone/tasks', me, { title: 'Sweep the steps' }), c = await today(s.url, all), bin = async (kind: string, id: string, by = c) => (await by.callTool({ name: 'put_in_bin', arguments: { museum: 'stone', kind, id } })) as Out
  const file = (id: string) => db.run("INSERT INTO media (id, folder, stored_name, filename, mime, size, created_at, site) VALUES ($1, 'artworks', $2, $3, 'image/jpeg', 5, now(), 'stone')", [id, `${id}-0a1b2c3d.jpg`, `${id}.jpg`])
  await file('loose'); await file('worn'); await item(db, 'stone-mountain', 'objects', 'wearer', { id: 'wearer', title: 'The wearer', kind: 'stone-piece', height: 1, visible: true, material: 'Marble', text: '', slot: 'n9', image: '/uploads/artworks/worn-0a1b2c3d.jpg' })
  assert.ok(!(await bin('task', t.body.id)).isError); assert.ok(!(await bin('file', 'loose')).isError)
  const no = await bin('file', 'worn'); assert.ok(no.isError); assert.match(no.content[0].text!, /The wearer.*A person decides/)
  const items = (await ask('GET', '/museums/stone/bin', me)).body.items as { id: string; item: string; title: string }[]
  assert.deepEqual(items.map((x) => x.item).sort(), [t.body.id, 'loose'].sort())
  for (const x of items) assert.equal((await ask('POST', `/museums/stone/bin/${x.id}/gone`, `Bearer ${all}`, { title: x.title })).body.error, 'person_only', 'nothing for good')
  assert.equal((await ask('DELETE', '/museums/stone/files/worn', `Bearer ${await token(db, OWNER, ['read', 'propose'])}`)).status, 403, 'only a connection that may write drafts')
  assert.equal((await ask('DELETE', '/museums/stone/files/worn', me)).status, 200, 'a person may, and it can be put back')
  await c.close()
})
