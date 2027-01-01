/** The four real museums in one database: every address that writes, used on each, moves no row of another. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { ROUTES } from '../../src/server/api/routes'
import { setClaude } from '../../src/server/agent/own'
import { setSpeech } from '../../src/server/agent/speech'
import { setHookSender } from '../../src/server/agent/hooks'
import { goOnWithMakes } from '../../src/server/agent/make'
import { seal } from '../../src/server/auth/seal'
import { setCaller } from '../../src/server/museum/links'
import { setFiles } from '../../src/server/museum/storage'
import { ask, OWNER, signIn, type Answer } from './world'
import { findMuseum, putsUp } from '../../src/server/museum/registry'
import { base, change, HOMES, memoryFiles, ownContent, photograph, publish, REAL, realWorld, saidYes, settled, versionOf, grant } from './museums'

let db: Db, me: string
const files = memoryFiles(), used = new Map<string, Set<string>>()
before(async () => { db = await realWorld(); me = await signIn(db, OWNER); setFiles(files.of); setSpeech(async () => new Response(new Uint8Array([0xff, 0xfb, 0x90, 0, ...new Uint8Array(413)]))); process.env.CRON_SECRET = 'the-word'; process.env.SUTRADHAR_SEAL = 'a word that is long enough to lock with'; setClaude({ probe: async () => {}, turn: async () => { throw new Error('not asked') } }) })
after(async () => { setFiles(undefined); setClaude(); setSpeech(); await db.close() })

/** Asks as the owner, with the museum in the address's place, and compares every row of everybody else. */
function wall(m: string) {
  return async (method: string, route: string, params: Record<string, string> = {}, body?: unknown, o: { status?: number; as?: string; query?: string; extra?: Record<string, string> } = {}): Promise<Answer> => {
    const path = route.replace(/:(\w+)/g, (_, k: string) => encodeURIComponent(k === 'm' ? m : params[k])) + (o.query ? `?${o.query}` : '')
    const was = await photograph(db), v = await versionOf(db), r = await settled(me, m, await ask(method, path, o.as ?? (route.startsWith('/tell') ? null : me), body, o.extra)), now = await photograph(db)
    assert.equal(r.status, o.status ?? (r.status === 201 ? 201 : 200), `${method} ${path}: ${JSON.stringify(r.body).slice(0, 600)}`)
    for (const k of new Set([...Object.keys(was), ...Object.keys(now)])) if (k !== m) assert.deepEqual(m === '*' && k === 'shared' ? now[k].filter((x) => !x.startsWith('sd_log ') || was[k].includes(x)) : now[k], was[k], `rows of ${k} after ${method} ${path}`)
    if (r.status >= 400) { assert.deepEqual(now[m], was[m], 'a refusal writes nothing'); assert.equal(await versionOf(db), v) }
    else { const key = `${method} ${route.split('?')[0]}`; used.set(key, (used.get(key) ?? new Set()).add(m)) }
    return r
  }
}
const ids = (r: Answer) => r.body.changes.map((x: { id: number }) => x.id)
const WORK: Record<string, string> = { clay: 'objects', 'hand-block': 'artworks', stone: 'sculptures' }

for (const m of REAL) test(`${m}: files, points, walks, tasks, jobs, values, marks, visitors, people`, async () => {
  const go = wall(m)
  // files
  const t = await go('POST', '/museums/:m/files', {}, { name: 'A Fine Pot.JPG', size: 5 })
  assert.match(t.body.key, /^artworks\/a-fine-pot-[0-9a-f]{32}\.jpg$/)
  await go('POST', '/museums/:m/files/done', {}, { key: t.body.key, name: 'A Fine Pot.JPG' }, { status: 400 })
  files.all.set(`${m}/${t.body.key}`, Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1]))
  const f = await go('POST', '/museums/:m/files/done', {}, { key: t.body.key, name: 'A Fine Pot.JPG' })
  const key = f.body.url.split(`/${m}/`)[1] as string
  assert.match(key, /^artworks\/a-fine-pot-[0-9a-f]{8}\.jpg$/); assert.notEqual(key, t.body.key, 'it stays where nobody else can write')
  await go('PATCH', '/museums/:m/files/:id', { id: f.body.id }, { licence: 'CC0' })
  await go('POST', '/museums/:m/files/small', {}, { name: 'small.jpg', data: Buffer.from([0xff, 0xd8, 0xff, 0xe0, 2]).toString('base64') })
  const d = await go('POST', '/museums/:m/drops', {}, { what: 'The pot from the side' })
  await go('POST', '/museums/:m/drops/:id/file', { id: d.body.id }, { file: f.body.id })
  await go('POST', '/museums/:m/exports', {}, { what: 'file', id: f.body.id })
  await go('DELETE', '/museums/:m/helpers/:id', { id: (await go('POST', '/museums/:m/helpers', {}, { name: 'At night', how: 'read' })).body.id })
  const seen = await ask('GET', `/museums/${m}/files/${f.body.id}`, me)
  assert.deepEqual([seen.body.note.licence, seen.body.uses, seen.body.shown], ['CC0', [], false])
  assert.equal((await ask('GET', `/museums/${m}/files?q=fine&kind=image`, me)).body.total, 1)
  // nobody uses it, until something names it
  const unused = async () => (await ask('GET', `/museums/${m}/files?unused=1&limit=200`, me)).body as { total: number; items: { id: string }[] }
  const free = await unused(); assert.ok(free.items.some((x) => x.id === f.body.id)); assert.ok(free.total >= free.items.length)
  for (const x of free.items.slice(0, 5)) assert.deepEqual([x.id, (await ask('GET', `/museums/${m}/files/${x.id}`, me)).body.uses], [x.id, []], 'the same as asked one by one')
  await db.run("INSERT INTO sd_values (museum, scope, key, json, updated_by, updated_at) VALUES ($1, 'try', 'picture', $2, '', now())", [m, JSON.stringify({ src: `/media/${key}` })])
  assert.ok(!(await unused()).items.some((x) => x.id === f.body.id), 'a setting names it')
  await db.run("DELETE FROM sd_values WHERE museum = $1 AND scope = 'try'", [m])
  await go('DELETE', '/museums/:m/files/:id', { id: f.body.id })
  const inBin = async (item: string) => (await ask('GET', `/museums/${m}/bin`, me)).body.items.find((x: { item: string }) => x.item === item)
  await go('POST', '/museums/:m/bin/:id/restore', { id: (await inBin(f.body.id)).id })
  await go('DELETE', '/museums/:m/files/:id', { id: f.body.id })
  assert.equal(files.all.has(`${m}/${key}`), true, 'in the bin it is still whole')
  const b = await inBin(f.body.id)
  await go('POST', '/museums/:m/bin/:id/gone', { id: b.id }, { title: 'another' }, { status: 400 })
  await go('POST', '/museums/:m/bin/:id/gone', { id: b.id }, { title: b.title })
  assert.equal(files.all.has(`${m}/${key}`), false)
  // walk and review
  const some = (await ask('GET', `/museums/${m}/records?limit=1`, me)).body.items[0], mine = { type: some.type, id: some.id }
  await go('PUT', '/museums/:m/holds/:type/:id', mine, {}); await go('DELETE', '/museums/:m/holds/:type/:id', mine)
  const room = (await ask('GET', `/museums/${m}/manifest`, me)).body.rooms[0].id
  const p = await go('POST', '/museums/:m/points', {}, { room, kind: 'light', words: 'Too dark here', picture: 'data:image/png;base64,AAAA', place: { x: 1 } })
  await go('PATCH', '/museums/:m/points/:id', { id: p.body.id }, { state: 'done' })
  assert.equal((await ask('GET', `/museums/${m}/points/${p.body.id}`, me)).body.picture, 'data:image/png;base64,AAAA', 'a change of state keeps the picture')
  await go('POST', '/museums/:m/walks', {}, { room, verdict: 'right' })
  const k = await go('POST', '/museums/:m/tasks', {}, { title: 'Mend the lamp', due: '2027-01-05', link: { kind: 'point', id: p.body.id } })
  assert.equal(k.body.due, '2027-01-05')
  await go('PATCH', '/museums/:m/tasks/:id', { id: k.body.id }, { column: 'done' })
  const note = await go('POST', '/museums/:m/remarks', {}, { text: 'Who mends it?', people: [OWNER] }, { query: `kind=task&id=${k.body.id}` })
  await go('DELETE', '/museums/:m/remarks/:id', { id: note.body.id })
  await go('DELETE', '/museums/:m/tasks/:id', { id: k.body.id })
  const j = await go('POST', '/museums/:m/jobs', {}, { request: 'Look at the lamps', points: [p.body.id] })
  await go('PATCH', '/museums/:m/jobs/:id', { id: j.body.id }, { state: 'stopped' })
  // values and the card
  await go('PUT', '/museums/:m/values/:scope/:key', { scope: `room:${room}`, key: 'light' }, { value: { warm: 1 }, base: 'new' })
  await go('PUT', '/museums/:m/values/:scope/:key', { scope: `room:${room}`, key: 'light' }, { value: { warm: 2 }, base: 'new' }, { status: 409 })
  await go('PATCH', '/museums/:m', {}, { address: 'https://museum.example.org' })
  // visitors
  await go('PATCH', '/museums/:m/comments/:id', { id: `comment-${m}-1` }, { hidden: true })
  await go('DELETE', '/museums/:m/comments/:id', { id: `comment-${m}-2` })
  assert.deepEqual((await ask('GET', `/museums/${m}/comments`, me)).body.items.map((x: { hidden: boolean; untrusted: boolean }) => [x.hidden, x.untrusted]), [[true, true]])
  for (const n of [1, 2]) files.all.set(`${m}/prints-pending/${n}.png`, Buffer.from('png'))
  const pr = await go('PATCH', '/museums/:m/prints/:id', { id: `print-${m}-1` }, { status: 'approved' })
  assert.match(pr.body.url, new RegExp(`^https://files.example.org/${m}/prints/`)); assert.ok(!files.all.has(`${m}/prints-pending/1.png`))
  await go('DELETE', '/museums/:m/prints/:id', { id: `print-${m}-2` })
  assert.ok(files.all.has(`${m}/prints-pending/2.png`), 'whole, until an owner removes it for good')
  await go('PATCH', '/museums/:m/enquiries/:id', { id: `enquiry-${m}-1` }, { state: 'answered', note: 'Wrote back' })
  await go('DELETE', '/museums/:m/enquiries/:id', { id: `enquiry-${m}-2` })
  const fig = (await ask('GET', `/museums/${m}/figures?days=7`, me)).body
  assert.deepEqual([fig.visits, fig.usualStay, fig.rooms[0].stay, fig.works[0].opened, fig.works[0].looked], [1, 90, 60, 1, 20])
  // a maker's story, by a link and no account
  const hi = (await ask('GET', `/museums/${m}/tell-words`, me)).body.items.find((x: { lang: string }) => x.lang === 'hi').sum; await go('PUT', '/museums/:m/tell-words/:lang', { lang: 'hi' }, { sum: hi })
  const inv = await go('POST', '/museums/:m/invites', {}, { title: 'The first pot', maker: 'Asha', lang: 'hi', days: 7, ask: 'Asha' }), extra = { 'x-tell': inv.body.secret }, sent = { ...extra, 'content-type': 'audio/webm' }
  await go('POST', '/tell/consent', {}, saidYes((await ask('GET', '/tell', null, undefined, extra)).body, ['site']), { extra }); await go('POST', '/museums/:m/invites/:id/consent', { id: inv.body.invite.id }, { uses: ['site'], how: 'told', said: 'By telephone' })
  const st = await go('POST', '/tell/stories', {}, Buffer.from('sound'), { extra: sent, query: 'key=11111111-aaaa&seconds=4' })
  await go('PATCH', '/museums/:m/stories/:id', { id: st.body.id }, { text: 'My first pot broke.', state: 'shown' })
  await go('POST', '/tell/stories/:id', { id: st.body.id }, { yes: true, text: 'My first pot broke.' }, { extra })
  await go('DELETE', '/tell/stories/:id', { id: st.body.id }, undefined, { extra })
  const st2 = await go('POST', '/tell/stories', {}, Buffer.from('sound'), { extra: sent, query: 'key=22222222-aaaa&seconds=4' })
  await go('DELETE', '/museums/:m/stories/:id', { id: st2.body.id })
  // told in person
  const here = (await go('POST', '/museums/:m/invites', {}, { title: 'The second pot', maker: 'Asha', lang: 'bn', link: false })).body.invite.id; await go('POST', '/museums/:m/invites/:id/consent', { id: here }, { uses: [], how: 'told', said: 'At the table' })
  const heard = (await go('POST', '/museums/:m/invites/:id/stories', { id: here }, { text: 'It broke too.' }, { query: 'key=44444444-aaaa' })).body.id; await go('POST', '/museums/:m/stories/:id/answer', { id: heard }, { yes: true, text: 'It broke too.', how: 'told', said: 'She nodded' })
  // one that goes to the site, and off again
  const st3 = (await go('POST', '/tell/stories', {}, Buffer.from('sound'), { extra: sent, query: 'key=33333333-aaaa&seconds=4' })).body.id, tale = `In ${m} my uncle sang to the fire every night, and nobody was allowed to speak before the song was over.`
  await go('PATCH', '/museums/:m/stories/:id', { id: st3 }, { text: tale, state: 'shown' }); await go('POST', '/tell/stories/:id', { id: st3 }, { yes: true, text: tale }, { extra })
  const kinds = (await findMuseum(db, m)).manifest!.types.filter((x) => x.many && x.store.table === 'content_items'), spot = kinds.flatMap((x) => { const w = x.fields.find((y) => y.control === 'longtext' && !y.required && !/[.[]/.test(y.path)), l = ownContent(m)[x.id] ?? [], r = l.length > 2 ? l[1] : undefined; return w && r ? [{ type: x.id, id: r.id, path: w.path }] : [] })[0]; assert.ok(spot)
  const there = async () => (await ask('GET', `/museums/${m}/records/${spot.type}/${spot.id}`, me)).body, asked = { ...spot, base: (await there()).base }
  const pw = await go('POST', '/museums/:m/stories/:id/put', { id: st3 }, asked), pc = await ask('POST', `/museums/${m}/check`, me, { ids: ids(pw) }); await go('POST', '/museums/:m/publish', {}, { ids: ids(pw), digest: pc.body.digest }); assert.equal((await there()).published[spot.path], tale)
  // as in a museum that can only be looked at: there a person has to say that the words are gone
  process.env.SUTRADHAR_LOOK_ONLY = m
  try {
    await go('DELETE', '/museums/:m/stories/:id/consent', { id: st3 }); await go('POST', '/museums/:m/stories/:id/places', { id: st3 }, { ...spot, kind: 'copy', from: true })
    const away = await go('POST', '/museums/:m/stories/off'); await settled(me, m, { ...away, status: 202, body: away.body.batches[0] }); assert.ok(!JSON.stringify((await there()).published).includes('my uncle sang')); await go('POST', '/museums/:m/stories/:id/look', { id: st3 }); await go('POST', '/museums/:m/stories/:id/confirm', { id: st3 });
  } finally { delete process.env.SUTRADHAR_LOOK_ONLY }
  await go('DELETE', '/tell/consent', {}, undefined, { extra })
  await go('DELETE', '/museums/:m/invites/:id', { id: inv.body.invite.id }); await go('DELETE', '/museums/:m/tell-words/:lang', { lang: 'hi' })
  await go('POST', '/v1/museums/:id/pace', { id: m }, { room, tier: 'high', ms: 16.7 }, { status: 204 })
  assert.equal((await ask('GET', `/museums/${m}/pace`, me)).body.rooms[0].now, 17)
  // the ledger: values under a name, and many at once (one that does not fit is left out, and named)
  const line = (await ask('GET', `/museums/${m}/controls`, me)).body.items[0].id
  await go('PUT', '/museums/:m/presets/:id', { id: 'try' }, { name: 'Try', values: { [line]: 'x' } })
  await go('POST', '/museums/:m/controls/fill', {}, { preset: { id: 'try' }, to: ['museum'] })
  await go('DELETE', '/museums/:m/presets/:id', { id: 'try' })
  await go('POST', '/controls/fill', {}, { museums: [m], values: { [line]: 'x' } })
  // the owner's: the key for agents, rules, safety copies, visitors' data, other systems
  await go('PUT', '/museums/:m/key', {}, { company: 'anthropic', key: `sk-ant-${'k'.repeat(44)}`, model: 'claude-opus-5-6', limit: 100 })
  const plan = await go('POST', '/museums/:m/routines', {}, { name: 'Weekly', request: 'Look', when: { every: 'week', day: 1, at: '09:30' }, limit: 5 })
  await go('PATCH', '/museums/:m/routines/:id', { id: plan.body.id }, { on: false }); await go('DELETE', '/museums/:m/routines/:id', { id: plan.body.id })
  // the links in its texts: nobody is called here
  setCaller(async () => ({ status: 200, to: null })); await go('POST', '/museums/:m/links'); await db.run("UPDATE sd_link_checks SET state = 'running' WHERE museum = $1", [m]); await go('PATCH', '/museums/:m/links', {}, { state: 'stopped' })
  // what went on after the answer ends before the next is looked at
  for (let i = 0; i < 400 && (await db.one("SELECT 1 FROM sd_values WHERE scope = 'clock' AND key = 'links' AND (json->>'until')::numeric > 0")); i++) await new Promise((ok) => setTimeout(ok, 25))
  // a conversation with the museum's own agent, and all of it taken back
  setClaude({ probe: async () => {}, turn: async () => ({ id: 'm', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content: [{ type: 'text', text: 'Yes.' }], stop_reason: 'end_turn', usage: { input_tokens: 1, output_tokens: 1 } }) as never })
  const own = await go('POST', '/museums/:m/jobs', {}, { request: 'Look', own: true }), quiet = async () => { for (let i = 0; i < 400 && !(await db.one("SELECT 1 FROM sd_jobs j JOIN sd_runs r ON r.job = j.id WHERE j.id = $1 AND j.state = 'done' AND r.lease IS NULL", [own.body.id])); i++) await new Promise((r) => setTimeout(r, 25)) }
  await quiet(); await go('POST', '/museums/:m/jobs/:id/say', { id: own.body.id }, { text: 'And that?' }); await quiet()
  assert.equal((await ask('GET', `/museums/${m}/jobs/${own.body.id}`, me)).body.talk.length, 4)
  await go('POST', '/museums/:m/jobs/:id/undo', { id: own.body.id })
  await go('PUT', '/museums/:m/agent/limits', {}, { money: 50, acts: 100, areas: ['sky'] })
  await grant(db, 'translates@example.org', m, 'translator'); await go('PUT', '/museums/:m/agent/people', {}, { address: 'translates@example.org', limit: 100 })
  await go('DELETE', '/museums/:m/key')
  await go('PUT', '/museums/:m/services/:service', { service: 'anthropic' }, { key: `sk-ant-${'k'.repeat(44)}` })
  await go('PUT', '/museums/:m/uses/:use', { use: 'agent' }, { service: 'anthropic', model: 'claude-sonnet-5-6', allowed: true })
  await go('PUT', '/museums/:m/money', {}, { limit: 100 })
  await go('PUT', '/museums/:m/services/:service', { service: 'sarvam' }, { key: 's'.repeat(40) })
  const say = { service: 'elevenlabs', model: 'eleven_v4', voice: 'v1' }
  await go('PUT', '/museums/:m/services/:service', { service: 'elevenlabs' }, { key: 'e'.repeat(40) })
  await go('PUT', '/museums/:m/house', {}, { style: 'Short', base: 'none' })
  await go('PUT', '/museums/:m/stop', {}, { on: true, why: 'A test' }); await go('PUT', '/museums/:m/stop', {}, { on: false })
  await go('POST', '/museums/:m/voices/hear', {}, { ...say, lang: 'en', text: 'Hello' })
  await go('POST', '/museums/:m/effects', {}, { text: 'A hammer', seconds: 1, most: 50 })
  const who = (await ask('POST', `/museums/${m}/invites`, me, { title: 'Told', maker: 'A maker', lang: 'en', link: false })).body.invite.id as string, told = `told-${m}`
  await ask('POST', `/museums/${m}/invites/${who}/consent`, me, { uses: ['listen'], how: 'told', said: 'Yes' }); await go('PUT', '/museums/:m/uses/:use', { use: 'listen' }, { allowed: true })
  await db.run("INSERT INTO sd_stories (id, museum, invite, key, seconds, mime, sound, at) VALUES ($1, $2, $3, 'k', 5, 'audio/webm', '\\x00', now())", [told, m, who])
  setSpeech(async () => Response.json({ text: 'As it was told', audio_duration_secs: 5 })); await go('POST', '/museums/:m/stories/:id/listen', { id: told }, { most: 50 })
  await db.run('DELETE FROM sd_stories WHERE id = $1', [told]); await db.run('DELETE FROM sd_consents WHERE invite = $1', [who]); await db.run('DELETE FROM sd_invites WHERE id = $1', [who])
  setSpeech(async () => new Response(new Uint8Array([0xff, 0xfb, 0x90, 0, ...new Uint8Array(413)])))
  // the two museums whose stops play a sound
  if (m === 'clay' || m === 'hand-block') {
    setSpeech(async () => Response.json({ voices: [{ voice_id: 'v1' }] })); await go('PUT', '/museums/:m/uses/:use', { use: 'guide' }, { voices: { en: say } })
    setSpeech(async () => new Response(new Uint8Array([0xff, 0xfb, 0x90, 0, ...new Uint8Array(413)])))
    const j = await go('POST', '/museums/:m/make', {}, { kind: 'guide', records: [{ type: 'tour', id: 'tour' }], langs: ['en'], path: 'stops[0].text', most: 50 })
    // what is done after the answer moves nobody else either
    const was = await photograph(db); await goOnWithMakes(db); for (let i = 0; i < 200 && !(await db.one("SELECT 1 FROM sd_jobs WHERE id = $1 AND state = 'proposed'", [j.body.id])); i++) await new Promise((r) => setTimeout(r, 25))
    const now = await photograph(db); for (const x of REAL) if (x !== m) assert.deepEqual(now[x], was[x], x)
    assert.ok(await db.one("SELECT 1 FROM sd_jobs WHERE id = $1 AND state = 'proposed'", [j.body.id]))
  }
  await go('DELETE', '/museums/:m/services/:service', { service: 'anthropic' })
  const ready = await go('POST', '/museums/:m/prepared', {}, { kind: 'rules', on: ['second'], why: 'Two pairs of eyes' })
  await go('PUT', '/museums/:m/rules', {}, { on: ['second'] })
  await go('PATCH', '/museums/:m/prepared/:id', { id: ready.body.id }, { state: 'done' })
  await go('PUT', '/museums/:m/rules', {}, { on: [] })
  const copy = await go('POST', '/museums/:m/copies'), cid = copy.body.id
  await go('PUT', '/museums/:m/copies', {}, { every: 'off', keep: 7, before: false })
  await go('POST', '/museums/:m/copies/:id/back', { id: cid }, undefined, { status: 409 })
  await go('DELETE', '/museums/:m/copies/:id', { id: cid })
  await go('PUT', '/museums/:m/visitors/keep', {}, { figures: 3650, comments: 3650 })
  await go('POST', '/museums/:m/visitors/person', {}, { email: 'nobody-here@example.org', erase: true })
  const rk = await go('POST', '/museums/:m/read-keys', {}, { name: 'The app' })
  await go('DELETE', '/museums/:m/read-keys/:id', { id: rk.body.key.id })
  const hk = await go('POST', '/museums/:m/hooks', {}, { url: 'https://example.org/hear', events: ['published'] })
  await go('DELETE', '/museums/:m/hooks/:id', { id: hk.body.hook.id })
  const named = (id: string) => db.run("INSERT INTO sd_agent_hooks (id, museum, person, app, client, name, url, sealed, until, upto, next_at) VALUES ($2, $1, 'x', 'x', 'x', 'point.made', 'https://example.org/', $3, now() + interval '1 hour', 0, now())", [m, id, seal(m, `whsec_${Buffer.alloc(32).toString('base64')}`)])
  setHookSender(async () => ({ status: 200, text: '' })); await go('PUT', '/museums/:m/agent-hooks', {}, { on: true }); await named('one'); await go('DELETE', '/museums/:m/agent-hooks/:id', { id: 'one' })
  // shutting it ends those of this museum and no others
  await named('two'); await go('PUT', '/museums/:m/agent-hooks', {}, { on: false }); setHookSender()
  // people
  for (const method of ['POST', 'PATCH']) await go(method, '/people', {}, { pattern: 'new@example.org', museum: m, role: method === 'POST' ? 'viewer' : 'curator' })
  await go('DELETE', '/people', {}, undefined, { query: `pattern=new@example.org&museum=${m}` })
  // the other museum's things do not exist here
  const other = REAL.find((x) => x !== m)!
  await go('PATCH', '/museums/:m/comments/:id', { id: `comment-${other}-1` }, { hidden: false }, { status: 404 })
  await go('PATCH', '/museums/:m/enquiries/:id', { id: `enquiry-${other}-1` }, { state: 'closed' }, { status: 404 })
  await go('DELETE', '/museums/:m/prints/:id', { id: `print-${other}-1` }, undefined, { status: 404 })
  assert.ok((await ask('GET', `/log?museum=${m}`, me)).body.items.every((x: { museum: string }) => x.museum === m))
})

for (const m of ['clay', 'hand-block', 'stone']) test(`${m}: its own records through its own checks: edit, publish, restore, trash, put back, plan`, async () => {
  const go = wall(m), type = WORK[m], own = ownContent(m), rec = own[type][0], title = String(rec.title), last = own[type].findLast((x) => x.kind !== 'spectacle' && !putsUp({ id: m })?.[type]?.includes(x.id))!
  const send = async (path: string, value: unknown, more: object = {}) => go('POST', '/museums/:m/changes', {}, { edits: [{ type, id: rec.id, path, value, base: await base(me, m, type, rec.id), ...more }] })
  const out = async (list: number[], more: object = {}) => go('POST', '/museums/:m/publish', {}, { ids: list, digest: (await ask('POST', `/museums/${m}/check`, me, { ids: list })).body.digest, ...more })
  const stored = async (id: string) => (await ask('GET', `/museums/${m}/records/${type}/${encodeURIComponent(id)}`, me)).body.published

  const first = await out(ids(await send('title', 'Another title')))
  assert.equal((await stored(rec.id)).title, 'Another title')
  const { title: _t, ...rest } = await stored(rec.id), { title: _u, ...was } = rec
  for (const k of Object.keys(was)) assert.deepEqual(rest[k], was[k], `${k} is as it was`)
  await out(ids(await send('title', 'A third title')))
  const h = (await ask('GET', `/museums/${m}/history?type=${type}&id=${rec.id}`, me)).body.items
  await out(ids(await send('', h[1].rev, { op: 'restore' })))
  assert.equal((await stored(rec.id)).title, 'Another title')
  // trash and back out of it
  const gone = await go('POST', '/museums/:m/changes', {}, { edits: [{ type, id: last.id, op: 'delete', base: await base(me, m, type, last.id) }] })
  await out(ids(gone))
  const t = (await ask('GET', `/museums/${m}/trash`, me)).body.items.find((x: { id: string }) => x.id === last.id)
  const back = await go('POST', '/museums/:m/changes', {}, { edits: [{ type, id: last.id, op: 'restore', value: t.rev, base: 'new~0' }] })
  await out(ids(back))
  assert.equal((await stored(last.id)).title, last.title)
  // put back what was before everything
  const zero = await go('POST', '/museums/:m/batches/:n/back', { n: String(first.body.number - 1) })
  assert.equal(zero.body.state, 'published'); assert.equal((await stored(rec.id)).title, title)
  // back to a safety copy: drafts, then away with them
  const copy = await go('POST', '/museums/:m/copies'); await out(ids(await send('title', 'After the copy')))
  const again = await go('POST', '/museums/:m/copies/:id/back', { id: copy.body.id })
  assert.deepEqual(again.body.changes.map((x: { item: string }) => x.item), [rec.id])
  await out(ids(again)); assert.equal((await stored(rec.id)).title, title)
  // proposals
  const q = await go('POST', '/museums/:m/changes', {}, { proposal: true, edits: [{ type, id: rec.id, path: 'title', value: 'Proposed', base: await base(me, m, type, rec.id) }] })
  const taken = await go('POST', '/museums/:m/changes/decide', {}, { ids: ids(q), take: true })
  // planned, called off, planned again; the scheduler comes twice at once
  const soon = { at: new Date(Date.now() + 3600_000).toISOString() }, plan = await out(ids(taken), soon)
  await go('DELETE', '/museums/:m/batches/:n', { n: String(plan.body.number) })
  await out(ids(taken), soon)
  // its own work for every museum (tonight's safety copies) is done first: then only the publication is left
  await ask('GET', '/cron', 'Bearer the-word')
  await db.run("UPDATE sd_batches SET planned_for = '2026-01-01T00:00:00Z' WHERE museum = $1 AND state = 'planned'", [m])
  const v = await versionOf(db), before = await photograph(db)
  const twice = await Promise.all([ask('GET', '/cron', 'Bearer the-word'), ask('GET', '/cron', 'Bearer the-word')])
  assert.deepEqual(twice.flatMap((x) => x.body.items).map((x: { state: string }) => x.state), ['published'], 'once, not twice')
  assert.equal(await versionOf(db), v + 1)
  const now = await photograph(db)
  for (const k of Object.keys(now)) if (k !== m) assert.deepEqual(now[k], before[k])
  used.set('GET /cron', (used.get('GET /cron') ?? new Set()).add(m))
  assert.equal((await stored(rec.id)).title, 'Proposed')
  // a change taken back; a mark on a text
  const w = await send('title', 'Never mind')
  await go('DELETE', '/museums/:m/changes/:id', { id: String(ids(w)[0]) })
  if (m !== 'stone') {
    const p = { type, id: rec.id, lang: 'hi' }
    await go('PUT', '/museums/:m/readings/:type/:id/:lang', p)
    assert.deepEqual((await ask('GET', `/museums/${m}/readings`, me)).body.counts, { hi: 1 })
    await send('title', 'The English changes')
    assert.equal((await ask('GET', `/museums/${m}/readings?type=${type}&id=${rec.id}`, me)).body.items[0].holds, false, 'the mark falls away')
    await go('DELETE', '/museums/:m/readings/:type/:id/:lang', p)
  }
  // back to what the build brings: only where there are releases
  await go('POST', '/museums/:m/build/back', {}, {}, m === 'stone' ? {} : { status: 409 })
  if (m === 'stone') { assert.equal((await stored(rec.id)).title, title); assert.equal((await stored(last.id)).title, last.title) }
})

test('every kind of record of every museum goes through: what its build brings is accepted and written back as it is', async () => {
  for (const m of ['clay', 'hand-block', 'stone']) {
    const go = wall(m), man = (await ask('GET', `/museums/${m}/manifest`, me)).body, made: string[] = []
    for (const t of man.types) {
      const r = (await ask('GET', `/museums/${m}/records?type=${t.id}&limit=1`, me)).body.items[0], f = t.fields.find((x: { path: string; control: string; readOnly?: boolean }) => ['title', 'name', 'body', 'intro', 'subtitle'].includes(x.path) && !x.readOnly)
      if (!r || !f) { made.push(`${t.id}: nothing to change`); continue }
      const c = await go('POST', '/museums/:m/changes', {}, { edits: [{ type: t.id, id: r.id, path: f.path, value: 'New words', base: r.base }] }), before = r.item
      const out = await publish(me, m, ids(c)); assert.equal(out.status, 200, `${m} ${t.id}: ${JSON.stringify(out.body)}`)
      const now = (await ask('GET', `/museums/${m}/records/${t.id}/${encodeURIComponent(r.id)}`, me)).body.published
      assert.equal(now[f.path], 'New words')
      for (const k of Object.keys(before)) if (k !== f.path) assert.deepEqual(now[k], before[k], `${m} ${t.id}.${k}`)
      made.push(t.id)
    }
    console.log(m, made.join(', '))
  }
})

test('stone: the size of an uploaded model is what the server measures, whatever is said', async () => {
  const glb = (size: number[]) => {
    let s = JSON.stringify({ asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }], meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }], accessors: [{ count: 36, componentType: 5126, type: 'VEC3', min: [0, 0, 0], max: size }] })
    while (s.length % 4) s += ' '
    const b = Buffer.alloc(20 + s.length); b.writeUInt32LE(0x46546c67, 0); b.writeUInt32LE(2, 4); b.writeUInt32LE(b.length, 8); b.writeUInt32LE(s.length, 12); b.writeUInt32LE(0x4e4f534a, 16); b.write(s, 20)
    return b
  }
  const add = async (m: string, name: string, bytes: Buffer) => {
    const t = await ask('POST', `/museums/${m}/files`, me, { name, size: bytes.length })
    files.all.set(`${m}/${t.body.key}`, bytes)
    return (await ask('POST', `/museums/${m}/files/done`, me, { key: t.body.key, name })).body.url as string
  }
  const id = String(ownContent('stone').sculptures[0].id), good = glb([1, 2, 0.5]), broken = Buffer.from(good).fill('x', 20), url = await add('stone', 'horse.glb', good)
  const c = await change(me, 'stone', 'sculptures', id, 'model', url)
  assert.equal(c.status, 200, JSON.stringify(c.body))
  const draft = (await ask('GET', `/museums/stone/records/sculptures/${id}`, me)).body.draft
  assert.deepEqual(draft.dims, { w: 1, h: 2, d: 0.5, triangles: 12, bytes: good.length })
  assert.equal((await change(me, 'stone', 'sculptures', id, 'dims', { w: 9, h: 9, d: 9 })).status, 400, 'nobody types it')
  for (const bad of [await add('stone', 'broken.glb', broken), await add('clay', 'theirs.glb', good), 'https://elsewhere.example.org/x.glb']) {
    const r = await change(me, 'stone', 'sculptures', id, 'model', bad)
    assert.deepEqual([r.status, r.body.field], [400, 'model'], bad)
  }
  // the museum's own model again: its size comes with the build
  await change(me, 'stone', 'sculptures', id, 'model', ownContent('stone').sculptures[0].model)
  assert.equal((await ask('GET', `/museums/stone/records/sculptures/${id}`, me)).body.draft.dims, undefined)
})

test('stone: a listing is made, published and taken away; a kind of record that metal does not have is not taken', async () => {
  const c = await change(me, 'stone', 'listings', 'a-bowl', '', { title: 'A bowl', description: 'Turned from one block.', category: 'vessel', availability: 'ask', piece: ownContent('stone').sculptures[0].id }, { op: 'create', base: 'new~0' })
  assert.equal(c.status, 200, JSON.stringify(c.body))
  assert.equal((await publish(me, 'stone', ids(c))).status, 200)
  const live = await db.one<{ live: { title: string } }>("SELECT live FROM market_listings WHERE site = 'stone' AND id = 'a-bowl' AND archived = 0")
  assert.equal(live!.live.title, 'A bowl')
  assert.equal((await publish(me, 'stone', ids(await change(me, 'stone', 'listings', 'a-bowl', '', null, { op: 'delete' })))).status, 200)
  assert.equal((await db.one<{ archived: number }>("SELECT archived FROM market_listings WHERE site = 'stone' AND id = 'a-bowl'"))!.archived, 1)
  const rows = async () => (await db.one<{ n: number }>('SELECT count(*) AS n FROM content_items WHERE exhibition_id = $1', [HOMES.metal]))!.n, had = await rows()
  const m = await ask('POST', '/museums/metal/changes', me, { edits: [{ type: 'objects', id: 'x', path: 'title', value: 'x', base: 'new~0' }] })
  assert.ok(m.status >= 400)
  assert.equal(await rows(), had)
})

test('the key for all museums, and its limit: no row of any museum moves', async () => {
  // what is done for all museums is written in the log as nobody's in particular
  const go = wall('*')
  await go('PUT', '/services/:service', { service: 'anthropic' }, { key: `sk-ant-${'k'.repeat(44)}` })
  await go('PUT', '/services/money', {}, { limit: 500 })
  await go('DELETE', '/services/:service', { service: 'anthropic' })
  await go('PUT', '/stop', {}, { on: true }); await go('PUT', '/stop', {}, { on: false })
})

test('nothing that writes has been left out', () => {
  const content = /changes|publish|batches|readings|cron|back$/, own = /^\/(auth|me|roles|connect|connections|museums$|people\/)/ // of nobody's museum, or of a new one: ground, people, roster, agents, new
  for (const r of ROUTES) if (r.writes && !own.test(r.path)) {
    const k = `${r.method} ${r.path}`, want = /^\/(services|stop)/.test(r.path) ? ['*'] : /readings|make$/.test(r.path) ? ['clay', 'hand-block'] : /build\/back$/.test(r.path) ? ['stone'] : content.test(r.path) ? ['clay', 'hand-block', 'stone'] : [...REAL]
    // at least there: metal publishes too, where a maker's story goes to its site
    assert.deepEqual(want.filter((m) => !used.get(k)?.has(m)), [], k)
  }
})
