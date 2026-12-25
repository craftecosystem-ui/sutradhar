/** Stories from makers: only the link opens them, and nothing counts as agreed but a yes to exactly these words. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { Db } from '../../src/server/db'
import { ask, OWNER, signIn } from './world'
import { allowPage, fullWorld, grant } from './museums'

let db: Db, me: string, n = 0
before(async () => { db = await fullWorld(); me = await signIn(db, OWNER); await allowPage(me, 'clay', 'hi') })
after(() => db.close())
const M = '/museums/clay', SOUND = Buffer.from(Array.from({ length: 100 }, (_, i) => i))
const invite = async (more: object = {}) => { const r = await ask('POST', `${M}/invites`, me, { title: 'The first pot', maker: 'Asha', lang: 'hi', days: 7, ask: 'Asha at the museum', ...more }); if (r.status === 201) assert.equal((await ask('POST', `${M}/invites/${r.body.invite.id}/consent`, me, { uses: ['site', 'agents'], how: 'told', said: 'By telephone' })).status, 200); return r }
const tell = (secret: string, method: string, path = '', body?: unknown, extra: Record<string, string> = {}) => ask(method, `/tell${path}`, null, body, { 'x-tell': secret, 'x-forwarded-for': `10.0.0.${++n}`, ...extra })
const send = (secret: string, key: string, bytes = SOUND, mime = 'audio/webm;codecs=opus', seconds = 4) => tell(secret, 'POST', `/stories?key=${key}&seconds=${seconds}`, bytes, { 'content-type': mime })
const story = async (id: string) => (await ask('GET', `${M}/stories`, me)).body.items.find((x: { id: string }) => x.id === id)

test('a link: its secret is shown once and kept only as a hash; it ends at once', async () => {
  const r = await invite(), { secret } = r.body
  assert.equal(r.status, 201)
  const kept = await db.query<{ row: string }>('SELECT i::text AS row FROM sd_invites i')
  assert.ok(!kept.some((x) => x.row.includes(secret)))
  assert.ok(!JSON.stringify((await ask('GET', `${M}/invites`, me)).body).includes(secret))
  assert.deepEqual([(await tell(secret, 'GET')).status, (await tell('x'.repeat(43), 'GET')).status, (await tell('', 'GET')).status], [200, 404, 404])
  assert.equal((await ask('DELETE', `/museums/stone/invites/${r.body.invite.id}`, me)).status, 404, 'another museum cannot end it')
  await ask('DELETE', `${M}/invites/${r.body.invite.id}`, me)
  assert.deepEqual([(await tell(secret, 'GET')).status, (await send(secret, 'late-key-1')).status], [410, 410])
  const old = await invite()
  await db.run("UPDATE sd_invites SET ends = '2026-01-01T00:00:00Z' WHERE id = $1", [old.body.invite.id])
  assert.equal((await tell(old.body.secret, 'GET')).status, 410)
  assert.equal((await invite({ days: 0 })).body.field, 'days')
})

test('a recording arrives once however often it is sent, and is heard whole and in parts', async () => {
  const { secret } = (await invite()).body, a = await send(secret, 'same-key-1'), b = await send(secret, 'same-key-1')
  assert.deepEqual([a.status, b.status, b.body.id], [201, 200, a.body.id])
  assert.equal((await tell(secret, 'GET')).body.stories.length, 1)
  assert.deepEqual([(await send(secret, 'other-key-1', SOUND, 'text/html')).status, (await send(secret, 'other-key-2', Buffer.alloc(0))).status, (await send(secret, 'other-key-3', Buffer.alloc(4 * 1024 * 1024 + 1))).status, (await send(secret, 'other-key-4', SOUND, 'audio/mp4', 4000)).status], [415, 400, 413, 400])
  const part = await tell(secret, 'GET', `/stories/${a.body.id}/sound`, undefined, { range: 'bytes=10-19' })
  assert.deepEqual([part.status, part.headers.get('content-range'), part.headers.get('content-length')], [206, 'bytes 10-19/100', '10'])
  assert.equal((await ask('GET', `${M}/stories/${a.body.id}/sound`, me)).headers.get('content-length'), '100')
  // neither another link nor another museum
  const other = (await invite()).body.secret
  assert.deepEqual([(await tell(other, 'GET', `/stories/${a.body.id}/sound`)).status, (await tell(other, 'DELETE', `/stories/${a.body.id}`)).status, (await ask('GET', `/museums/stone/stories/${a.body.id}/sound`, me)).status], [404, 404, 404])
})

test('a yes is a yes to exactly these words', async () => {
  const { secret } = (await invite()).body, { id } = (await send(secret, 'words-key-1')).body, patch = (b: object) => ask('PATCH', `${M}/stories/${id}`, me, b), say = (yes: boolean, text: string) => tell(secret, 'POST', `/stories/${id}`, { yes, text }), seen = async () => (await tell(secret, 'GET')).body.stories[0]
  assert.equal((await patch({ state: 'shown' })).status, 400, 'nothing to show yet')
  assert.equal((await patch({ state: 'yes' })).status, 400, 'that is the maker’s')
  await patch({ text: 'My first pot broke.' })
  assert.deepEqual([(await seen()).text, (await say(true, 'My first pot broke.')).status], ['', 409], 'not asked yet')
  await patch({ state: 'shown' })
  assert.equal((await seen()).text, 'My first pot broke.')
  await patch({ text: 'My first pot broke in the kiln.' })
  assert.equal((await say(true, 'My first pot broke.')).status, 409, 'the words have changed')
  assert.equal((await say(true, 'My first pot broke in the kiln.')).status, 200)
  assert.equal((await story(id)).state, 'yes'); assert.ok((await story(id)).answeredAt)
  await patch({ text: 'My first pot was perfect.' })
  assert.deepEqual([(await story(id)).state, (await story(id)).answeredAt], ['sent', null], 'the yes was to other words')
  await patch({ state: 'shown' }); await say(false, 'My first pot was perfect.')
  assert.equal((await story(id)).state, 'no')
  assert.equal((await tell(secret, 'DELETE', `/stories/${id}`)).status, 200)
  assert.equal(await story(id), undefined)
  assert.equal((await db.one<{ n: number }>('SELECT count(*) AS n FROM sd_stories WHERE id = $1', [id]))!.n, 0)
})

test('who may not work here hears nothing', async () => {
  const viewer = await signIn(db, 'viewer@example.org')
  await grant(db, 'viewer@example.org', 'clay', 'viewer')
  assert.deepEqual([(await ask('GET', `${M}/stories`, viewer)).status, (await ask('POST', `${M}/invites`, viewer, {})).status, (await ask('GET', `${M}/stories`)).status], [403, 403, 401])
})
