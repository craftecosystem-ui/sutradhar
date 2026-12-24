/**
 * Stories from makers. A person here makes a link; the maker opens it on a telephone, without an account, and speaks. What
 * the museum makes of it may be used only after the maker has read exactly those words and said yes. The sound lies in our
 * own table and not among the museum's files, for those are open to the world. The secret of a link is kept only as a hash.
 */
import 'server-only'
import { randomBytes, randomUUID } from 'node:crypto'
import { RECORD_ID } from './paths'
import type { Invite, Page, Story, StoryState, Told } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { limiter } from '../auth/limit'
import { hashOf } from '../auth/session'
import { json, nowIso, type Param } from '../db'
import { bad, clash, HttpError, notFound } from '../errors'
import { toBin } from './bin'
import { actorOf, log } from './log'
import { findMuseum } from './registry'
import { typeIn } from './stores'

const MOST = { seconds: 300, bytes: 4 * 1024 * 1024 }, STORIES = 50, DAY = 86400_000
const SOUNDS = new Set(['audio/webm', 'audio/mp4', 'audio/x-m4a', 'audio/m4a', 'audio/aac', 'audio/ogg', 'audio/mpeg', 'audio/3gpp', 'audio/amr', 'audio/wav', 'audio/x-wav'])

interface InviteRow { id: string; museum: string; title: string; maker: string; lang: string; record: Story['record']; by_email: string; at: string; ends: string; ended_at: string | null; stories?: number }
interface StoryRow { id: string; museum: string; invite: string; title: string; lang: string; record: Story['record']; seconds: number; state: StoryState; text: string; answered_at: string | null; at: string }
const toInvite = (r: InviteRow): Invite => ({ id: r.id, title: r.title, maker: r.maker, lang: r.lang, record: r.record, by: r.by_email, at: r.at, ends: r.ended_at ?? r.ends, stories: Number(r.stories ?? 0) })
const toStory = (r: StoryRow): Story => ({ id: r.id, invite: r.invite, title: r.title, lang: r.lang, at: r.at, seconds: r.seconds, state: r.state, text: r.text, answeredAt: r.answered_at, record: r.record, untrusted: true })
const FIELDS = 's.id, s.museum, s.invite, i.title, i.lang, i.record, s.seconds, s.state, s.text, s.answered_at, s.at', FROM = 'FROM sd_stories s JOIN sd_invites i ON i.id = s.invite'

/* ------------------------------------------------------------------ the museum */
async function list(c: Call): Promise<Page<Story>> {
  const p = c.url.searchParams, state = p.get('state'), params: Param[] = [c.museum.id], where = ['s.museum = $1']
  if (state) { if (!['sent', 'shown', 'yes', 'no'].includes(state)) return bad('“state” is sent, shown, yes or no.', 'state'); params.push(state); where.push('s.state = $2') }
  const total = Number((await c.db.one<{ n: number }>(`SELECT count(*) AS n ${FROM} WHERE ${where.join(' AND ')}`, params))!.n), skip = Math.max(0, Math.trunc(Number(p.get('cursor')) || 0))
  const rows = await c.db.query<StoryRow>(`SELECT ${FIELDS} ${FROM} WHERE ${where.join(' AND ')} ORDER BY s.at DESC, s.id LIMIT 50 OFFSET ${skip}`, params)
  return { items: rows.map(toStory), next: skip + rows.length < total && rows.length ? String(skip + rows.length) : null, total }
}
const one = async (c: Call) => (await c.db.one<StoryRow>(`SELECT ${FIELDS} ${FROM} WHERE s.museum = $1 AND s.id = $2`, [c.museum.id, c.params.id])) ?? notFound('There is no such story.')
async function patch(c: Call): Promise<Story> {
  const b = await c.json()
  if (b.state !== undefined && b.state !== 'shown') return bad('Only “shown”: yes and no are the maker’s to say.', 'state')
  const text = b.text === undefined ? null : typeof b.text === 'string' && b.text.length <= 20_000 ? b.text.trim() : bad('At most 20,000 letters.', 'text')
  return c.db.tx(async (q) => {
    const r = (await q.one<StoryRow>(`SELECT ${FIELDS} ${FROM} WHERE s.museum = $1 AND s.id = $2 FOR UPDATE OF s`, [c.museum.id, c.params.id])) ?? notFound('There is no such story.')
    const next = text ?? r.text, changed = next !== r.text
    if (b.state === 'shown' && !next) return bad('Write down first what the maker said.', 'text')
    // a yes was said to other words
    const state: StoryState = b.state === 'shown' ? (r.state === 'yes' && !changed ? 'yes' : 'shown') : changed && (r.state === 'yes' || r.state === 'no' || !next) ? 'sent' : r.state
    await q.run('UPDATE sd_stories SET text = $2, state = $3, answered_at = CASE WHEN $4 THEN answered_at END WHERE id = $1', [r.id, next, state, state === r.state && !changed])
    await log(q, c.museum.id, actorOf(c.who, c.museum.id), 'story', state === 'shown' && r.state !== 'shown' ? `Showed the maker the words of “${r.title}”` : `Worked on the story “${r.title}”`, { kind: 'story', id: r.id })
    return toStory({ ...r, text: next, state, answered_at: state === r.state && !changed ? r.answered_at : null })
  })
}
async function remove(c: Call) {
  const r = await one(c)
  await c.db.tx(async (q) => { await toBin(q, c.museum.id, actorOf(c.who, c.museum.id), { kind: 'story', item: r.id, title: r.title }, [['museum = $1 AND id = $2', [c.museum.id, r.id]]]); await log(q, c.museum.id, actorOf(c.who, c.museum.id), 'story', `Put the story “${r.title}” in the bin`, { kind: 'story', id: r.id }) })
  return { ok: true }
}
async function invites(c: Call): Promise<{ items: Invite[] }> {
  return { items: (await c.db.query<InviteRow>('SELECT i.*, (SELECT count(*) FROM sd_stories s WHERE s.invite = i.id) AS stories FROM sd_invites i WHERE i.museum = $1 ORDER BY i.at DESC, i.id LIMIT 500', [c.museum.id])).map(toInvite) }
}
async function invite(c: Call): Promise<{ invite: Invite; secret: string }> {
  const b = await c.json(), text = (k: string, max: number) => { const v = b[k]; return typeof v === 'string' && v.trim() && v.trim().length <= max ? v.trim() : bad(`Between 1 and ${max} letters.`, k) }
  const title = text('title', 200), maker = text('maker', 120), lang = typeof b.lang === 'string' && /^[a-z]{2,3}$/.test(b.lang) ? b.lang : bad('Which language?', 'lang')
  const days = Number.isInteger(b.days) && (b.days as number) >= 1 && (b.days as number) <= 365 ? (b.days as number) : bad('From 1 to 365 days.', 'days'), r = b.record as Record<string, unknown> | undefined | null
  let record: Story['record'] = null
  if (r) {
    if (typeof r !== 'object' || typeof r.id !== 'string' || !RECORD_ID.test(r.id)) return bad('Which record?', 'record')
    record = { type: typeIn(c.museum, String(r.type ?? '')).id, id: r.id, exhibition: typeof r.exhibition === 'string' ? r.exhibition.slice(0, 100) : null }
  }
  const secret = randomBytes(32).toString('base64url'), id = randomUUID(), a = actorOf(c.who, c.museum.id)
  const row = await c.db.tx(async (q) => {
    const x = await q.one<InviteRow>('INSERT INTO sd_invites (id, museum, hash, title, maker, lang, record, by_email, at, ends) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *', [id, c.museum.id, hashOf(secret), title, maker, lang, record && json(record), a.email, nowIso(), new Date(Date.now() + days * DAY).toISOString()])
    await log(q, c.museum.id, a, 'invite', `Asked ${maker} for a story: “${title}”`, { kind: 'invite', id })
    return x!
  })
  c.status = 201
  return { invite: toInvite(row), secret }
}
async function endInvite(c: Call) {
  const r = await c.db.one<{ title: string }>('UPDATE sd_invites SET ended_at = coalesce(ended_at, $3) WHERE museum = $1 AND id = $2 RETURNING title', [c.museum.id, c.params.id, nowIso()])
  if (!r) return notFound('There is no such link.')
  await log(c.db, c.museum.id, actorOf(c.who, c.museum.id), 'invite', `Ended the link for “${r.title}”`, { kind: 'invite', id: c.params.id })
  return { ok: true }
}

/** The sound, whole or in part: a telephone from Apple plays nothing that cannot be asked for in parts. */
async function sound(c: Call, id: string, invite: string | null): Promise<Response> {
  const r = await c.db.one<{ mime: string; bytes: string }>(`SELECT mime, encode(sound, 'base64') AS bytes FROM sd_stories WHERE id = $1 AND ${invite ? 'invite' : 'museum'} = $2`, [id, invite ?? c.museum.id])
  if (!r) return notFound('There is no such story.')
  const all = Buffer.from(r.bytes, 'base64'), headers: Record<string, string> = { 'content-type': r.mime, 'accept-ranges': 'bytes', 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; sandbox" }
  const m = /^bytes=(\d*)-(\d*)$/.exec(c.req.headers.get('range') ?? '')
  if (!m || (!m[1] && !m[2])) return new Response(new Uint8Array(all), { headers: { ...headers, 'content-length': String(all.length) } })
  const from = m[1] ? Number(m[1]) : Math.max(0, all.length - Number(m[2])), to = m[1] && m[2] ? Math.min(Number(m[2]), all.length - 1) : all.length - 1
  if (from > to) return new Response(null, { status: 416, headers: { ...headers, 'content-range': `bytes */${all.length}` } })
  return new Response(new Uint8Array(all.subarray(from, to + 1)), { status: 206, headers: { ...headers, 'content-range': `bytes ${from}-${to}/${all.length}`, 'content-length': String(to - from + 1) } })
}

/* ------------------------------------------------------------------ the maker */
const byAddress = limiter(60, 60_000), byLink = limiter(120, 60_000), wrong = limiter(20, 60_000)
async function linkOf(c: Call): Promise<InviteRow> {
  const secret = c.req.headers.get('x-tell') ?? '', from = c.req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'here', slow = () => { throw new HttpError(429, 'too_many', 'Too many at once. Please wait a minute.') }
  if (!byAddress(from)) slow()
  const r = /^[A-Za-z0-9_-]{20,200}$/.test(secret) ? await c.db.one<InviteRow>('SELECT * FROM sd_invites WHERE hash = $1', [hashOf(secret)]) : undefined
  if (!r) { if (!wrong(from)) slow(); return notFound('This link is not known.') }
  if (!byLink(r.id)) slow()
  if (r.ended_at || Date.parse(r.ends) < Date.now()) throw new HttpError(410, 'not_found', 'This link has ended. Ask the museum for a new one.')
  return r
}
async function told(c: Call): Promise<Told> {
  const i = await linkOf(c), m = await findMuseum(c.db, i.museum)
  const rows = await c.db.query<StoryRow>(`SELECT ${FIELDS} ${FROM} WHERE s.invite = $1 ORDER BY s.at, s.id`, [i.id])
  // what the museum is still writing is its own; the maker sees words once they are asked about them
  return { museum: m.name, title: i.title, picture: m.picture, lang: i.lang, ends: i.ends, most: MOST, stories: rows.map((r) => ({ id: r.id, at: r.at, seconds: r.seconds, state: r.state, text: r.state === 'sent' ? '' : r.text })) }
}
async function send(c: Call): Promise<{ id: string }> {
  const i = await linkOf(c), key = c.url.searchParams.get('key') ?? '', seconds = Number(c.url.searchParams.get('seconds')), mime = (c.req.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase()
  if (!/^[A-Za-z0-9-]{8,64}$/.test(key)) return bad('This recording has no key.', 'key')
  if (!Number.isFinite(seconds) || seconds <= 0 || seconds > MOST.seconds + 5) return bad(`At most ${MOST.seconds / 60} minutes.`, 'seconds')
  if (!SOUNDS.has(mime)) throw new HttpError(415, 'bad_request', 'That is not a recording this page makes.')
  const have = () => c.db.one<{ id: string }>('SELECT id FROM sd_stories WHERE invite = $1 AND key = $2', [i.id, key]), again = await have()
  if (again) return again
  const parts: Uint8Array[] = []
  let n = 0
  for await (const p of (c.req.body ?? []) as AsyncIterable<Uint8Array>) { n += p.byteLength; if (n > MOST.bytes) throw new HttpError(413, 'bad_request', 'That recording is too long.'); parts.push(p) }
  if (!n) return bad('The recording is empty.')
  const id = randomUUID(), made = await c.db.tx(async (q) => {
    await q.query('SELECT 1 FROM sd_invites WHERE id = $1 FOR UPDATE', [i.id])
    if (Number((await q.one<{ n: number }>('SELECT count(*) AS n FROM sd_stories WHERE invite = $1', [i.id]))!.n) >= STORIES) return clash('This link has as many stories as it can hold. Ask the museum for a new one.')
    const k = await q.run("INSERT INTO sd_stories (id, museum, invite, key, seconds, mime, sound, at) VALUES ($1, $2, $3, $4, $5, $6, decode($7, 'base64'), $8) ON CONFLICT (invite, key) DO NOTHING", [id, i.museum, i.id, key, Math.ceil(seconds), mime, Buffer.concat(parts).toString('base64'), nowIso()])
    if (k) await log(q, i.museum, { id: null, email: '', agent: null }, 'story', `A story arrived from the link “${i.title}”`, { kind: 'story', id })
    return k
  })
  if (made) c.status = 201
  return made ? { id } : (await have())!
}
async function answer(c: Call): Promise<{ ok: true }> {
  const i = await linkOf(c), b = await c.json()
  if (typeof b.yes !== 'boolean' || typeof b.text !== 'string') return bad('Yes or no, and to which words?')
  const n = await c.db.run("UPDATE sd_stories SET state = $4, answered_at = $5 WHERE id = $1 AND invite = $2 AND state = 'shown' AND text = $3", [c.params.id, i.id, b.text, b.yes ? 'yes' : 'no', nowIso()])
  if (!n) return (await c.db.one('SELECT 1 FROM sd_stories WHERE id = $1 AND invite = $2', [c.params.id, i.id])) ? clash('The museum has changed the words. Please read them again.') : notFound('There is no such story.')
  await log(c.db, i.museum, { id: null, email: '', agent: null }, 'story', `The maker said ${b.yes ? 'yes' : 'no'} to the words of “${i.title}”`, { kind: 'story', id: c.params.id })
  return { ok: true }
}
async function takeBack(c: Call): Promise<{ ok: true }> {
  const i = await linkOf(c)
  // theirs to take back, also out of the museum's bin
  const n = (await c.db.run('DELETE FROM sd_stories WHERE id = $1 AND invite = $2', [c.params.id, i.id])) + (await c.db.run("DELETE FROM sd_bin WHERE museum = $1 AND kind = 'story' AND item = $2 AND holds->0->'rows'->0->>'invite' = $3", [i.museum, c.params.id, i.id]))
  if (!n) return notFound('There is no such story.')
  await log(c.db, i.museum, { id: null, email: '', agent: null }, 'story', `The maker took back the story “${i.title}”`)
  return { ok: true }
}

const M = '/museums/:m'
export const storyRoutes: Route[] = [
  { method: 'GET', path: `${M}/stories`, for: 'works', agents: 'read', writes: null, run: list },
  { method: 'GET', path: `${M}/stories/:id/sound`, for: 'works', agents: 'never', writes: null, run: (c) => sound(c, c.params.id, null) },
  { method: 'PATCH', path: `${M}/stories/:id`, for: 'works', agents: 'never', writes: 'stories', run: patch },
  { method: 'DELETE', path: `${M}/stories/:id`, for: 'works', agents: 'never', writes: 'stories', run: remove },
  { method: 'GET', path: `${M}/invites`, for: 'works', agents: 'never', writes: null, run: invites },
  { method: 'POST', path: `${M}/invites`, for: 'works', agents: 'never', writes: 'stories', run: invite },
  { method: 'DELETE', path: `${M}/invites/:id`, for: 'works', agents: 'never', writes: 'stories', run: endInvite },
  // the maker's: no account, only the link
  { method: 'GET', path: '/tell', for: 'open', agents: 'never', writes: null, run: told },
  { method: 'POST', path: '/tell/stories', for: 'open', agents: 'never', writes: 'stories', run: send },
  { method: 'GET', path: '/tell/stories/:id/sound', for: 'open', agents: 'never', writes: null, run: async (c) => sound(c, c.params.id, (await linkOf(c)).id) },
  { method: 'POST', path: '/tell/stories/:id', for: 'open', agents: 'never', writes: 'stories', run: answer },
  { method: 'DELETE', path: '/tell/stories/:id', for: 'open', agents: 'never', writes: 'stories', run: takeBack },
]
