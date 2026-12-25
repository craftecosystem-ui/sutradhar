/** Somebody whose role is to look: at every address that writes, with what an honest request would hold, not only an empty one. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { ROUTES } from '../../src/server/api/routes'
import type { Db } from '../../src/server/db'
import { setFiles } from '../../src/server/museum/storage'
import { ask, OWNER, signIn } from './world'
import { base, change, fullWorld, grant, memoryFiles, photograph } from './museums'

let db: Db, me: string, viewer: string
const M = '/museums/clay', files = memoryFiles()
before(async () => { process.env.SUTRADHAR_SEAL = 'a word that is long enough to lock with'; db = await fullWorld(); me = await signIn(db, OWNER); await grant(db, 'looks@example.org', 'clay', 'viewer'); viewer = await signIn(db, 'looks@example.org'); setFiles(files.of) })
after(async () => { setFiles(undefined); await db.close() })

/** Asked, or worked out, for themselves alone; nothing of the museum moves by it. */
const THEIRS = ['POST /museums/:m/check', 'POST /museums/:m/preview', 'POST /museums/:m/make/estimate', 'POST /museums/:m/exports']
test('a viewer writes nothing, by any address of the museum', async () => {
  const made = async (path: string, body: object) => { const r = await ask('POST', `${M}${path}`, me, body); assert.equal(r.status, 201, `${path} ${JSON.stringify(r.body)}`); return r.body.id as string }
  const point = await made('/points', { words: 'Too dark', kind: 'light' }), task = await made('/tasks', { title: 'A task' }), job = await made('/jobs', { request: 'A job' }), b = await base(me, 'clay', 'artwork', 'a1'), draft = (await change(me, 'clay', 'artwork', 'a1', 'title', 'By the owner')).body.changes[0].id as number
  const wish = (await ask('POST', `${M}/changes`, me, { proposal: true, edits: [{ type: 'artwork', id: 'a2', path: 'title', value: 'Proposed', base: await base(me, 'clay', 'artwork', 'a2') }] })).body.changes[0].id as number, old = await made('/tasks', { title: 'Of yesterday' }), ON = `?kind=task&id=${task}`
  assert.equal((await ask('DELETE', `${M}/tasks/${old}`, me)).status, 200)
  assert.equal((await ask('POST', `${M}/remarks${ON}`, me, { text: 'By the owner' })).status, 201)
  const remark = (await db.one<{ id: string }>('SELECT id FROM sd_remarks'))!.id, bin = (await ask('GET', `${M}/bin`, me)).body.items[0].id as string
  const edit = { type: 'artwork', id: 'a1', path: 'title', value: 'x', base: b }, IDS: [RegExp, string][] = [[/\/points\/:id/, point], [/\/tasks\/:id/, task], [/\/jobs\/:id/, job], [/\/changes\/:id/, String(draft)], [/\/holds\//, 'a1'], [/\/bin\/:id/, bin], [/\/remarks\/:id/, remark]]
  const BODY: Record<string, object> = {
    'POST /museums/:m/changes': { edits: [edit] }, 'POST /museums/:m/changes/decide': { ids: [wish], take: true }, 'POST /museums/:m/points': { words: 'x', kind: 'light' }, 'PATCH /museums/:m/points/:id': { state: 'left' }, 'POST /museums/:m/walks': { name: 'x', steps: [], points: [] }, 'POST /museums/:m/tasks': { title: 'x' }, 'PATCH /museums/:m/tasks/:id': { state: 'done' },
    'POST /museums/:m/jobs': { request: 'x', own: true }, 'PATCH /museums/:m/jobs/:id': { state: 'stopped' }, 'POST /museums/:m/jobs/:id/say': { text: 'x' }, 'POST /museums/:m/make': { kind: 'translate', langs: ['hi'], records: [{ type: 'artwork', id: 'a1' }], most: 10 }, 'PUT /museums/:m/stop': { on: true }, 'POST /museums/:m/remarks': { text: 'x' }, 'POST /museums/:m/links': {}, 'PATCH /museums/:m/links': { state: 'stopped' },
    'POST /museums/:m/controls/fill': { values: { x: 'x' }, to: ['museum'] }, 'POST /museums/:m/drops': { what: 'x' }, 'POST /museums/:m/prepared': { kind: 'rules', on: ['second'], why: 'x' }, 'POST /museums/:m/exports': { what: 'records', type: 'artwork' }, 'POST /museums/:m/check': { ids: [draft] },
  }
  const past: string[] = [], all = ROUTES.filter((r) => r.path.startsWith('/museums/:m') && r.method !== 'GET').map((r) => ({ ...r, name: `${r.method} ${r.path}` }))
  assert.deepEqual(THEIRS.filter((n) => !all.some((r) => r.name === n)), [], 'what is left out is still there')
  // nothing under this id here, or nothing of the name asked for: found out before the role is asked
  const EMPTY = ['POST /museums/:m/controls/fill 200 ', 'POST /museums/:m/stories/:id/put 404 There is no such story.', 'PATCH /museums/:m/prepared/:id 404 There is nothing prepared under this id.']
  let was = await photograph(db)
  for (const r of all.filter((x) => !THEIRS.includes(x.name))) {
    const id = IDS.find(([x]) => x.test(r.path))?.[1] ?? '1'
    const a = await Promise.race([ask(r.method, r.path.replace(':m', 'clay').replace(':type', 'artwork').replace(/:\w+/g, id) + (r.name === 'POST /museums/:m/remarks' ? ON : ''), viewer, BODY[r.name] ?? {}), new Promise<never>((_, no) => setTimeout(() => no(new Error(`${r.name} gives no answer`)), 20_000).unref())])
    const now = await photograph(db)
    assert.deepEqual(now, was, `${r.name} ${a.status}`)
    was = now
    if (a.status !== 403) past.push(`${r.name} ${a.status} ${a.body.message ?? ''}`)
  }
  assert.deepEqual(past.filter((x) => !EMPTY.includes(x)), [], 'each says that their role is to look')
})
