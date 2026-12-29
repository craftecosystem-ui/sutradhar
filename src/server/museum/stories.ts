/**
 * Stories from makers. A person here makes a link; the maker opens it on a telephone, without an account, and speaks. What
 * the museum makes of it may be used only after the maker has read exactly those words and said yes. The sound lies in our
 * own table and not among the museum's files, for those are open to the world. The secret of a link is kept only as a hash.
 * Before the maker's consent is written down, nothing is kept; what follows when it is taken back is in consent.ts.
 */
import 'server-only'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { RECORD_ID } from './paths'
import type { ChangesAnswer, Invite, Page, StoriesOff, Story, StoryAnswer, StoryConsent, TellLanguage, StoryPlace, StoryState, Told } from '@/shared/types'
import type { Call, Route } from '../api/call'
import { limiter } from '../auth/limit'
import { hashOf } from '../auth/session'
import { namesOf } from '../auth/access'
import { consentText, TELL, tellWords, wholeText } from '@/shared/tell-words'
import { json, nowIso, type Param, type Q } from '../db'
import { bad, clash, HttpError, notFound } from '../errors'
import { toBin } from './bin'
import { ID, keep, readEdit } from './changes'
import { erase } from './erase'
import { addPrints, consentOf, endStory, goneOf, needConsent, putPlace, toConsent, writeConsent, type ConsentRow, type EndRow, type PlaceRow } from './consent'
import { lockMuseum } from './drafts'
import { named, orderOf, wordsIn } from './order'
import { labelOf, placeOf, titleOf } from './paths'
import { placeIn } from './records'
import { readAll, readOne, typesOf } from './stores'
import { takeOff } from './publish'
import { confirm, lookNow, openChecks } from './site'
import { filesOf } from './storage'
import { actorOf, log, type Actor } from './log'
import { findMuseum, type MuseumInfo } from './registry'
import { typeIn } from './stores'

const MAKER: Actor = { id: null, email: '', role: 'curator', agent: null }
const MOST = { seconds: 300, bytes: 4 * 1024 * 1024 }, STORIES = 50, DAY = 86400_000
const SOUNDS = new Set(['audio/webm', 'audio/mp4', 'audio/x-m4a', 'audio/m4a', 'audio/aac', 'audio/ogg', 'audio/mpeg', 'audio/3gpp', 'audio/amr', 'audio/wav', 'audio/x-wav'])

interface InviteRow { id: string; museum: string; title: string; maker: string; lang: string; record: Story['record']; by_email: string; at: string; ends: string; ended_at: string | null; ask: string; link: boolean; stories?: number; consent?: ConsentRow | null }
interface StoryRow { id: string; museum: string; invite: string; title: string; lang: string; record: Story['record']; seconds: number; state: StoryState; text: string; answered_at: string | null; answer: StoryAnswer | null; at: string; consent?: ConsentRow | null }
const toInvite = (r: InviteRow): Invite => ({ id: r.id, title: r.title, maker: r.maker, lang: r.lang, record: r.record, by: r.by_email, at: r.at, ends: r.ended_at ?? r.ends, link: r.link, ask: r.ask, stories: Number(r.stories ?? 0), consent: toConsent(r.consent ?? undefined) })
const toStory = (r: StoryRow): Story => ({ id: r.id, invite: r.invite, title: r.title, lang: r.lang, at: r.at, seconds: r.seconds, state: r.state, text: r.text, answeredAt: r.answered_at, answer: r.answer, record: r.record, consent: toConsent(r.consent ?? undefined), untrusted: true })
const FIELDS = 'to_jsonb(k) AS consent, s.id, s.museum, s.invite, i.title, i.lang, i.record, s.seconds, s.state, s.text, s.answered_at, s.answer, s.at', FROM = 'FROM sd_stories s JOIN sd_invites i ON i.id = s.invite LEFT JOIN sd_consents k ON k.invite = i.id AND k.ended_at IS NULL'

/* ------------------------------------------------------------------ the museum */
async function list(c: Call): Promise<Page<Story>> {
  const p = c.url.searchParams, state = p.get('state'), params: Param[] = [c.museum.id], where = ['s.museum = $1']
  if (state) { if (!['sent', 'shown', 'yes', 'no'].includes(state)) return bad('“state” is sent, shown, yes or no.', 'state'); params.push(state); where.push('s.state = $2') }
  if (p.get('lang')) { params.push(p.get('lang')); where.push(`i.lang = $${params.length}`) }
  where.push(...wordsIn(p, 's.text, i.title', (v) => { params.push(v); return `$${params.length}` }))
  const order = orderOf(p, { made: 's.at', changed: 'coalesce(s.answered_at, s.at)', name: named('i.title'), length: 's.seconds', state: 's.state' }, 's.at DESC, s.id') ?? 's.at DESC, s.id'
  // a program gets only what the maker has said yes to, and has allowed programs to read
  if (c.who.agent) where.push("s.state = 'yes' AND k.uses ? 'agents'")
  const total = Number((await c.db.one<{ n: number }>(`SELECT count(*) AS n ${FROM} WHERE ${where.join(' AND ')}`, params))!.n), skip = Math.max(0, Math.trunc(Number(p.get('cursor')) || 0))
  const rows = await c.db.query<StoryRow>(`SELECT ${FIELDS} ${FROM} WHERE ${where.join(' AND ')} ORDER BY ${order} LIMIT 50 OFFSET ${skip}`, params)
  // and no address of anybody, nor what was noted beside
  const forAgent = (s: Story): Story => ({ ...s, answer: null, consent: s.consent && { ...s.consent, said: '', by: s.consent.by && 'Somebody who works here' } })
  return { items: rows.map(toStory).map((s) => (c.who.agent ? forAgent(s) : s)), next: skip + rows.length < total && rows.length ? String(skip + rows.length) : null, total }
}
const one = async (c: Call) => (await c.db.one<StoryRow>(`SELECT ${FIELDS} ${FROM} WHERE s.museum = $1 AND s.id = $2`, [c.museum.id, c.params.id])) ?? notFound('There is no such story.')
async function patch(c: Call): Promise<Story> {
  const b = await c.json()
  if (b.state !== undefined && b.state !== 'shown') return bad('Only “shown”: yes and no are the maker’s to say.', 'state')
  const text = b.text === undefined ? null : typeof b.text === 'string' && b.text.length <= 20_000 ? b.text.trim() : bad('At most 20,000 letters.', 'text')
  return c.db.tx(async (q) => {
    const r = (await q.one<StoryRow>(`SELECT ${FIELDS} ${FROM} WHERE s.museum = $1 AND s.id = $2 FOR UPDATE OF s`, [c.museum.id, c.params.id])) ?? notFound('There is no such story.')
    await needConsent(q, r.invite)
    const next = text ?? r.text, changed = next !== r.text
    if (b.state === 'shown' && !next) return bad('Write down first what the maker said.', 'text')
    // a yes was said to other words
    const state: StoryState = b.state === 'shown' ? (r.state === 'yes' && !changed ? 'yes' : 'shown') : changed && (r.state === 'yes' || r.state === 'no' || !next) ? 'sent' : r.state
    await q.run('UPDATE sd_stories SET text = $2, state = $3, answered_at = CASE WHEN $4 THEN answered_at END, answer = CASE WHEN $4 THEN answer END WHERE id = $1', [r.id, next, state, state === r.state && !changed])
    await log(q, c.museum.id, actorOf(c.who, c.museum.id), 'story', state === 'shown' && r.state !== 'shown' ? `Showed the maker the words of “${r.title}”` : `Worked on the story “${r.title}”`, { kind: 'story', id: r.id })
    return toStory({ ...r, text: next, state, answered_at: state === r.state && !changed ? r.answered_at : null, answer: state === r.state && !changed ? r.answer : null })
  })
}
async function remove(c: Call) {
  const r = await one(c)
  await c.db.tx(async (q) => { await toBin(q, c.museum.id, actorOf(c.who, c.museum.id), { kind: 'story', item: r.id, title: r.title }, [['museum = $1 AND id = $2', [c.museum.id, r.id]]]); await log(q, c.museum.id, actorOf(c.who, c.museum.id), 'story', `Put the story “${r.title}” in the bin`, { kind: 'story', id: r.id }) })
  return { ok: true }
}
async function invites(c: Call): Promise<{ items: Invite[] }> {
  return { items: (await c.db.query<InviteRow>('SELECT i.*, to_jsonb(k) AS consent, (SELECT count(*) FROM sd_stories s WHERE s.invite = i.id) AS stories FROM sd_invites i LEFT JOIN sd_consents k ON k.invite = i.id AND k.ended_at IS NULL WHERE i.museum = $1 ORDER BY i.at DESC, i.id LIMIT 500', [c.museum.id])).map(toInvite) }
}
async function invite(c: Call): Promise<{ invite: Invite; secret: string | null }> {
  const b = await c.json(), text = (k: string, max: number) => { const v = b[k]; return typeof v === 'string' && v.trim() && v.trim().length <= max ? v.trim() : bad(`Between 1 and ${max} letters.`, k) }
  const title = text('title', 200), maker = text('maker', 120), lang = typeof b.lang === 'string' && /^[a-z]{2,3}$/.test(b.lang) ? b.lang : bad('Which language?', 'lang')
  // without a link it is for what a maker tells in person; a link needs the museum's leave for the words the maker will read
  const link = b.link === undefined || typeof b.link === 'boolean' ? b.link !== false : bad('With a link: yes or no?', 'link'), whom = !link && (b.ask === undefined || b.ask === '') ? '' : text('ask', 200)
  const days = !link && b.days === undefined ? 365 : Number.isInteger(b.days) && (b.days as number) >= 1 && (b.days as number) <= 365 ? (b.days as number) : bad('From 1 to 365 days.', 'days'), r = b.record as Record<string, unknown> | undefined | null
  let record: Story['record'] = null
  if (r) {
    if (typeof r !== 'object' || typeof r.id !== 'string' || !RECORD_ID.test(r.id)) return bad('Which record?', 'record')
    record = { type: typeIn(c.museum, String(r.type ?? '')).id, id: r.id, exhibition: typeof r.exhibition === 'string' ? r.exhibition.slice(0, 100) : null }
  }
  if (link && !(await wordsAllowed(c.db, c.museum.id, lang))) throw new HttpError(409, 'words_unread', 'An owner of the museum has to read the words of the maker’s page in this language first, and allow them.')
  const secret = randomBytes(32).toString('base64url'), id = randomUUID(), a = actorOf(c.who, c.museum.id)
  const row = await c.db.tx(async (q) => {
    const x = await q.one<InviteRow>('INSERT INTO sd_invites (id, museum, hash, title, maker, lang, record, by_email, at, ends, ask, link) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *', [id, c.museum.id, link ? hashOf(secret) : `none:${id}`, title, maker, lang, record && json(record), a.email, nowIso(), new Date(Date.now() + days * DAY).toISOString(), whom, link])
    await log(q, c.museum.id, a, 'invite', link ? `Asked ${maker} for a story: “${title}”` : `${maker} tells in person: “${title}”`, { kind: 'invite', id })
    return x!
  })
  c.status = 201
  return { invite: toInvite(row), secret: link ? secret : null }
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
  if (!r || !r.bytes) return notFound(r ? 'This story was written down, and has no sound.' : 'There is no such story.')
  const all = Buffer.from(r.bytes, 'base64'), headers: Record<string, string> = { 'content-type': r.mime, 'accept-ranges': 'bytes', 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; sandbox" }
  const m = /^bytes=(\d*)-(\d*)$/.exec(c.req.headers.get('range') ?? '')
  if (!m || (!m[1] && !m[2])) return new Response(new Uint8Array(all), { headers: { ...headers, 'content-length': String(all.length) } })
  const from = m[1] ? Number(m[1]) : Math.max(0, all.length - Number(m[2])), to = m[1] && m[2] ? Math.min(Number(m[2]), all.length - 1) : all.length - 1
  if (from > to) return new Response(null, { status: 416, headers: { ...headers, 'content-range': `bytes */${all.length}` } })
  return new Response(new Uint8Array(all.subarray(from, to + 1)), { status: 206, headers: { ...headers, 'content-range': `bytes ${from}-${to}/${all.length}`, 'content-length': String(to - from + 1) } })
}

/* ------------------------------------------------------------------ the maker */
const byAddress = limiter(60, 60_000), byLink = limiter(120, 60_000), wrong = limiter(20, 60_000)
/** `after`: also when it has ended, for one can always take something back. */
async function linkOf(c: Call, after = false): Promise<InviteRow> {
  const secret = c.req.headers.get('x-tell') ?? '', from = c.req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'here', slow = () => { throw new HttpError(429, 'too_many', 'Too many at once. Please wait a minute.') }
  if (!byAddress(from)) slow()
  const r = /^[A-Za-z0-9_-]{20,200}$/.test(secret) ? await c.db.one<InviteRow>('SELECT * FROM sd_invites WHERE hash = $1', [hashOf(secret)]) : undefined
  if (!r) { if (!wrong(from)) slow(); return notFound('This link is not known.') }
  if (!byLink(r.id)) slow()
  const ended = r.ended_at || Date.parse(r.ends) < Date.now()
  if (!after && (ended || !(await wordsAllowed(c.db, r.museum, r.lang)))) throw new HttpError(410, ended ? 'not_found' : 'shut', ended ? 'This link has ended. Ask the museum for a new one.' : 'This page is closed just now. Please ask the museum.', { stories: await c.db.query('SELECT id, at, seconds FROM sd_stories WHERE invite = $1 ORDER BY at, id', [r.id]), lang: r.lang, museum: r.museum })
  return r
}
async function told(c: Call): Promise<Told> {
  const i = await linkOf(c), m = await findMuseum(c.db, i.museum), k = toConsent(await consentOf(c.db, i.id))
  const rows = await c.db.query<StoryRow>(`SELECT ${FIELDS} ${FROM} WHERE s.invite = $1 ORDER BY s.at, s.id`, [i.id])
  // what the museum is still writing is its own; the maker sees words once they are asked about them
  return { museum: m.name, title: i.title, picture: m.picture, lang: i.lang, ends: i.ends, ask: whomToAsk(i, m), most: MOST, consent: k && { ...k, by: k.by && m.name }, stories: rows.map((r) => ({ id: r.id, at: r.at, seconds: r.seconds, state: r.state, text: r.state === 'sent' ? '' : r.text })) }
}
/** One recording, from the maker or from a person here who was told it. */
async function takeSound(c: Call, i: InviteRow, by: Actor): Promise<{ id: string }> {
  const key = c.url.searchParams.get('key') ?? '', seconds = Number(c.url.searchParams.get('seconds')), mime = (c.req.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase()
  if (!/^[A-Za-z0-9-]{8,64}$/.test(key)) return bad('This recording has no key.', 'key')
  if (!Number.isFinite(seconds) || seconds <= 0 || seconds > MOST.seconds + 5) return bad(`At most ${MOST.seconds / 60} minutes.`, 'seconds')
  if (!SOUNDS.has(mime)) throw new HttpError(415, 'bad_request', 'That is not a recording this page makes.')
  await needConsent(c.db, i.id)
  const again = await c.db.one<{ id: string }>('SELECT id FROM sd_stories WHERE invite = $1 AND key = $2', [i.id, key])
  if (again) return again
  const parts: Uint8Array[] = []
  let n = 0
  for await (const p of (c.req.body ?? []) as AsyncIterable<Uint8Array>) { n += p.byteLength; if (n > MOST.bytes) throw new HttpError(413, 'bad_request', 'That recording is too long.'); parts.push(p) }
  if (!n) return bad('The recording is empty.')
  return store(c, i, by, { key, seconds: Math.ceil(seconds), mime, sound: Buffer.concat(parts), text: '' })
}
async function store(c: Call, i: InviteRow, by: Actor, x: { key: string; seconds: number; mime: string; sound: Buffer; text: string }): Promise<{ id: string }> {
  const id = randomUUID(), made = await c.db.tx(async (q) => {
    await q.query('SELECT 1 FROM sd_invites WHERE id = $1 FOR UPDATE', [i.id])
    // it may have been taken back while this was on its way
    await needConsent(q, i.id)
    if (Number((await q.one<{ n: number }>('SELECT count(*) AS n FROM sd_stories WHERE invite = $1', [i.id]))!.n) >= STORIES) return clash('This link has as many stories as it can hold. Ask the museum for a new one.')
    const k = await q.run("INSERT INTO sd_stories (id, museum, invite, key, seconds, mime, sound, at, text) VALUES ($1, $2, $3, $4, $5, $6, decode($7, 'base64'), $8, $9) ON CONFLICT (invite, key) DO NOTHING", [id, i.museum, i.id, x.key, x.seconds, x.mime, x.sound.toString('base64'), nowIso(), x.text])
    if (k) await log(q, i.museum, by, 'story', by.email ? `Kept a story that ${i.maker} told in person: “${i.title}”` : `A story arrived from the link “${i.title}”`, { kind: 'story', id })
    return k
  })
  if (made) c.status = 201
  return made ? { id } : (await c.db.one<{ id: string }>('SELECT id FROM sd_stories WHERE invite = $1 AND key = $2', [i.id, x.key]))!
}
const send = async (c: Call) => takeSound(c, await linkOf(c), MAKER)
async function answer(c: Call): Promise<{ ok: true }> {
  const i = await linkOf(c), b = await c.json()
  if (typeof b.yes !== 'boolean' || typeof b.text !== 'string') return bad('Yes or no, and to which words?')
  const n = await c.db.run("UPDATE sd_stories SET state = $4, answered_at = $5, answer = NULL WHERE id = $1 AND invite = $2 AND state = 'shown' AND text = $3", [c.params.id, i.id, b.text, b.yes ? 'yes' : 'no', nowIso()])
  if (!n) return (await c.db.one('SELECT 1 FROM sd_stories WHERE id = $1 AND invite = $2', [c.params.id, i.id])) ? clash('The museum has changed the words. Please read them again.') : notFound('There is no such story.')
  await log(c.db, i.museum, MAKER, 'story', `The maker said ${b.yes ? 'yes' : 'no'} to the words of “${i.title}”`, { kind: 'story', id: c.params.id })
  return { ok: true }
}
async function takeBack(c: Call): Promise<{ ok: true }> {
  const i = await linkOf(c, true), m = await findMuseum(c.db, i.museum)
  await c.db.tx(async (q) => {
    await lockMuseum(q, m.id)
    // theirs to take back, also out of the museum's bin
    const mine = (await q.one('SELECT 1 FROM sd_stories WHERE id = $1 AND invite = $2', [c.params.id, i.id])) ?? (await q.one("SELECT 1 FROM sd_bin WHERE museum = $1 AND kind = 'story' AND item = $2 AND holds->0->'rows'->0->>'invite' = $3", [m.id, c.params.id, i.id])), r = mine && (await endStory(q, m, c.params.id, ''))
    if (!r) return notFound('There is no such story.')
    await erase(q, m, { ends: [r] })
    await log(q, m.id, MAKER, 'story', `The maker took back the story “${r.title}”`)
  })
  return { ok: true }
}
/** Everything told by this link, and the consent itself. */
async function takeAllBack(c: Call): Promise<{ ok: true }> {
  const i = await linkOf(c, true), m = await findMuseum(c.db, i.museum)
  await c.db.tx(async (q) => {
    const ends: EndRow[] = []
    await lockMuseum(q, m.id)
    for (const s of await q.query<{ id: string }>("SELECT id FROM sd_stories WHERE invite = $1 UNION SELECT item FROM sd_bin WHERE museum = $2 AND kind = 'story' AND holds->0->'rows'->0->>'invite' = $1", [i.id, m.id])) { const e = await endStory(q, m, s.id, ''); if (e) ends.push(e) }
    await erase(q, m, { ends })
    await q.run('UPDATE sd_consents SET ended_at = $2 WHERE invite = $1 AND ended_at IS NULL', [i.id, nowIso()])
    await log(q, m.id, MAKER, 'story', `The maker took back the consent and all that was told by the link “${i.title}”`)
  })
  return { ok: true }
}
async function agree(c: Call): Promise<StoryConsent> {
  const i = await linkOf(c), b = await c.json(), m = await findMuseum(c.db, i.museum), w = tellWords(i.lang)!
  return c.db.tx(async (q) => {
    const r = await writeConsent(q, i, { uses: b.uses, how: 'link', said: b.said, by: '' })
    // what is kept is what was allowed and shown, to the letter
    if (r.said !== consentText(w, { museum: m.name, title: i.title, ask: whomToAsk(i, m) }, r.uses)) return clash('The words of this page have changed. Please open it again and read them.')
    await log(q, i.museum, MAKER, 'consent', `The maker agreed, by the link “${i.title}”: ${useWords(r)}`, { kind: 'invite', id: i.id })
    return toConsent(r)!
  })
}
const useWords = (r: ConsentRow) => `to be kept and heard here${r.uses.length ? `; ${r.uses.map((u) => ({ listen: 'written down by a company’s computer', site: 'shown on the site', translate: 'translated', voice: 'read aloud', agents: 'read by agents' })[u]).join(', ')}` : ''}`

/* ------------------------------------------------------------------ the museum, about consent and what follows */
async function noteConsent(c: Call): Promise<StoryConsent> {
  const b = await c.json(), how = b.how === 'told' || b.how === 'paper' ? b.how : bad('How did the maker agree: told or paper?', 'how'), a = actorOf(c.who, c.museum.id)
  return c.db.tx(async (q) => {
    const i = (await q.one<InviteRow>('SELECT * FROM sd_invites WHERE museum = $1 AND id = $2', [c.museum.id, c.params.id])) ?? notFound('There is no such link.'), r = await writeConsent(q, i, { uses: b.uses, how, said: b.said, by: a.email! })
    await log(q, c.museum.id, a, 'consent', `Noted the consent of ${i.maker} for “${i.title}”: ${useWords(r)}`, { kind: 'invite', id: i.id })
    return toConsent(r)!
  })
}
/** What a maker told here in person: the sound, or only the words as somebody wrote them down. */
async function keepTold(c: Call): Promise<{ id: string }> {
  const i = (await c.db.one<InviteRow>('SELECT * FROM sd_invites WHERE museum = $1 AND id = $2', [c.museum.id, c.params.id])) ?? notFound('There is no such link.'), a = actorOf(c.who, c.museum.id)
  if (i.ended_at) return clash('This was ended. Please begin a new one.')
  if (!(c.req.headers.get('content-type') ?? '').includes('json')) return takeSound(c, i, a)
  const key = c.url.searchParams.get('key') ?? '', b = await c.json(), text = typeof b.text === 'string' && b.text.trim() && b.text.length <= 20_000 ? b.text.trim() : bad('Between 1 and 20,000 letters.', 'text')
  return store(c, i, a, { key: /^[A-Za-z0-9-]{8,64}$/.test(key) ? key : bad('This story has no key.', 'key'), seconds: 0, mime: '', sound: Buffer.alloc(0), text })
}
/** The maker's yes or no to exactly these words, given to a person here. A no the maker gave stays until they are asked anew. */
async function noteAnswer(c: Call): Promise<Story> {
  const b = await c.json(), a = actorOf(c.who, c.museum.id), how = b.how === 'told' || b.how === 'paper' ? b.how : bad('How did the maker answer: told or paper?', 'how')
  const yes = typeof b.yes === 'boolean' ? b.yes : bad('Yes or no?', 'yes'), text = typeof b.text === 'string' && b.text.trim() ? b.text : bad('To which words?', 'text'), said = typeof b.said === 'string' && b.said.trim() && b.said.length <= 4000 ? b.said.trim() : bad('Write down how the maker answered, in at most 4000 letters.', 'said')
  await c.db.tx(async (q) => {
    const s = (await q.one<{ invite: string; title: string; state: StoryState; text: string }>('SELECT s.invite, i.title, s.state, s.text FROM sd_stories s JOIN sd_invites i ON i.id = s.invite WHERE s.museum = $1 AND s.id = $2 FOR UPDATE OF s', [c.museum.id, c.params.id])) ?? notFound('There is no such story.')
    await needConsent(q, s.invite)
    if (s.text !== text) return clash('The words of this story were changed just now. Please look again.')
    if (s.state === 'yes' || s.state === 'no') return clash(`The maker has said ${s.state} to these words already.`)
    await q.run('UPDATE sd_stories SET state = $2, answered_at = $3, answer = $4 WHERE id = $1', [c.params.id, yes ? 'yes' : 'no', nowIso(), json({ how, said, by: a.email })])
    await log(q, c.museum.id, a, 'story', `Noted that the maker said ${yes ? 'yes' : 'no'} to the words of “${s.title}”`, { kind: 'story', id: c.params.id })
  })
  return toStory(await one(c))
}

/* ------------------------------------------------------------------ the words of the maker's page: shut in a language until an owner has read them */
const sumOfWords = (lang: string) => { const w = tellWords(lang); return w && createHash('sha256').update(wholeText(w)).digest('hex') }
const whomToAsk = (i: InviteRow, m: MuseumInfo) => i.ask || m.name
/** Only for today's very words. */
async function wordsAllowed(q: Q, museum: string, lang: string): Promise<boolean> {
  const sum = sumOfWords(lang)
  return !!sum && !!(await q.one('SELECT 1 FROM sd_tell_words WHERE museum = $1 AND lang = $2 AND sum = $3', [museum, lang, sum]))
}
async function pageWords(c: Call): Promise<{ items: TellLanguage[] }> {
  const rows = await c.db.query<{ lang: string; sum: string; by_email: string; at: string }>('SELECT * FROM sd_tell_words WHERE museum = $1', [c.museum.id]), name = await namesOf(c.db, rows.map((r) => r.by_email))
  return { items: Object.keys(TELL).map((lang) => { const sum = sumOfWords(lang)!, r = rows.find((x) => x.lang === lang && x.sum === sum); return { lang, sum, allowed: r ? { by: r.by_email, byName: name(r.by_email), at: new Date(r.at).toISOString() } : null } }) }
}
async function allowWords(c: Call): Promise<{ items: TellLanguage[] }> {
  const { lang } = c.params, sum = sumOfWords(lang) ?? notFound('There is no such page in this language.'), a = actorOf(c.who, c.museum.id), on = c.req.method === 'PUT'
  if (on && (await c.json()).sum !== sum) return clash('These words have changed. Please read them again.')
  await c.db.tx(async (q) => {
    if (on) await q.run('INSERT INTO sd_tell_words (museum, lang, sum, by_email, at) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (museum, lang) DO UPDATE SET sum = excluded.sum, by_email = excluded.by_email, at = excluded.at', [c.museum.id, lang, sum, a.email!, nowIso()])
    else await q.run('DELETE FROM sd_tell_words WHERE museum = $1 AND lang = $2', [c.museum.id, lang])
    await log(q, c.museum.id, a, 'consent', on ? `Read the words of the maker’s page (${lang}) and allowed them` : `Shut the maker’s page (${lang})`, { kind: 'tell-words', id: lang })
  })
  return pageWords(c)
}
/** The maker has said so by telephone, or in a letter. */
async function endFor(c: Call): Promise<{ ok: true }> {
  const a = actorOf(c.who, c.museum.id)
  await c.db.tx(async (q) => {
    await lockMuseum(q, c.museum.id)
    const r = (await endStory(q, c.museum, c.params.id, a.email!)) ?? notFound('There is no such story.')
    await erase(q, c.museum, { ends: [r] })
    await log(q, c.museum.id, a, 'story', `Took back the story “${r.title}” for its maker`)
  })
  return { ok: true }
}
/** The agreed words, letter by letter, as a draft at one place. */
async function putWords(c: Call): Promise<ChangesAnswer> {
  const b = await c.json(), find = (q: Q) => q.one<{ text: string; title: string }>('SELECT s.text, i.title FROM sd_stories s JOIN sd_invites i ON i.id = s.invite WHERE s.museum = $1 AND s.id = $2', [c.museum.id, c.params.id]), s = (await find(c.db)) ?? notFound('There is no such story.')
  const e = await readEdit(c, { type: b.type, id: b.id, exhibition: b.exhibition, path: b.path, base: b.base, value: s.text }, 0)
  return c.db.tx(async (q) => {
    await lockMuseum(q, c.museum.id)
    if ((await find(q))?.text !== s.text) return clash('The words of this story were changed just now. Please look again.')
    return keep(q, c, [e], { proposed: false, why: `The words of a maker: “${s.title}”`, job: null, stories: [c.params.id], letter: true })
  })
}
const KINDS = ['translation', 'voice', 'summary', 'picture', 'copy'] as const
/** A person says what came from a story, and what did not: while it is here, and after it was taken back. */
async function placeOfStory(c: Call): Promise<{ ok: true }> {
  const b = await c.json(), m = c.museum, t = typeIn(m, String(b.type ?? '')), path = typeof b.path === 'string' && placeOf(t, b.path) ? b.path : bad(`${t.name} has no such field.`, 'path'), kind = KINDS.find((k) => k === b.kind) ?? bad(`“kind” is one of ${KINDS.join(', ')}.`, 'kind')
  const id = t.many ? (typeof b.id === 'string' && ID.test(b.id) ? b.id : bad('Which record?', 'id')) : t.id, ex = await placeIn(c.db, m, t, typeof b.exhibition === 'string' ? b.exhibition : null), yes = typeof b.from === 'boolean' ? b.from : bad('“from” is true or false.', 'from'), a = actorOf(c.who, m.id)
  await c.db.tx(async (q) => {
    await lockMuseum(q, m.id)
    const end = await q.one<EndRow>('SELECT * FROM sd_story_ends WHERE museum = $1 AND story = $2', [m.id, c.params.id]), title = end?.title ?? (await q.one<{ title: string }>('SELECT i.title FROM sd_stories s JOIN sd_invites i ON i.id = s.invite WHERE s.museum = $1 AND s.id = $2', [m.id, c.params.id]))?.title ?? notFound('There is no such story.')
    const item = (await readOne(q, m, t, ex, id)).item ?? notFound('There is no such record.')
    const p = await putPlace(q, { museum: m.id, story: c.params.id, type: t.id, item: id, exhibition: ex, path, title: titleOf(t, item, id), kind, answer: yes ? 'yes' : 'no', by_email: a.email! })
    if (end && yes) await erase(q, m, { ends: [await addPrints(q, m, end, p)] })
    await log(q, m.id, a, 'story', `“${titleOf(t, item, id)}”, ${labelOf(t, path)}: ${yes ? 'came' : 'did not come'} from the story “${title}”`, { kind: t.id, id })
  })
  return { ok: true }
}
/** What makers took back and is still to be seen, or may be. */
async function off(c: Call): Promise<StoriesOff> {
  if (!c.access.rights.includes('works') && !c.access.rights.includes('publish')) c.need('publish')
  const m = c.museum, gone = await goneOf(c.db, m.id)
  if (!gone) return { items: [] }
  const at = (p: PlaceRow): StoryPlace & { kind: string } => { const t = m.manifest?.types.find((x) => x.id === p.type); return { type: p.type, id: p.item, exhibition: p.exhibition, path: p.path, label: t ? labelOf(t, p.path) : p.path, title: p.title, kind: p.kind } }
  const checks = await openChecks(c.db, m.id), maybe = await mayBe(c, m, gone), files = await c.db.query<{ id: string; filename: string; url: string }>("SELECT f.id, f.filename, f.folder || '/' || f.stored_name AS url FROM media f WHERE f.site = $1", [m.id])
  const drops = (e: EndRow) => files.filter((f) => gone.of(filesOf(m.id)?.urlOf(f.url) ?? '', false, e.story)).map((f) => ({ file: f.id, name: f.filename }))
  return { items: gone.ends.map((e) => ({ story: e.story, title: e.title, at: new Date(e.at).toISOString(), by: e.by_email || null, places: gone.open.filter((p) => p.story === e.story).map(at), drops: drops(e), maybe: maybe.get(e.story) ?? [], confirm: checks.has(e.story), stood: checks.has(e.story) ? gone.places.filter((p) => p.story === e.story && p.answer === 'yes' && p.cleared_at).map(at) : [], look: checks.get(e.story) ?? null })).filter((x) => x.confirm || x.places.length || x.drops.length || x.maybe.length).sort((a, b) => b.at.localeCompare(a.at)) }
}
/** Longer runs of the same words, wherever nobody has said yet where they are from: published, or in a draft of a person. */
async function mayBe(c: Call, m: MuseumInfo, gone: NonNullable<Awaited<ReturnType<typeof goneOf>>>): Promise<Map<string, StoryPlace[]>> {
  const out = new Map<string, StoryPlace[]>(), exs = (await c.db.query<{ id: string }>('SELECT id FROM exhibitions WHERE site = $1', [m.id])).map((x) => x.id)
  for (const t of typesOf(m).types) for (const ex of t.of === 'exhibition' ? exs : [null]) for (const s of await readAll(c.db, m, t, ex)) {
    const r = { type: t.id, exhibition: ex, id: s.id }, known = new Set(gone.open.filter((p) => p.type === t.id && p.item === s.id && p.exhibition === ex).map((p) => p.story))
    for (const f of gone.found(s.item, r, true)) if (!known.has(f.e.story)) out.set(f.e.story, [...(out.get(f.e.story) ?? []), { ...r, path: f.path, label: labelOf(t, f.path), title: titleOf(t, s.item, s.id) }])
  }
  return out
}

const M = '/museums/:m'
export const storyRoutes: Route[] = [
  { method: 'GET', path: `${M}/stories/off`, for: 'read', agents: 'never', writes: null, run: off },
  { method: 'POST', path: `${M}/stories/off`, for: 'publish', agents: 'never', fresh: true, writes: 'content', locked: true, run: takeOff },
  { method: 'POST', path: `${M}/stories/:id/look`, for: 'publish', agents: 'never', writes: 'stories', run: lookNow },
  { method: 'POST', path: `${M}/stories/:id/confirm`, for: 'publish', agents: 'never', writes: 'stories', run: confirm },
  { method: 'POST', path: `${M}/stories/:id/put`, for: 'read', agents: 'never', writes: 'changes', run: putWords },
  { method: 'POST', path: `${M}/stories/:id/places`, for: 'works', agents: 'never', writes: 'stories', run: placeOfStory },
  { method: 'DELETE', path: `${M}/stories/:id/consent`, for: 'works', agents: 'never', writes: 'stories', run: endFor },
  { method: 'POST', path: `${M}/invites/:id/consent`, for: 'works', agents: 'never', writes: 'stories', run: noteConsent },
  { method: 'POST', path: `${M}/invites/:id/stories`, for: 'works', agents: 'never', writes: 'stories', run: keepTold },
  { method: 'POST', path: `${M}/stories/:id/answer`, for: 'works', agents: 'never', writes: 'stories', run: noteAnswer },
  { method: 'GET', path: `${M}/tell-words`, for: 'works', agents: 'never', writes: null, run: pageWords },
  { method: 'PUT', path: `${M}/tell-words/:lang`, for: 'people', agents: 'never', fresh: true, writes: 'stories', run: allowWords },
  { method: 'DELETE', path: `${M}/tell-words/:lang`, for: 'people', agents: 'never', fresh: true, writes: 'stories', run: allowWords },
  { method: 'GET', path: `${M}/stories`, for: 'works', agents: 'read', writes: null, run: list },
  { method: 'GET', path: `${M}/stories/:id/sound`, for: 'works', agents: 'never', writes: null, run: (c) => sound(c, c.params.id, null) },
  { method: 'PATCH', path: `${M}/stories/:id`, for: 'works', agents: 'never', writes: 'stories', run: patch },
  { method: 'DELETE', path: `${M}/stories/:id`, for: 'works', agents: 'never', writes: 'stories', run: remove },
  { method: 'GET', path: `${M}/invites`, for: 'works', agents: 'never', writes: null, run: invites },
  { method: 'POST', path: `${M}/invites`, for: 'works', agents: 'never', writes: 'stories', run: invite },
  { method: 'DELETE', path: `${M}/invites/:id`, for: 'works', agents: 'never', writes: 'stories', run: endInvite },
  // the maker's: no account, only the link
  { method: 'GET', path: '/tell', for: 'open', agents: 'never', writes: null, run: told },
  { method: 'POST', path: '/tell/consent', for: 'open', agents: 'never', writes: 'stories', run: agree },
  { method: 'DELETE', path: '/tell/consent', for: 'open', agents: 'never', writes: 'stories', run: takeAllBack },
  { method: 'POST', path: '/tell/stories', for: 'open', agents: 'never', writes: 'stories', run: send },
  { method: 'GET', path: '/tell/stories/:id/sound', for: 'open', agents: 'never', writes: null, run: async (c) => sound(c, c.params.id, (await linkOf(c)).id) },
  { method: 'POST', path: '/tell/stories/:id', for: 'open', agents: 'never', writes: 'stories', run: answer },
  { method: 'DELETE', path: '/tell/stories/:id', for: 'open', agents: 'never', writes: 'stories', run: takeBack },
]
